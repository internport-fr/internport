// Alertes : les nouvelles alertes vivent dans le compte Stagavis (connexion par code reçu par e-mail, voir auth.mjs).
// Les anciens comptes alertes (lien secret ?t=…) restent utilisables ici.
// Toutes les opérations passent par les fonctions Supabase alert_* (la table n'est pas lisible).
import { SUPA, track } from "./shared.mjs";
import { signedIn, me, sendCode, verifyCode, rpc as authRpc } from "./auth.mjs";

const H = { apikey: SUPA.key, Authorization: `Bearer ${SUPA.key}`, "Content-Type": "application/json" };
const KEY = "stagavis:alertes";
const rpc = async (fn, args) => {
  const r = await fetch(`${SUPA.url}/rest/v1/rpc/${fn}`, { method: "POST", headers: H, body: JSON.stringify(args) });
  const t = await r.text();
  const d = t ? JSON.parse(t) : null;
  if (!r.ok) throw new Error((d && (d.message || d.hint)) || `Erreur ${r.status}`);
  return d;
};
const mail = (action, token) => fetch(`${SUPA.url}/functions/v1/alerts`, { method: "POST", headers: H, body: JSON.stringify({ action, token }) }).then((r) => r.json()).catch(() => ({ ok: false }));
const store = { get: () => { try { return localStorage.getItem(KEY); } catch { return null; } }, set: (v) => { try { v ? localStorage.setItem(KEY, v) : localStorage.removeItem(KEY); } catch {} } };

const form = document.querySelector("[data-alerts]");
const note = document.querySelector("[data-note]");
const err = form.querySelector("[data-err]");
const submit = form.querySelector("[data-submit]");
const del = form.querySelector("[data-delete]");
const all = form.querySelector("[data-all]");
const boxes = [...form.querySelectorAll('input[name="pays"]')];
const pcount = form.querySelector("[data-pcount]");
const q = new URLSearchParams(location.search);
let token = q.get("t") || null;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function say(html, kind = "", scroll = true) {
  note.className = `anote card${kind ? ` anote--${kind}` : ""}`;
  note.innerHTML = html;
  note.hidden = false;
  if (!scroll) return;
  note.focus({ preventScroll: true });
  note.scrollIntoView({ behavior: "smooth", block: "center" });
}
const fail = (m) => { err.textContent = m; err.hidden = false; };
const chosen = () => boxes.filter((b) => b.checked).map((b) => b.value);

function refresh() {
  const c = chosen();
  boxes.forEach((b) => { if (b !== all) b.closest("label").classList.toggle("is-off", all.checked); });
  pcount.textContent = all.checked ? "Tous les pays" : c.length ? `${c.length} pays choisi${c.length > 1 ? "s" : ""}` : "Aucun pays choisi";
}
form.addEventListener("change", (e) => {
  if (e.target === all && all.checked) boxes.forEach((b) => { if (b !== all) b.checked = false; });
  else if (e.target.name === "pays" && e.target.checked) all.checked = false;
  err.hidden = true;
  refresh();
});

const pick = (list) => { boxes.forEach((b) => { b.checked = list.includes(b.value); }); const more = form.querySelector(".aform__more"); if (list.some((v) => more.querySelector(`input[value="${CSS.escape(v)}"]`))) more.open = true; refresh(); };

function values() {
  const f = new FormData(form);
  return {
    first_name: String(f.get("first_name") || "").trim(),
    email: String(f.get("email") || "").trim(),
    countries: all.checked ? ["*"] : chosen(),
    reviews: form.want_reviews.checked,
    offers: form.want_offers.checked,
  };
}
function check(v, { needEmail }) {
  if (needEmail && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.email)) return "Vérifie ton adresse email.";
  if (!v.reviews && !v.offers) return "Choisis au moins un type de mail.";
  if (v.reviews && !v.countries.length) return "Coche au moins un pays (ou « Tous les pays ») pour recevoir les témoignages.";
  if (needEmail && !form.consent.checked) return "Coche la case d'accord pour recevoir les mails.";
  return "";
}

