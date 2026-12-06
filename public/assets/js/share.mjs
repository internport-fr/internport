// Questionnaire « Partager mon stage » : 5 étapes, brouillon local, envoi à Supabase.
import { insert } from "./api.mjs";
import { norm } from "./shared.mjs";

const form = document.querySelector("[data-share]");
const done = document.querySelector("[data-done]");
const steps = [...form.querySelectorAll(".step")];
const label = form.querySelector("[data-steplabel]");
const bar = form.querySelector("[data-progress]");
const err = form.querySelector("[data-err]");
const saved = form.querySelector("[data-saved]");
const bPrev = form.querySelector("[data-prev]");
const bNext = form.querySelector("[data-next]");
const bSkip = form.querySelector("[data-skip]");
const bSend = form.querySelector("[data-send]");
const KEY = "internport:brouillon:v2";
const OPTIONAL = new Set([3, 4]);
let cur = 1, lastSent = 0, finished = false;

const isAbroad = () => { const c = norm(form.country.value); return !!c && c !== "france"; };
const active = () => steps.filter((s) => +s.dataset.step !== 4 || isAbroad()).map((s) => +s.dataset.step);

function show(n, focus = true) {
  cur = n;
  const A = active();
  const i = A.indexOf(n);
  steps.forEach((s) => (s.hidden = +s.dataset.step !== n));
  label.textContent = `Étape ${i + 1} sur ${A.length} · ${steps.find((s) => +s.dataset.step === n).dataset.title}`;
  bar.style.width = `${((i + 1) / A.length) * 100}%`;
  bPrev.hidden = i === 0;
  const last = i === A.length - 1;
  bNext.hidden = last;
  bSend.hidden = !last;
  bSkip.hidden = !OPTIONAL.has(n);
  err.textContent = "";
  if (focus) {
    const el = steps.find((s) => +s.dataset.step === n).querySelector("input:not([type=hidden]):not(.hp), select, textarea");
    form.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    el && el.focus({ preventScroll: true });
  }
}

const NAMES = { company: "le nom de l'entreprise", country: "le pays", type: "le type de contrat", role: "ton poste", rating: "ton avis global", consent: "la case de confirmation" };
function fail(el, msg) {
  err.textContent = msg;
  if (el) { el.setAttribute("aria-invalid", "true"); el.focus(); el.addEventListener("input", () => el.removeAttribute("aria-invalid"), { once: true }); el.addEventListener("change", () => el.removeAttribute("aria-invalid"), { once: true }); }
  return false;
}
function check(n) {
  const step = steps.find((s) => +s.dataset.step === n);
  for (const el of step.querySelectorAll("[required]")) {
    const empty = el.type === "radio" ? !form.querySelector(`[name="${el.name}"]:checked`) : el.type === "checkbox" ? !el.checked : !el.value.trim();
    if (empty) return fail(el, `Il manque ${NAMES[el.name] || "un champ obligatoire"}.`);
  }
  if (n === 1 && /@|\+?\d[\d .-]{7,}\d/.test(form.contact.value)) return fail(form.contact, "Le lien de l'entreprise ne doit contenir ni email ni numéro de téléphone.");
  if (n === 5 && form.linkedin.value.trim() && !/linkedin\.com\//i.test(form.linkedin.value)) return fail(form.linkedin, "Le profil LinkedIn doit être une adresse linkedin.com/in/…");
  if (n === 5 && form.linkedin_ok.checked && !form.linkedin.value.trim()) return fail(form.linkedin, "Ajoute ton profil LinkedIn, ou décoche la case de contact.");
  err.textContent = "";
  return true;
}
function go(dir) {
  const A = active();
  const i = A.indexOf(cur);
  if (dir > 0 && !check(cur)) return;
  const n = A[Math.max(0, Math.min(A.length - 1, i + dir))];
  show(n);
  save();
}
bNext.addEventListener("click", () => go(1));
bPrev.addEventListener("click", () => go(-1));
bSkip.addEventListener("click", () => { const A = active(); show(A[A.indexOf(cur) + 1]); });
form.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && e.target.tagName === "INPUT" && e.target.type !== "checkbox" && !bNext.hidden) { e.preventDefault(); go(1); }
});

