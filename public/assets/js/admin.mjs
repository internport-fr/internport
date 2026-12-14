// Espace de validation : connexion admin (Supabase Auth), avis à valider, photos, signalements.
// Les droits sont vérifiés côté Supabase (règles « internport_ » et fonction is_admin) : cette page ne fait qu'afficher.
import { SUPA, esc, SCORE_LABELS, scoreOf, reviewPath, frDate } from "./shared.mjs";
import { toast } from "./app.mjs";

const root = document.querySelector("[data-admin]");
const loginForm = root.querySelector("[data-login]");
const setup = root.querySelector("[data-setup]");
const app = root.querySelector("[data-app]");
const listEl = root.querySelector("[data-list]");
const tabsEl = root.querySelector("[data-tabs]");
const deployBtn = root.querySelector("[data-deploy]");
const KEY = "internport:admin";
const PUBLIC = (p) => `${SUPA.url}/storage/v1/object/public/photos/${p}`;

let sess = null;
try { sess = JSON.parse(sessionStorage.getItem(KEY) || "null"); } catch {}
let X = [], R = [], SETTINGS = {}, tab = "pending";
const blobs = new Map(); // aperçus des photos en attente

/* ---------- connexion ---------- */
async function token(grant, body) {
  const r = await fetch(`${SUPA.url}/auth/v1/token?grant_type=${grant}`, { method: "POST", headers: { apikey: SUPA.key, "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error_description || j.msg || "Connexion refusée");
  sess = { access: j.access_token, refresh: j.refresh_token, exp: Date.now() + (j.expires_in - 60) * 1000, email: j.user && j.user.email };
  sessionStorage.setItem(KEY, JSON.stringify(sess));
}
async function ensure() {
  if (sess && Date.now() > sess.exp) await token("refresh_token", { refresh_token: sess.refresh });
}
async function api(path, opts = {}) {
  await ensure();
  const h = { apikey: SUPA.key, Authorization: `Bearer ${sess.access}`, ...(opts.json !== undefined ? { "Content-Type": "application/json" } : {}), ...(opts.headers || {}) };
  const r = await fetch(`${SUPA.url}${path}`, { method: opts.method || "GET", headers: h, body: opts.json !== undefined ? JSON.stringify(opts.json) : opts.body });
  if (!r.ok) { const t = await r.text().catch(() => ""); const e = new Error(`${r.status} ${t}`); e.status = r.status; e.body = t; throw e; }
  const ct = r.headers.get("content-type") || "";
  return opts.raw ? r : ct.includes("json") ? r.json() : r.text();
}
function show(which) {
  loginForm.hidden = which !== "login";
  setup.hidden = which !== "setup";
  app.hidden = which !== "app";
}
loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const errEl = loginForm.querySelector("[data-login-err]");
  errEl.textContent = "";
  const b = loginForm.querySelector("[type=submit]");
  b.disabled = true;
  try { await token("password", { email: loginForm.email.value.trim(), password: loginForm.password.value }); loginForm.reset(); await start(); }
  catch (er) { errEl.textContent = /invalid/i.test(er.message) ? "Email ou mot de passe incorrect." : er.message; }
  b.disabled = false;
});
root.addEventListener("click", async (e) => {
  if (!e.target.closest("[data-logout]")) return;
  try { await api("/auth/v1/logout", { method: "POST" }); } catch {}
  sess = null; sessionStorage.removeItem(KEY); show("login");
});

async function start() {
  if (!sess) return show("login");
  try {
    const me = await api(`/rest/v1/admins?select=email`);
    if (!me.length) { toast("Ce compte n'a pas les droits d'administration."); sess = null; sessionStorage.removeItem(KEY); return show("login"); }
  } catch (er) {
    if (er.status === 404 || /admins/.test(er.body || "")) return show("setup");
    if (er.status === 401) { sess = null; sessionStorage.removeItem(KEY); return show("login"); }
    toast("Impossible de joindre Supabase."); return show("login");
  }
  root.querySelector("[data-me]").textContent = `Connecté : ${sess.email || ""}`;
  show("app");
  await load();
}

/* ---------- données ---------- */
async function load() {
  listEl.innerHTML = `<p class="rv-empty">Chargement…</p>`;
  try { X = await api(`/rest/v1/experiences?select=*&order=created_at.desc`); } catch (er) { listEl.innerHTML = `<p class="err">Lecture des avis impossible : ${esc(er.message)}</p>`; return; }
  try { R = await api(`/rest/v1/reports?select=*&order=created_at.desc`); } catch { R = []; }
  try { SETTINGS = Object.fromEntries((await api(`/rest/v1/admin_settings?select=*`)).map((s) => [s.key, s.value])); } catch { SETTINGS = {}; }
  deployBtn.hidden = !SETTINGS.deploy_hook;
  render();
}
const by = (st) => X.filter((x) => (x.status || "pending") === st);
const openReports = () => R.filter((r) => !r.resolved);

function render() {
  const T = [["pending", "À valider", by("pending").length], ["published", "Publiés", by("published").length], ["rejected", "Refusés", by("rejected").length], ["reports", "Signalements", openReports().length], ["settings", "Réglages", null]];
  tabsEl.innerHTML = T.map(([k, l, n]) => `<button class="chip chip--btn" role="tab" type="button" data-tab="${k}" aria-selected="${tab === k}" aria-pressed="${tab === k}">${l}${n != null ? ` <b>${n}</b>` : ""}</button>`).join("");
  if (tab === "reports") return renderReports();
  if (tab === "settings") return renderSettings();
  const L = by(tab);
  listEl.innerHTML = L.length ? L.map((x) => card(x)).join("") : `<p class="rv-empty">${tab === "pending" ? "Aucun avis en attente. Bravo !" : "Rien ici pour l'instant."}</p>`;
  loadPreviews();
}
tabsEl.addEventListener("click", (e) => { const b = e.target.closest("[data-tab]"); if (b) { tab = b.dataset.tab; render(); } });
root.querySelector("[data-reload]").addEventListener("click", load);

/* ---------- carte d'un avis ---------- */
const F = (label, name, val, area = false) => `<label class="field"><span>${label}</span>${area ? `<textarea name="${name}" rows="3">${esc(val || "")}</textarea>` : `<input name="${name}" value="${esc(val || "")}">`}</label>`;
const RO = (label, val) => (val == null || val === "" || (Array.isArray(val) && !val.length) ? "" : `<div><dt>${label}</dt><dd>${esc(Array.isArray(val) ? val.join(", ") : typeof val === "object" ? Object.entries(val).map(([k, v]) => `${k} ${v}`).join(" · ") : String(val))}</dd></div>`);
// Chemins de photos venus de la base : n'importe qui peut écrire `details` en envoyant un avis,
// donc on ne garde que des chemins au format attendu (sinon code injecté dans cette page, ou liste qui plante).
const PATH_OK = /^(pending|approved|avatars)\/[\w\/.-]+$/;
const paths = (v) => (Array.isArray(v) ? v.filter((p) => typeof p === "string" && PATH_OK.test(p) && !p.includes("..")) : []);
const path1 = (v) => paths([v])[0] || null;
function card(x) {
  const d = x.details && typeof x.details === "object" ? x.details : {};
  const s = scoreOf(x);
  const pending = paths(d.pending_photos);
  const pub = paths(d.photos);
  const avatar = path1(d.avatar), avatarPending = path1(d.avatar_pending);
  const many = String(x.author_display || "").trim().split(/\s+/).length > 1;
  const tasks = Array.isArray(d.tasks) ? d.tasks.map((t) => `${t.label} ${t.pct} %`).join(" · ") : "";
  return `<article class="card adm-card" data-id="${esc(x.id)}">
    <header class="adm-card__h">
      <div><p class="adm-card__co">${esc(x.company)} <span>· ${esc(x.role || "")}</span></p>
      <p class="adm-card__m">${esc([x.type, x.duration, [x.city, x.country].filter(Boolean).join(", "), x.created_at ? `reçu le ${frDate(x.created_at)}` : "", x.source ? `via ${x.source}` : ""].filter(Boolean).join(" · "))}</p></div>
      <span class="kf__v kf__v--s${s}"><b>${s}</b><small>/5</small> · ${SCORE_LABELS[s]}</span>
    </header>
    ${pending.length || avatarPending ? `<div class="adm-photos"><p class="lbl">Photos en attente · décoche celles à ne pas publier</p><div class="adm-grid">${pending.map((p) => `<label class="adm-ph"><img data-pending="${esc(p)}" alt=""><span><input type="checkbox" data-keep value="${esc(p)}" checked> Publier</span></label>`).join("")}${avatarPending ? `<label class="adm-ph adm-ph--avatar"><img data-pending="${esc(avatarPending)}" alt=""><span><input type="checkbox" data-keep-avatar checked> Photo de profil</span></label>` : ""}</div></div>` : ""}
    ${pub.length || avatar ? `<div class="adm-photos"><p class="lbl">Photos publiées</p><div class="adm-grid">${pub.map((p) => `<figure class="adm-ph"><img src="${esc(PUBLIC(p))}" alt="" loading="lazy"><button class="linkbtn" type="button" data-unpub="${esc(p)}">Retirer</button></figure>`).join("")}${avatar ? `<figure class="adm-ph adm-ph--avatar"><img src="${esc(PUBLIC(avatar))}" alt=""><button class="linkbtn" type="button" data-unavatar>Retirer</button></figure>` : ""}</div></div>` : ""}
    <form class="adm-form" data-form>
      <div class="adm-cols">${F("Entreprise", "company", x.company)}${F("Poste", "role", x.role)}${F("Ville", "city", x.city)}${F("Pays", "country", x.country)}${F(many ? "Prénom affiché ⚠ garder le prénom seul" : "Prénom affiché", "author_display", x.author_display)}${F("École", "school", x.school)}</div>
      ${F("Missions", "missions", x.missions, true)}${F("Journée type", "d.typical_day", d.typical_day, true)}${F("Recrutement", "recruitment", x.recruitment, true)}${F("Conseil", "advice", x.advice, true)}${d.visa ? F("Visa et démarches", "d.visa", d.visa, true) : ""}
    </form>
    <dl class="adm-ro">${RO("Gratification", x.pay)}${RO("Trouvé via", x.channel)}${RO("Embauche proposée", x.offer)}${RO("Recommande", d.recommend)}${RO("Notes détaillées", d.scores)}${RO("Journée", tasks)}${RO("Notes de la ville", d.city_scores)}${RO("Logement", d.housing)}${RO("Loyer", d.rent)}${RO("Langue", d.language)}${RO("Niveau", d.level)}${RO("Année", d.year)}${RO("LinkedIn", d.linkedin_ok ? d.linkedin : "")}${RO("Site de l'entreprise", x.contact)}</dl>
    <div class="adm-acts">
      ${x.status === "published" ? `<a class="tlink" href="${reviewPath(x)}" target="_blank">Voir la page</a><button class="btn btn--ghost btn--s" type="button" data-act="save">Enregistrer les modifications</button><button class="btn btn--ghost btn--s" type="button" data-act="unpublish">Dépublier</button>`
      : x.status === "rejected" ? `<button class="btn btn--ghost btn--s" type="button" data-act="restore">Remettre en attente</button><button class="linkbtn adm-danger" type="button" data-act="delete">Supprimer définitivement</button>`
      : `<button class="btn btn--ghost btn--s" type="button" data-act="reject">Refuser</button><button class="btn btn--signal btn--s" type="button" data-act="approve">Publier</button>`}
    </div>
  </article>`;
}
async function loadPreviews() {
  for (const img of listEl.querySelectorAll("img[data-pending]")) {
    const p = img.dataset.pending;
    if (!blobs.has(p)) {
      try { const r = await api(`/storage/v1/object/authenticated/photos-pending/${p}`, { raw: true }); blobs.set(p, URL.createObjectURL(await r.blob())); }
      catch { blobs.set(p, null); }
    }
    if (blobs.get(p)) img.src = blobs.get(p); else img.closest(".adm-ph").classList.add("is-missing");
  }
}

/* ---------- actions ---------- */
function edits(cardEl, x) {
  const f = cardEl.querySelector("[data-form]");
  const cols = {}, det = {};
  for (const el of f.elements) {
    if (!el.name) continue;
    const v = el.value.trim() || null;
    if (el.name.startsWith("d.")) det[el.name.slice(2)] = v; else cols[el.name] = v;
  }
  if (!cols.company) throw new Error("Le nom de l'entreprise est obligatoire.");
  return { cols, details: { ...(x.details || {}), ...det } };
}
async function copyToPublic(src, dest) {
  const r = await api(`/storage/v1/object/authenticated/photos-pending/${src}`, { raw: true });
  const blob = await r.blob();
  await api(`/storage/v1/object/photos/${dest}`, { method: "POST", body: blob, headers: { "Content-Type": blob.type || "image/jpeg", "x-upsert": "true" } });
  return dest;
}
async function removeFiles(bucket, paths) {
  if (paths.length) await api(`/storage/v1/object/${bucket}`, { method: "DELETE", json: { prefixes: paths } });
}
async function patch(x, body) {
  await api(`/rest/v1/experiences?id=eq.${encodeURIComponent(x.id)}`, { method: "PATCH", json: body, headers: { Prefer: "return=minimal" } });
}

listEl.addEventListener("click", async (e) => {
  const cardEl = e.target.closest("[data-id]");
  if (!cardEl) return;
  const x = X.find((y) => String(y.id) === cardEl.dataset.id);
  const d = x.details || {};
  const btn = e.target.closest("button");
  if (!btn) return;
  const run = async (label, fn) => {
    btn.disabled = true; const old = btn.textContent; btn.textContent = label;
    try { await fn(); await load(); } catch (er) { console.warn(er); toast(er.message.length < 140 ? er.message : "L'action a échoué. Réessaie."); btn.disabled = false; btn.textContent = old; }
  };
  const act = btn.dataset.act;
  if (act === "approve") return run("Publication…", async () => {
    const ed = edits(cardEl, x);
    const keep = [...cardEl.querySelectorAll("[data-keep]:checked")].map((i) => i.value);
    const folder = String(d.upload_id || x.id).replace(/[^a-z0-9-]/gi, "");
    const photos = [...paths(d.photos)];
    for (let i = 0; i < keep.length; i++) photos.push(await copyToPublic(keep[i], `approved/${folder}/${Date.now()}-${i + 1}.jpg`));
    let avatar = path1(d.avatar);
    if (path1(d.avatar_pending) && cardEl.querySelector("[data-keep-avatar]")?.checked) avatar = await copyToPublic(path1(d.avatar_pending), `avatars/${folder}-${Date.now()}.jpg`);
    const details = { ...ed.details, photos, avatar, pending_photos: [], avatar_pending: null };
    await patch(x, { ...ed.cols, status: "published", details });
    await removeFiles("photos-pending", [...paths(d.pending_photos), path1(d.avatar_pending)].filter(Boolean)).catch(() => {});
    toast("Avis publié. Mets le site à jour pour créer sa page.", 4000);
  });
  if (act === "reject") {
    if (!confirm("Refuser cet avis ? Ses photos en attente seront supprimées.")) return;
    return run("Refus…", async () => {
      await patch(x, { status: "rejected", details: x.details ? { ...d, pending_photos: [], avatar_pending: null } : undefined });
      await removeFiles("photos-pending", [...paths(d.pending_photos), path1(d.avatar_pending)].filter(Boolean)).catch(() => {});
      toast("Avis refusé.");
    });
  }
  if (act === "save") return run("Enregistrement…", async () => { const ed = edits(cardEl, x); await patch(x, { ...ed.cols, details: ed.details }); toast("Modifications enregistrées."); });
  if (act === "unpublish") return run("…", async () => { await patch(x, { status: "pending" }); toast("Avis retiré du site, remis en attente."); });
  if (act === "restore") return run("…", async () => { await patch(x, { status: "pending" }); toast("Avis remis en attente."); });
  if (act === "delete") {
    if (!confirm("Supprimer définitivement cet avis ? Cette action est irréversible.")) return;
    return run("Suppression…", async () => {
      await removeFiles("photos", [...paths(d.photos), path1(d.avatar)].filter(Boolean)).catch(() => {});
      await api(`/rest/v1/experiences?id=eq.${encodeURIComponent(x.id)}`, { method: "DELETE", headers: { Prefer: "return=minimal" } });
      toast("Avis supprimé.");
    });
  }
  if (btn.dataset.unpub) {
    const p = btn.dataset.unpub;
    if (!confirm("Retirer cette photo du site ?")) return;
    return run("…", async () => { await patch(x, { details: { ...d, photos: paths(d.photos).filter((q) => q !== p) } }); await removeFiles("photos", [p]).catch(() => {}); toast("Photo retirée."); });
  }
  if (btn.hasAttribute("data-unavatar")) {
    if (!confirm("Retirer la photo de profil ?")) return;
    return run("…", async () => { await patch(x, { details: { ...d, avatar: null } }); await removeFiles("photos", [path1(d.avatar)].filter(Boolean)).catch(() => {}); toast("Photo de profil retirée."); });
  }
});

/* ---------- signalements ---------- */
function renderReports() {
  const L = openReports();
  listEl.innerHTML = L.length ? L.map((r) => {
    const x = X.find((y) => String(y.id) === String(r.experience_id));
    return `<article class="card adm-card" data-report-id="${esc(r.id ?? "")}" data-exp="${esc(r.experience_id ?? "")}">
      <header class="adm-card__h"><div><p class="adm-card__co">${x ? `${esc(x.company)} <span>· ${esc(x.role || "")}</span>` : "Avis introuvable"}</p><p class="adm-card__m">${r.created_at ? `Signalé le ${frDate(r.created_at)}` : ""}${x ? ` · statut : ${esc(x.status)}` : ""}</p></div></header>
      <p class="rv-text">« ${esc(r.reason || "")} »</p>
      <div class="adm-acts">${x && x.status === "published" ? `<a class="tlink" href="${reviewPath(x)}" target="_blank">Voir l'avis</a><button class="btn btn--ghost btn--s" type="button" data-rep="hide">Dépublier l'avis</button>` : ""}<button class="btn btn--ink btn--s" type="button" data-rep="done">Marquer comme traité</button></div>
    </article>`;
  }).join("") : `<p class="rv-empty">Aucun signalement à traiter.</p>`;
}
listEl.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-rep]");
  if (!b) return;
  const c = b.closest("[data-report-id]");
  b.disabled = true;
  try {
    if (b.dataset.rep === "hide" && c.dataset.exp) await api(`/rest/v1/experiences?id=eq.${encodeURIComponent(c.dataset.exp)}`, { method: "PATCH", json: { status: "pending" }, headers: { Prefer: "return=minimal" } });
    if (c.dataset.reportId) await api(`/rest/v1/reports?id=eq.${encodeURIComponent(c.dataset.reportId)}`, { method: "PATCH", json: { resolved: true }, headers: { Prefer: "return=minimal" } });
    toast(b.dataset.rep === "hide" ? "Avis retiré et signalement traité." : "Signalement traité.");
    await load();
  } catch (er) { toast("L'action a échoué."); b.disabled = false; }
});