// ----- Compte Stagavis (nouveau) -----
async function saveAccount(v) {
  const cur = await authRpc("my_account").catch(() => null);
  const a = (cur && cur.alerts) || {};
  await authRpc("my_alerts_save", { p_countries: v.countries, p_zones: a.zones || [], p_domains: a.domains || [], p_reviews: v.reviews, p_offers: v.offers });
  if (v.first_name && cur && v.first_name !== cur.first_name) await authRpc("my_profile_save", { p_first_name: v.first_name, p_linkedin: cur.linkedin || null }).catch(() => {});
  track("alerte-inscription", { pays: v.countries.includes("*") ? "tous" : v.countries.length });
  say(`<p class="lbl">C'est enregistré</p><h2 class="h3">Tes alertes sont actives</h2><p>${v.countries.includes("*") ? "Tous les pays" : `${v.countries.length} pays`} · ${[v.reviews && "témoignages", v.offers && "offres"].filter(Boolean).join(" et ")}. Tu peux aussi filtrer les offres par région et par domaine, et retrouver tes nouveautés dans ton espace.</p><div class="anote__btns"><a class="btn btn--ink btn--s" href="/compte#alertes">Affiner dans mon espace</a></div>`, "ok");
}
function askCode(v) {
  say(`<p class="lbl">Dernière étape</p><h2 class="h3">Entre le code reçu par e-mail</h2><p>On vient d'envoyer un code à 6 chiffres à <b>${escapeHtml(v.email)}</b> (regarde aussi dans les spams). Il crée ton espace Stagavis, sans mot de passe.</p>
  <form class="acode" data-code><label class="field"><span>Code</span><input name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]*" required placeholder="123456"></label><button class="btn btn--signal btn--s" type="submit">Valider</button></form><p class="aform__err" data-code-err role="alert" hidden></p><p><button class="linkbtn" type="button" data-resend>Renvoyer un code</button></p>`, "ok");
  const f = note.querySelector("[data-code]");
  const e2 = note.querySelector("[data-code-err]");
  f.code.focus();
  f.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    e2.hidden = true;
    const b = f.querySelector("button"); b.disabled = true;
    try { await verifyCode(v.email, f.code.value); form.hidden = true; await saveAccount(v); }
    catch (er) { e2.textContent = er.message; e2.hidden = false; b.disabled = false; }
  });
  note.querySelector("[data-resend]").onclick = async (ev) => {
    ev.target.disabled = true;
    try { await sendCode(v.email, "/alertes"); e2.textContent = "Nouveau code envoyé."; } catch (er) { e2.textContent = er.message; }
    e2.hidden = false; setTimeout(() => (ev.target.disabled = false), 30000);
  };
}
async function createWithAccount() {
  const v = values();
  if (form.hp_check && form.hp_check.value) { form.hidden = true; return say(`<p class="lbl">C'est noté</p><h2 class="h3">Merci !</h2>`, "ok"); } // robot : faux succès
  const m = check(v, { needEmail: !signedIn() });
  if (m) return fail(m);
  submit.disabled = true; submit.textContent = signedIn() ? "Enregistrement…" : "Envoi du code…";
  try {
    if (signedIn()) await saveAccount(v);
    else { await sendCode(v.email, "/alertes"); askCode(v); }
  } catch (e) { fail(e.message); }
  finally { submit.disabled = false; submit.textContent = signedIn() ? "Enregistrer mes alertes" : "Créer mon compte"; }
}
async function openSignedIn() {
  const a = await authRpc("my_account").catch(() => null);
  if (!a) return;
  document.querySelector("[data-mode-label]").textContent = "Mon compte";
  document.querySelector("[data-mode-title]").textContent = a.first_name ? `Tes alertes, ${a.first_name}` : "Tes alertes";
  form.first_name.value = a.first_name || "";
  const em = form.querySelector("[data-email]");
  em.value = a.email || me().email; em.readOnly = true;
  if (a.alerts) { form.want_reviews.checked = a.alerts.want_reviews; form.want_offers.checked = a.alerts.want_offers; pick(a.alerts.countries || []); }
  form.querySelector("[data-consent-row]").hidden = true;
  submit.textContent = "Enregistrer mes alertes";
}