/* ---------- brouillon ---------- */
function values() {
  const o = {};
  for (const el of form.elements) {
    if (!el.name || el.name === "website2") continue;
    if (el.type === "radio") { if (el.checked) o[el.name] = el.value; }
    else if (el.type === "checkbox") { if (el.name === "perks") { (o.perks ||= []); if (el.checked) o.perks.push(el.value); } else o[el.name] = el.checked; }
    else o[el.name] = el.value;
  }
  return o;
}
let t;
function save() {
  clearTimeout(t);
  if (finished) return;
  t = setTimeout(() => {
    try { localStorage.setItem(KEY, JSON.stringify({ v: values(), step: cur, at: Date.now() })); saved.textContent = "Brouillon enregistré sur cet appareil."; } catch {}
  }, 400);
}
function restore() {
  let d;
  try { d = JSON.parse(localStorage.getItem(KEY) || "null"); } catch {}
  if (!d || !d.v || Date.now() - d.at > 30 * 864e5) return false;
  for (const el of form.elements) {
    if (!el.name || !(el.name in d.v)) continue;
    const v = d.v[el.name];
    if (el.type === "radio") el.checked = el.value === v;
    else if (el.type === "checkbox") el.checked = el.name === "perks" ? (v || []).includes(el.value) : !!v;
    else el.value = v;
  }
  saved.innerHTML = 'Brouillon retrouvé. <button class="linkbtn" type="button" data-clear>Recommencer à zéro</button>';
  return d.step || 1;
}
form.addEventListener("input", save);
form.addEventListener("change", save);
form.addEventListener("click", (e) => {
  if (!e.target.closest("[data-clear]")) return;
  localStorage.removeItem(KEY); form.reset(); form.country.value = "France"; saved.textContent = ""; show(1);
});

/* ---------- envoi ---------- */
const v = (n) => { const s = (form[n] && form[n].value || "").trim(); return s || null; };
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!active().includes(cur) || cur !== active().at(-1)) return go(1);
  for (const n of active()) if (!check(n)) { show(n, false); check(n); return; }
  if (form.website2.value) { finish(); return; } // robot
  if (Date.now() - lastSent < 30000) return fail(null, "Patiente quelques secondes avant un nouvel envoi.");
  const val = values();
  const num = (k) => (val[k] ? +val[k] : null);
  const details = Object.fromEntries(Object.entries({
    form: "v2",
    year: num("year"),
    scores: (val.mentoring || val.learning || val.ambiance) ? { mentoring: num("mentoring"), learning: num("learning"), ambiance: num("ambiance") } : null,
    recommend: val.recommend || null,
    perks: val.perks && val.perks.length ? val.perks : null,
    hours: v("hours"), language: v("language"), response_time: v("response_time"),
    pros: v("pros"), cons: v("cons"),
    housing: isAbroad() ? v("housing") : null, rent: isAbroad() ? v("rent") : null, budget: isAbroad() ? v("budget") : null,
    visa: isAbroad() ? v("visa") : null, settle_tip: isAbroad() ? v("settle_tip") : null,
    level: v("level"),
    linkedin: v("linkedin") ? (/^https?:\/\//.test(v("linkedin")) ? v("linkedin") : "https://" + v("linkedin")) : null,
    linkedin_ok: !!val.linkedin_ok,
  }).filter(([, x]) => x !== null && x !== ""));
  const row = {
    company: v("company"), city: v("city"), country: v("country"), type: val.type || null, role: v("role"), duration: v("duration"),
    rating: val.rating, pay: v("pay"), channel: v("channel"), missions: v("missions"), recruitment: v("recruitment"), advice: v("advice"),
    offer: v("offer"), contact: v("contact"), author_display: v("author_display"), school: v("school"),
    status: "pending", source: "site",
  };
  bSend.disabled = true; bSend.textContent = "Envoi…";
  try {
    try { await insert("experiences", { ...row, details }); }
    catch (er) {
      // La colonne `details` n'existe pas encore : on envoie l'essentiel (voir supabase/README).
      if (/details/.test(er.body || "") || er.status === 400) await insert("experiences", row);
      else throw er;
    }
    lastSent = Date.now();
    finish();
  } catch (er) {
    console.warn(er);
    fail(null, "L'envoi a échoué. Vérifie ta connexion et réessaie : ton brouillon est conservé.");
  } finally { bSend.disabled = false; bSend.textContent = "Envoyer mon témoignage"; }
});
function finish() {
  finished = true;
  clearTimeout(t);
  try { localStorage.removeItem(KEY); } catch {}
  form.hidden = true; done.hidden = false; done.focus();
  done.scrollIntoView({ block: "start" });
}

/* ---------- démarrage ---------- */
const pre = new URLSearchParams(location.search).get("entreprise");
const step = restore();
if (pre && !form.company.value) form.company.value = pre.slice(0, 120);
show(step && active().includes(step) ? step : 1, false);
form.country.addEventListener("change", () => show(cur, false));
