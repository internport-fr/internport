// Rubrique « 3e et 2de » : idées par thème, filtre des avis et questionnaire court.
// L'avis part toujours sans compte, même si quelqu'un est connecté : rien ne le relie à une personne.
import { insert } from "./api.mjs";
import { ratingFromRecommend } from "./shared.mjs";
import { vague } from "./recit.mjs";

/* ---------- idées par thème ---------- */
const ideas = document.querySelector("[data-ideas]");
if (ideas) {
  const bar = ideas.querySelector("[data-ideas-chips]");
  const show = (id) => {
    ideas.querySelectorAll("[data-idea-card]").forEach((c) => { c.hidden = c.dataset.ideaCard !== id; });
    bar.querySelectorAll("[data-idea]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.idea === id)));
  };
  bar.hidden = false;
  ideas.classList.add("is-on");
  bar.addEventListener("click", (e) => { const b = e.target.closest("[data-idea]"); if (b) show(b.dataset.idea); });
  show(bar.querySelector("[data-idea]").dataset.idea);
}

/* ---------- avis : filtre par niveau ---------- */
const lv = document.querySelector("[data-lv-chips]");
if (lv) {
  lv.hidden = false;
  lv.addEventListener("click", (e) => {
    const b = e.target.closest("[data-lv]");
    if (!b) return;
    lv.querySelectorAll("[data-lv]").forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
    document.querySelectorAll("[data-pupils] .ticket").forEach((t) => { t.hidden = !!b.dataset.lv && t.dataset.level !== b.dataset.lv; });
  });
}

/* ---------- questionnaire ---------- */
const form = document.querySelector("[data-pform]");
if (form) {
  const KEY = "stagavis:eleve:v1"; // brouillon gardé jusqu'à la fermeture de l'onglet (ordinateurs partagés du collège)
  const err = form.querySelector("[data-perr]");
  const send = form.querySelector("[data-psend]");
  const parent = form.querySelector("[data-parent]");
  const done = document.querySelector("[data-pdone]");
  const one = (n) => { const el = form.elements[n]; return String((el && el.value) || "").replace(/[ \t]+/g, " ").trim(); };
  const many = (n) => [...form.querySelectorAll(`[name="${n}"]:checked`)].map((i) => i.value);
  const TEXTS = ["company", "city", "role", "missions", "pros", "cons", "advice"];
  const PERSONAL = /[\w.+-]+@[\w-]+\.\w|(?:\+\d{2}|\b0)\s?[1-9](?:[ .-]?\d{2}){4}/;
  const SCHOOL = /\b(?:coll[èe]ge|lyc[ée]e)\s+(?:(?:de |du |des |la |le |les |l['’])\s*)*\p{Lu}/u;

  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify([...new FormData(form)].filter(([k]) => !["age", "parent", "consent", "hp_check"].includes(k)))); } catch {} };
  try {
    for (const [k, v] of JSON.parse(sessionStorage.getItem(KEY) || "[]")) {
      const els = [...form.querySelectorAll(`[name="${k}"]`)];
      if (!els.length) continue;
      if (/radio|checkbox/.test(els[0].type)) els.forEach((i) => { if (i.value === v) i.checked = true; });
      else { els[0].value = v; els[0].dispatchEvent(new Event("change", { bubbles: true })); }
    }
    if (one("country") && one("country") !== "France") form.querySelector(".pf__abroad").open = true;
  } catch {}

  const fail = (name, msg) => {
    err.textContent = msg; err.hidden = false;
    form.querySelectorAll(".pf__q.is-bad").forEach((q) => q.classList.remove("is-bad"));
    const q = form.querySelector(`[data-q="${name}"]`);
    if (q) { q.classList.add("is-bad"); q.appendChild(err); } else send.before(err);
    const el = form.querySelector(`[name="${name}"]`);
    if (el) el.focus({ preventScroll: true });
    (q || err).scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const sync = () => { parent.hidden = one("age") !== "moins"; };
  form.addEventListener("input", (e) => {
    err.hidden = true;
    const q = e.target.closest(".pf__q"); if (q) q.classList.remove("is-bad");
    sync(); save();
  });
  form.addEventListener("change", () => { sync(); save(); });
  form.addEventListener("click", (e) => {
    const b = e.target.closest("[data-start]");
    if (!b) return;
    const t = form.elements.missions;
    t.value = `${t.value.trim() ? t.value.trim() + " " : ""}${b.dataset.start}`;
    t.focus(); t.setSelectionRange(t.value.length, t.value.length); save();
  });
  sync();

  let last = 0;
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    err.hidden = true;
    const finish = () => { try { sessionStorage.removeItem(KEY); } catch {} form.hidden = true; done.hidden = false; done.focus(); done.scrollIntoView({ block: "center" }); };
    if (one("hp_check")) return finish(); // robot : faux succès, rien n'est envoyé
    if (!one("pupil")) return fail("pupil", "Choisis ta classe : 3e ou 2de.");
    if (!one("year")) return fail("year", "Choisis l'année du stage, même à peu près.");
    if (!one("duration")) return fail("duration", "Une semaine ou deux ?");
    if (!one("company")) return fail("company", "Écris le nom du lieu.");
    if (!one("city")) return fail("city", "Écris la ville.");
    if (!one("role")) return fail("role", "Écris le métier que tu as vu.");
    if (!one("channel")) return fail("channel", "Choisis une réponse.");
    for (const k of TEXTS) {
      if (PERSONAL.test(one(k))) return fail(k, "Enlève l'e-mail ou le numéro de téléphone : l'avis est public.");
      if (k !== "company" && SCHOOL.test(one(k))) return fail(k, "Enlève le nom de ton collège ou de ton lycée, pour rester anonyme.");
    }
    if (one("missions").length < 80) return fail("missions", "Encore une phrase ou deux : qu'as-tu vu, avec qui, à quel moment ?");
    for (const k of ["pros", "cons"]) if (one(k) && vague(one(k))) return fail(k, "Donne un exemple précis, ou laisse la case vide.");
    if (one("advice").length < 15 || vague(one("advice"))) return fail("advice", "Donne un vrai conseil, en une phrase.");
    if (!one("recommend")) return fail("recommend", "Choisis une réponse.");
    if (!one("age")) return fail("age", "Choisis une réponse : on ne la garde pas.");
    if (one("age") === "moins" && !form.elements.parent.checked) return fail("parent", "Tu as moins de 15 ans : un parent doit lire ton avis et cocher la case.");
    if (!form.elements.consent.checked) return fail("consent", "Coche la dernière case pour envoyer.");
    if (Date.now() - last < 30000) return fail("", "Patiente quelques secondes avant un nouvel envoi.");
    // Ni l'âge ni l'accord du parent ne sont enregistrés : un avis publié est lisible en entier par tout le monde.
    const details = { form: "eleve-v1", pupil: one("pupil"), year: +one("year"), did: many("did"), recommend: one("recommend") };
    if (one("pros")) details.pros = one("pros");
    if (one("cons")) details.cons = one("cons");
    const country = one("country") || "France";
    const row = {
      company: one("company"), city: one("city"), country, type: "Stage", role: one("role"), duration: one("duration"),
      rating: ratingFromRecommend(one("recommend")), pay: null, channel: one("channel"), missions: one("missions"), recruitment: null, advice: one("advice"),
      offer: null, contact: null, author_display: null, school: null, status: "pending", source: "site", details,
    };
    send.disabled = true; send.textContent = "Envoi…";
    try { await insert("experiences", row); last = Date.now(); finish(); }
    catch (er) { console.warn(er); fail("", er.status === 429 ? "Il y a beaucoup d'envois en ce moment. Réessaie dans une heure : tes réponses sont gardées." : "L'envoi n'a pas marché. Vérifie ta connexion et réessaie : tes réponses sont gardées."); }
    send.disabled = false; send.textContent = "Envoyer mon avis";
  });
}