// ----- Ancienne création (lien secret), gardée pour mémoire -----
async function create() {
  const v = values();
  if (form.hp_check.value) { form.hidden = true; return say(`<p class="lbl">Compte créé</p><h2 class="h3">C'est noté, merci !</h2>`, "ok"); } // robot : faux succès
  const m = check(v, { needEmail: true });
  if (m) return fail(m);
  submit.disabled = true; submit.textContent = "Création…";
  try {
    const r = await rpc("alert_signup", { p_email: v.email, p_first_name: v.first_name, p_countries: v.countries, p_reviews: v.reviews, p_offers: v.offers });
    if (r.status === "exists") {
      say(`<h2 class="h3">Cette adresse a déjà un compte</h2><p>Pour changer tes pays, utilise le lien « Modifier mes pays » en bas de nos mails. ${store.get() ? `Ou <a href="/alertes?t=${store.get()}">ouvre ton compte enregistré sur cet appareil</a>.` : ""}</p>`);
      return;
    }
    track("alerte-inscription", { pays: v.countries.includes("*") ? "tous" : v.countries.length });
    token = r.token;
    store.set(token);
    const sent = await mail("confirm", token);
    history.replaceState(null, "", `/alertes?t=${token}`);
    form.hidden = true;
    say(sent.ok
      ? `<p class="lbl">Compte créé</p><h2 class="h3">Vérifie ta boîte mail</h2><p>On vient d'envoyer un lien de confirmation à <b>${escapeHtml(v.email)}</b>. Clique dessus pour activer tes alertes (pense à regarder dans les spams).</p>`
      : `<p class="lbl">Compte créé</p><h2 class="h3">C'est noté, ${v.first_name ? escapeHtml(v.first_name) : "merci"} !</h2><p>Les envois de mails démarrent très bientôt : tu recevras d'abord un mail pour confirmer ton adresse <b>${escapeHtml(v.email)}</b>. Tu peux revenir modifier tes pays depuis cet appareil, sur cette page.</p>`, "ok");
  } catch (e) {
    fail(`Impossible de créer le compte : ${e.message}`);
  } finally { submit.disabled = false; submit.textContent = "Créer mon compte"; }
}

// ----- Compte existant (lien secret) -----
async function openAccount() {
  if (!uuid.test(token)) { token = null; return say(`<h2 class="h3">Lien incomplet</h2><p>Ce lien ne correspond à aucun compte. Recopie le lien complet depuis ton mail, ou crée un nouveau compte ci-dessous.</p>`, "warn"); }
  let justConfirmed = false;
  if (q.get("ok")) justConfirmed = await rpc("alert_confirm", { p_token: token }).catch(() => false);
  let a;
  // Une panne réseau n'est pas « compte supprimé » : on garde le lien enregistré et on propose de réessayer.
  try { a = await rpc("alert_get", { p_token: token }); }
  catch { return say(`<h2 class="h3">Ton compte n'a pas pu être chargé</h2><p>La connexion ou notre serveur ne répond pas pour l'instant. <a href="${location.pathname + location.search}">Réessaie dans un moment</a>.</p>`, "warn"); }
  if (!a) { store.set(null); token = null; history.replaceState(null, "", "/alertes"); return say(`<h2 class="h3">Ce compte n'existe plus</h2><p>Il a peut-être été supprimé. Tu peux en créer un nouveau ci-dessous.</p>`, "warn"); }
  store.set(token);
  document.querySelector("[data-mode-label]").textContent = a.confirmed ? "Mon compte · adresse confirmée" : "Mon compte · en attente de confirmation";
  document.querySelector("[data-mode-title]").textContent = a.first_name ? `Tes alertes, ${a.first_name}` : "Tes alertes";
  form.first_name.value = a.first_name || "";
  const em = form.querySelector("[data-email]");
  em.value = a.email; em.readOnly = true;
  form.want_reviews.checked = a.want_reviews;
  form.want_offers.checked = a.want_offers;
  pick(a.countries || []);
  form.querySelector("[data-consent-row]").hidden = true;
  submit.textContent = "Enregistrer mes pays";
  del.hidden = false;
  if (q.get("stop")) askDelete();
  else if (justConfirmed) say(`<p class="lbl">C'est confirmé</p><h2 class="h3">Tes alertes sont actives</h2><p>Tu recevras un mail dès qu'un témoignage est publié dans tes pays${a.want_offers ? ", et les nouvelles offres de stage" : ""}.</p>`, "ok");
}