/* ---------- réglages ---------- */
function renderSettings() {
  listEl.innerHTML = `<div class="card adm-card">
    <h2 class="h3">Mise à jour du site</h2>
    <p>Les listes se mettent à jour toutes seules ; les pages d'avis et d'entreprise sont créées quand le site est reconstruit. Colle ici le lien « Deploy Hook » de Vercel (Settings &gt; Git &gt; Deploy Hooks) pour avoir un bouton « Mettre le site à jour ».</p>
    <form data-settings class="adm-set"><label class="field"><span>Deploy Hook Vercel</span><input name="deploy_hook" type="url" value="${esc(SETTINGS.deploy_hook || "")}" placeholder="https://api.vercel.com/v1/integrations/deploy/…"></label><button class="btn btn--ink btn--s" type="submit">Enregistrer</button></form>
  </div>
  <div class="card adm-card"><h2 class="h3">Ajouter un admin</h2><p>Dans Supabase : crée le compte (Authentication &gt; Users &gt; Add user), puis ajoute son email dans la table <code>admins</code> (Table Editor, ou la ligne prévue en bas du fichier SQL).</p></div>`;
}
listEl.addEventListener("submit", async (e) => {
  const f = e.target.closest("[data-settings]");
  if (!f) return;
  e.preventDefault();
  try {
    await api(`/rest/v1/admin_settings`, { method: "POST", json: { key: "deploy_hook", value: f.deploy_hook.value.trim() || null }, headers: { Prefer: "resolution=merge-duplicates,return=minimal" } });
    toast("Réglage enregistré."); await load(); tab = "settings"; render();
  } catch { toast("Enregistrement impossible."); }
});
deployBtn.addEventListener("click", async () => {
  if (!SETTINGS.deploy_hook) return;
  deployBtn.disabled = true;
  try { await fetch(SETTINGS.deploy_hook, { method: "POST", mode: "no-cors" }); toast("Mise à jour lancée : le site sera à jour d'ici une à deux minutes.", 4000); }
  catch { toast("Le lancement a échoué."); }
  setTimeout(() => (deployBtn.disabled = false), 20000);
});

start();