async function save() {
  const v = values();
  const m = check(v, { needEmail: false });
  if (m) return fail(m);
  submit.disabled = true; submit.textContent = "Enregistrement…";
  try {
    await rpc("alert_update", { p_token: token, p_first_name: v.first_name, p_countries: v.countries, p_reviews: v.reviews, p_offers: v.offers });
    say(`<p class="lbl">Enregistré</p><h2 class="h3">Tes alertes sont à jour</h2><p>${v.countries.includes("*") ? "Tous les pays" : `${v.countries.length} pays`} · ${[v.reviews && "témoignages", v.offers && "offres"].filter(Boolean).join(" et ")}.</p>`, "ok");
  } catch (e) { fail(`Impossible d'enregistrer : ${e.message}`); }
  finally { submit.disabled = false; submit.textContent = "Enregistrer mes pays"; }
}

function askDelete() {
  say(`<h2 class="h3">Supprimer ton compte ?</h2><p>Ton adresse et tes pays seront effacés tout de suite, et tu ne recevras plus aucun mail.</p><div class="anote__btns"><button class="btn btn--ink btn--s" type="button" data-yes>Oui, supprimer</button><button class="btn btn--ghost btn--s" type="button" data-no>Garder mes alertes</button></div>`, "warn");
  note.querySelector("[data-no]").onclick = () => { note.hidden = true; };
  note.querySelector("[data-yes]").onclick = async () => {
    const ok = await rpc("alert_delete", { p_token: token }).catch(() => false);
    if (!ok) return say(`<h2 class="h3">Ce compte n'existe déjà plus</h2>`, "warn");
    store.set(null); token = null;
    history.replaceState(null, "", "/alertes");
    form.hidden = true;
    say(`<p class="lbl">Compte supprimé</p><h2 class="h3">C'est fait</h2><p>Ton adresse a été effacée. Tu peux revenir quand tu veux : <a href="/alertes">créer un nouveau compte</a>.</p>`, "ok");
  };
}

function escapeHtml(s) { return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }

form.addEventListener("submit", (e) => { e.preventDefault(); err.hidden = true; token ? save() : createWithAccount(); });
del.addEventListener("click", askDelete);

if (token) openAccount();
else if (signedIn()) openSignedIn();
else {
  const pre = (q.get("pays") || "").split(",").map((s) => s.trim()).filter(Boolean);
  if (pre.length) pick(pre);
  const saved = store.get();
  if (saved) say(`<p>Tu as déjà un compte alertes sur cet appareil. <a href="/alertes?t=${saved}">Modifier mes alertes</a></p>`, "", false);
  else say(`<p>Déjà un espace Stagavis ? <a href="/compte?next=/alertes">Connecte-toi</a> pour retrouver tes alertes.</p>`, "", false);
  refresh();
}
