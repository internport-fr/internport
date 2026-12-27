// Espace de validation : connexion admin par code e-mail (Supabase Auth, voir auth.mjs), avis et photos à valider,
// photos de profil des comptes, signalements.
// Les droits sont vérifiés côté Supabase (règles « internport_ » et fonction is_admin) : cette page ne fait qu'afficher.
import { SUPA, esc, SCORE_LABELS, scoreOf, highlightsOf, reviewPath as studentPath, pupilOf, frDate } from "./shared.mjs";
import { toast } from "./app.mjs";
import { sendCode, verifyCode, api, rpc, signedIn, me, logout } from "./auth.mjs";

const root = document.querySelector("[data-admin]");
const loginForm = root.querySelector("[data-login]");
const setup = root.querySelector("[data-setup]");
const app = root.querySelector("[data-app]");
const listEl = root.querySelector("[data-list]");
const tabsEl = root.querySelector("[data-tabs]");
const deployBtn = root.querySelector("[data-deploy]");
const PUBLIC = (p) => `${SUPA.url}/storage/v1/object/public/photos/${p}`;

let X = [], PRIV = new Map(), R = [], P = [], O = [], C = [], J = [], offersOk = true, convOk = true, journalOk = true, SETTINGS = {}, tab = "news";
const blobs = new Map(); // aperçus des photos en attente

/* ---------- connexion (code reçu par e-mail) ---------- */
function show(which) {
  loginForm.hidden = which !== "login";
  setup.hidden = which !== "setup";
  app.hidden = which !== "app";
}
let codeSent = false;
loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const errEl = loginForm.querySelector("[data-login-err]");
  errEl.textContent = ""; errEl.classList.remove("is-ok");
  const b = loginForm.querySelector("[data-login-btn]");
  b.disabled = true;
  try {
    if (!codeSent) {
      await sendCode(loginForm.email.value.trim(), "/admin");
      codeSent = true;
      loginForm.querySelector("[data-code-row]").hidden = false;
      loginForm.code.focus();
      b.textContent = "Se connecter";
      errEl.textContent = "Code envoyé : regarde la boîte mail de l'équipe."; errEl.classList.add("is-ok");
    } else {
      await verifyCode(loginForm.email.value.trim(), loginForm.code.value, loginForm.remember ? loginForm.remember.checked : true);
      loginForm.reset(); codeSent = false; loginForm.querySelector("[data-code-row]").hidden = true; b.textContent = "Recevoir le code";
      await start();
    }
  } catch (er) { errEl.textContent = er.message; }
  b.disabled = false;
});
root.addEventListener("click", async (e) => {
  if (!e.target.closest("[data-logout]")) return;
  await logout(); show("login");
});

async function start() {
  if (!signedIn()) return show("login");
  try {
    const mine = await api(`/rest/v1/admins?select=email`);
    // Compte étudiant sans droits : on ne le déconnecte pas (il garde sa session sur le reste du site).
    if (!mine.length) { toast("Ce compte n'a pas les droits d'administration : connecte-toi avec l'adresse de l'équipe.", 5000); return show("login"); }
  } catch (er) {
    if (er.status === 404 || /admins/.test(er.body || "")) return show("setup");
    if (er.status === 401) { await logout(); return show("login"); }
    toast("Impossible de joindre Supabase."); return show("login");
  }
  root.querySelector("[data-me]").textContent = `Connecté : ${me().email || ""}`;
  show("app");
  await load();
}

/* ---------- données ---------- */
async function load() {
  listEl.innerHTML = `<p class="rv-empty">Chargement…</p>`;
  try { X = await api(`/rest/v1/experiences?select=*&order=created_at.desc`); } catch (er) { listEl.innerHTML = `<p class="err">Lecture des avis impossible : ${esc(er.message)}</p>`; return; }
  // Réponses privées des avis publiés (supabase/2026-12-23_reponses_privees.sql) : affichées ici, jamais renvoyées à la base.
  try { PRIV = new Map((await api(`/rest/v1/experience_private?select=experience_id,rating,answers`)).map((p) => [p.experience_id, p])); } catch { PRIV = new Map(); }
  try { R = await api(`/rest/v1/reports?select=*&order=created_at.desc`); } catch { R = []; }
  try { P = await api(`/rest/v1/profiles?select=id,first_name,avatar,avatar_pending,updated_at&avatar_pending=not.is.null&order=updated_at.desc`); } catch { P = []; }
  // Offres proposées par les visiteurs (règle d'accès : supabase/2026-12-18_offres_admin.sql).
  try { O = await api(`/rest/v1/offers?select=id,title,company,city,country,zone,domain,pay,url,note,posted_at,created_at&proposed=eq.true&active=eq.false&order=created_at.desc`); offersOk = true; } catch { O = []; offersOk = false; }
  // Conversations signalées de la messagerie (supabase/2026-12-18_messagerie.sql) : seules celles-ci sont lisibles par l'équipe.
  try { C = await rpc("admin_reported_conversations"); convOk = true; } catch { C = []; convOk = false; }
  // Nouveautés, messages reçus et alertes (supabase/2026-12-27_journal_admin.sql).
  try { J = await api(`/rest/v1/admin_journal?select=*&order=created_at.desc&limit=200`); journalOk = true; } catch { J = []; journalOk = false; }
  try { SETTINGS = Object.fromEntries((await api(`/rest/v1/admin_settings?select=*`)).map((s) => [s.key, s.value])); } catch { SETTINGS = {}; }
  deployBtn.hidden = !SETTINGS.deploy_hook;
  render();
}
const by = (st) => X.filter((x) => (x.status || "pending") === st);
// Avis déjà publiés auxquels leur auteur a ajouté des photos depuis son compte.
const photosWaiting = () => X.filter((x) => x.status === "published" && ((x.details || {}).pending_photos || []).length);
const openReports = () => R.filter((r) => !r.resolved);

function render() {
  const T = [["news", "À savoir", J.filter(toDo).length], ["pending", "À valider", by("pending").length + photosWaiting().length], ["avatars", "Photos de profil", P.length], ["published", "Publiés", by("published").length], ["rejected", "Refusés", by("rejected").length], ["offers", "Offres proposées", O.length], ["reports", "Signalements", openReports().length], ["convs", "Messages signalés", C.length], ["settings", "Réglages", null]];
  tabsEl.innerHTML = T.map(([k, l, n]) => `<button class="chip chip--btn" role="tab" type="button" data-tab="${k}" aria-selected="${tab === k}" aria-pressed="${tab === k}">${l}${n != null ? ` <b>${n}</b>` : ""}</button>`).join("");
  if (tab === "news") return renderNews();
  if (tab === "reports") return renderReports();
  if (tab === "avatars") return renderAvatars();
  if (tab === "offers") return renderOffers();
  if (tab === "convs") return renderConvs();
  if (tab === "settings") return renderSettings();
  const L = tab === "pending" ? [...by("pending"), ...photosWaiting()] : by(tab);
  listEl.innerHTML = L.length ? L.map((x) => card(x)).join("") : `<p class="rv-empty">${tab === "pending" ? "Aucun avis en attente. Bravo !" : "Rien ici pour l'instant."}</p>`;
  loadPreviews();
}
tabsEl.addEventListener("click", (e) => { const b = e.target.closest("[data-tab]"); if (b) { tab = b.dataset.tab; render(); } });
root.querySelector("[data-reload]").addEventListener("click", load);

// Avis de 3e et de 2de : pas de page à eux, ils sont tous sur /stage-3e-seconde.
const reviewPath = (x) => (pupilOf(x) ? `/stage-3e-seconde#t-${x.id}` : studentPath(x));

/* ---------- carte d'un avis ---------- */
const F = (label, name, val, area = false) => `<label class="field"><span>${label}</span>${area ? `<textarea name="${name}" rows="3">${esc(val || "")}</textarea>` : `<input name="${name}" value="${esc(val || "")}">`}</label>`;
const RO = (label, val) => (val == null || val === "" || (Array.isArray(val) && !val.length) ? "" : `<div><dt>${label}</dt><dd>${esc(Array.isArray(val) ? val.join(", ") : typeof val === "object" ? Object.entries(val).map(([k, v]) => `${k} ${v}`).join(" · ") : String(val))}</dd></div>`);
// Chemins de photos venus de la base : n'importe qui peut écrire `details` en envoyant un avis,
// donc on ne garde que des chemins au format attendu (sinon code injecté dans cette page, ou liste qui plante).
const PATH_OK = /^(pending|approved|avatars)\/[\w\/.-]+$/;
const paths = (v) => (Array.isArray(v) ? v.filter((p) => typeof p === "string" && PATH_OK.test(p) && !p.includes("..")) : []);
const path1 = (v) => paths([v])[0] || null;
const altsOf = (d) => (d.photo_alts && typeof d.photo_alts === "object" && !Array.isArray(d.photo_alts) ? d.photo_alts : {});
function card(x) {
  const d = x.details && typeof x.details === "object" ? x.details : {};
  const priv = PRIV.get(x.id) || {}, pd = { ...(priv.answers || {}), ...d };
  const lv = pupilOf(x); // "3e", "2de" ou "" (étudiant)
  const s = scoreOf({ rating: x.rating || priv.rating, details: pd });
  const pending = paths(d.pending_photos);
  const pub = paths(d.photos);
  const alts = altsOf(d);
  const avatar = path1(d.avatar), avatarPending = path1(d.avatar_pending);
  const many = String(x.author_display || "").trim().split(/\s+/).length > 1;
  const tasks = Array.isArray(d.tasks) ? d.tasks.map((t) => `${t.label} ${t.pct} %`).join(" · ") : "";
  return `<article class="card adm-card" data-id="${esc(x.id)}">
    <header class="adm-card__h">
      <div><p class="adm-card__co">${lv ? `<b class="lv lv--${lv}">${lv}</b> ` : ""}${esc(x.company)} <span>· ${esc(x.role || "")}</span></p>
      <p class="adm-card__m">${esc([x.type, x.duration, [x.city, x.country].filter(Boolean).join(", "), x.created_at ? `reçu le ${frDate(x.created_at)}` : "", x.source ? `via ${x.source}` : ""].filter(Boolean).join(" · "))}</p></div>
      <span class="kf__v kf__v--s${s}" title="Réponse vue seulement par l'équipe, jamais publiée">${esc(pd.recommend ? `Recommande : ${pd.recommend}` : `Ancienne note : ${SCORE_LABELS[s]}`)} · interne</span>
    </header>
    ${pending.length || avatarPending ? `<div class="adm-photos"><p class="lbl">Photos en attente · décoche celles à ne pas publier</p><div class="adm-grid">${pending.map((p) => `<div class="adm-ph"><img data-pending="${esc(p)}" alt=""><label><input type="checkbox" data-keep value="${esc(p)}" checked> Publier</label><input class="adm-alt" data-alt-for="${esc(p)}" value="${esc(alts[p] || "")}" maxlength="200" placeholder="Description (texte alternatif)" aria-label="Description de la photo"></div>`).join("")}${avatarPending ? `<label class="adm-ph adm-ph--avatar"><img data-pending="${esc(avatarPending)}" alt=""><span><input type="checkbox" data-keep-avatar checked> Photo de profil</span></label>` : ""}</div></div>` : ""}
    ${pub.length || avatar ? `<div class="adm-photos"><p class="lbl">Photos publiées</p><div class="adm-grid">${pub.map((p) => `<figure class="adm-ph"><img src="${esc(PUBLIC(p))}" alt="" loading="lazy"><input class="adm-alt" data-alt-for="${esc(p)}" value="${esc(alts[p] || "")}" maxlength="200" placeholder="Description (texte alternatif)" aria-label="Description de la photo"><button class="linkbtn" type="button" data-unpub="${esc(p)}">Retirer</button></figure>`).join("")}${avatar ? `<figure class="adm-ph adm-ph--avatar"><img src="${esc(PUBLIC(avatar))}" alt=""><button class="linkbtn" type="button" data-unavatar>Retirer</button></figure>` : ""}</div></div>` : ""}
    <form class="adm-form" data-form>
      ${lv ? `<p class="adm-note">Avis d'élève : l'auteur est peut-être mineur. Avant de publier, retire tout nom, tout établissement et tout détail qui permettrait de le reconnaître.</p>
      <div class="adm-cols">${F("Entreprise", "company", x.company)}${F("Métier découvert", "role", x.role)}${F("Ville", "city", x.city)}${F("Pays", "country", x.country)}</div>
      ${F("Année du stage (4 chiffres)", "d.year", d.year)}${F("Sa semaine", "missions", x.missions, true)}${F("Ce qui lui a plu", "d.pros", d.pros, true)}${F("Ce qui lui a moins plu", "d.cons", d.cons, true)}${F("Conseil", "advice", x.advice, true)}` : `<div class="adm-cols">${F("Entreprise", "company", x.company)}${F("Poste", "role", x.role)}${F("Ville", "city", x.city)}${F("Pays", "country", x.country)}${F(many ? "Prénom affiché ⚠ garder le prénom seul" : "Prénom affiché", "author_display", x.author_display)}${F("École", "school", x.school)}</div>
      ${F("Année du stage (4 chiffres)", "d.year", d.year)}${F("Missions", "missions", x.missions, true)}${F("Journée type", "d.typical_day", d.typical_day, true)}${F("L'équipe et l'encadrement", "d.team", d.team, true)}${F("Recrutement", "recruitment", x.recruitment, true)}${F("Ce qui était bien", "d.pros", d.pros, true)}${F("Ce qui l'était moins", "d.cons", d.cons, true)}${F("Conseil", "advice", x.advice, true)}${d.visa ? F("Visa et démarches", "d.visa", d.visa, true) : ""}${d.settle_tip ? F("Pour s'installer", "d.settle_tip", d.settle_tip, true) : ""}`}
    </form>
    <dl class="adm-ro">${lv ? RO("Classe", lv) + RO("Sur place", d.did) : ""}${RO("Gratification", x.pay)}${RO("Trouvé via", x.channel)}${RO("Délai de réponse", d.response_time)}${RO("Embauche proposée", x.offer)}${RO("Points forts", highlightsOf(x))}${RO("Notes détaillées (anciennes)", pd.scores)}${RO("Journée", tasks)}${RO("Notes de la ville", d.city_scores)}${RO("Logement", d.housing)}${RO("Loyer", d.rent)}${RO("Langue", d.language)}${RO("Niveau", d.level)}${RO("Année", d.year)}${RO("Messages", d.messages_ok === true ? "L'auteur accepte les messages" : "")}${RO("LinkedIn", d.linkedin_ok ? d.linkedin : "")}${RO("Site de l'entreprise", x.contact)}</dl>
    <div class="adm-acts">
      ${x.status === "published" && pending.length ? `<button class="btn btn--ghost btn--s" type="button" data-act="photos-reject">Refuser ces photos</button><button class="btn btn--signal btn--s" type="button" data-act="photos">Publier les photos cochées</button>` : ""}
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
  if (det.year && !/^20\d{2}$/.test(det.year)) throw new Error("L'année du stage doit avoir 4 chiffres, par exemple 2025.");
  if (det.year) det.year = +det.year;
  return { cols, details: { ...(x.details || {}), ...det } };
}
// Descriptions des photos (texte alternatif) saisies dans la carte.
function altsFrom(cardEl, d) {
  const a = { ...altsOf(d) };
  for (const i of cardEl.querySelectorAll("[data-alt-for]")) { const v = i.value.trim().slice(0, 200); if (v) a[i.dataset.altFor] = v; else delete a[i.dataset.altFor]; }
  return a;
}
// Copie les photos cochées vers le dossier public et renvoie { photos, alts }.
async function publishPhotos(cardEl, x, d) {
  const alts = altsFrom(cardEl, d);
  const keep = paths([...cardEl.querySelectorAll("[data-keep]:checked")].map((i) => i.value));
  const folder = String(d.upload_id || x.id).replace(/[^a-z0-9-]/gi, "");
  const photos = [...paths(d.photos)];
  for (let i = 0; i < keep.length; i++) {
    const dest = await copyToPublic(keep[i], `approved/${folder}/${Date.now()}-${i + 1}.jpg`);
    photos.push(dest);
    if (alts[keep[i]]) alts[dest] = alts[keep[i]];
  }
  for (const p of paths(d.pending_photos)) delete alts[p];
  return { photos, alts };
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
    const { photos, alts } = await publishPhotos(cardEl, x, d);
    let avatar = path1(d.avatar);
    const folder = String(d.upload_id || x.id).replace(/[^a-z0-9-]/gi, "");
    if (path1(d.avatar_pending) && cardEl.querySelector("[data-keep-avatar]")?.checked) avatar = await copyToPublic(path1(d.avatar_pending), `avatars/${folder}-${Date.now()}.jpg`);
    const { claim, photos_waiting, ...rest } = ed.details;
    const details = { ...rest, photos, photo_alts: alts, avatar, pending_photos: [], avatar_pending: null };
    await patch(x, { ...ed.cols, status: "published", details });
    await removeFiles("photos-pending", [...paths(d.pending_photos), path1(d.avatar_pending)].filter(Boolean)).catch(() => {});
    toast("Avis publié. Mets le site à jour pour créer sa page.", 4000);
  });
  if (act === "photos") return run("Publication…", async () => {
    const { photos, alts } = await publishPhotos(cardEl, x, d);
    const { photos_waiting, ...rest } = d;
    await patch(x, { details: { ...rest, photos, photo_alts: alts, pending_photos: [] } });
    await removeFiles("photos-pending", paths(d.pending_photos)).catch(() => {});
    toast("Photos publiées. Mets le site à jour pour les afficher.", 4000);
  });
  if (act === "photos-reject") {
    if (!confirm("Refuser ces photos ? Elles seront supprimées.")) return;
    return run("…", async () => {
      const alts = { ...altsOf(d) };
      for (const p of paths(d.pending_photos)) delete alts[p];
      const { photos_waiting, ...rest } = d;
      await patch(x, { details: { ...rest, pending_photos: [], photo_alts: alts } });
      await removeFiles("photos-pending", paths(d.pending_photos)).catch(() => {});
      toast("Photos refusées.");
    });
  }
  if (act === "reject") {
    if (!confirm("Refuser cet avis ? Ses photos en attente seront supprimées.")) return;
    return run("Refus…", async () => {
      await patch(x, { status: "rejected", details: x.details ? { ...d, pending_photos: [], avatar_pending: null } : undefined });
      await removeFiles("photos-pending", [...paths(d.pending_photos), path1(d.avatar_pending)].filter(Boolean)).catch(() => {});
      toast("Avis refusé.");
    });
  }
  if (act === "save") return run("Enregistrement…", async () => { const ed = edits(cardEl, x); await patch(x, { ...ed.cols, details: { ...ed.details, photo_alts: altsFrom(cardEl, d) } }); toast("Modifications enregistrées."); });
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

/* ---------- à savoir : ce qui attend l'équipe, nouveautés et alertes ---------- */
const LEVELS = [["urgent", "Urgent"], ["todo", "À faire"], ["info", "Bon à savoir"], ["ignore", "Sans intérêt : publicité, spam"]];
const toDo = (j) => !j.done_at && (j.level === "urgent" || j.level === "todo");
const linkOk = (u) => (/^(https:\/\/|\/(?!\/))/.test(u || "") ? u : "");
let newsDone = false;
function newsItem(j) {
  const u = linkOk(j.url);
  return `<article class="card adm-card adm-news adm-news--${LEVELS.some(([k]) => k === j.level) ? j.level : "info"}" data-news="${esc(j.id)}">
    <div><p class="adm-card__co">${esc(j.title)}</p><p class="adm-card__m">${esc([j.source, frDate(j.created_at), j.done_at ? `traité le ${frDate(j.done_at)}` : ""].filter(Boolean).join(" · "))}</p></div>
    ${j.body ? `<p class="adm-news__b">${esc(j.body)}</p>` : ""}
    <div class="adm-acts">${u ? `<a class="tlink" href="${esc(u)}" target="_blank" rel="noopener">Ouvrir</a>` : ""}<button class="btn btn--ghost btn--s" type="button" data-news-act="${j.done_at ? "undo" : "done"}">${j.done_at ? "Remettre à traiter" : "Marquer comme traité"}</button></div>
  </article>`;
}
function renderNews() {
  const week = Date.now() - 7 * 864e5;
  const waiting = [["pending", by("pending").length, "avis à valider"], ["pending", photosWaiting().length, "avis avec de nouvelles photos"], ["avatars", P.length, "photo(s) de profil"], ["offers", O.length, "offre(s) proposée(s)"], ["reports", openReports().length, "signalement(s) d'avis"], ["convs", C.length, "conversation(s) signalée(s)"]].filter(([, n]) => n);
  const recent = X.filter((x) => +new Date(x.created_at) > week).length;
  const head = `<div class="card adm-card"><h2 class="h3">En attente sur le site</h2>
    ${waiting.length ? `<div class="adm-tabs adm-news__w">${waiting.map(([k, n, l]) => `<button class="chip chip--btn" type="button" data-go="${k}"><b>${n}</b> ${l}</button>`).join("")}</div>` : `<p>Rien n'attend l'équipe.</p>`}
    <p class="adm-card__m">${by("published").length} avis publiés en tout · ${recent} reçu${recent > 1 ? "s" : ""} ces 7 derniers jours</p></div>`;
  if (!journalOk) { listEl.innerHTML = `${head}<p class="rv-empty">Les nouveautés ne sont pas lisibles : lance une fois <code>supabase/2026-12-27_journal_admin.sql</code> dans Supabase (SQL Editor).</p>`; return; }
  const open = J.filter((j) => !j.done_at), done = J.filter((j) => j.done_at);
  listEl.innerHTML = head
    + LEVELS.map(([k, l]) => { const L = open.filter((j) => j.level === k); return L.length ? `<h2 class="h3 adm-news__t">${l} <span>${L.length}</span></h2>${L.map(newsItem).join("")}` : ""; }).join("")
    + (open.length ? "" : `<p class="rv-empty">Aucune nouveauté à lire.</p>`)
    + (done.length ? `<details class="adm-news__d"${newsDone ? " open" : ""}><summary>Déjà traité (${done.length})</summary><div class="adm-list">${done.map(newsItem).join("")}</div></details>` : "");
}
listEl.addEventListener("click", async (e) => {
  const go = e.target.closest("[data-go]");
  if (go) { tab = go.dataset.go; return render(); }
  const b = e.target.closest("[data-news-act]");
  if (!b) return;
  const j = J.find((y) => String(y.id) === b.closest("[data-news]").dataset.news);
  const done_at = b.dataset.newsAct === "done" ? new Date().toISOString() : null;
  newsDone = !!listEl.querySelector(".adm-news__d")?.open;
  b.disabled = true;
  try {
    await api(`/rest/v1/admin_journal?id=eq.${encodeURIComponent(j.id)}`, { method: "PATCH", json: { done_at }, headers: { Prefer: "return=minimal" } });
    j.done_at = done_at; render();
  } catch { toast("L'action a échoué. Réessaie."); b.disabled = false; }
});

/* ---------- photos de profil des comptes ---------- */
function renderAvatars() {
  listEl.innerHTML = P.length ? `<div class="adm-grid adm-grid--av">${P.map((p) => `<article class="card adm-card adm-avc" data-prof="${esc(p.id)}">
    <div class="adm-ph adm-ph--avatar"><img data-pending="${esc(p.avatar_pending)}" alt=""></div>
    <p class="adm-card__co">${esc(p.first_name || "Sans prénom")}</p>
    <p class="adm-card__m">${p.avatar ? "Remplace une photo déjà validée" : "Première photo"}</p>
    <div class="adm-acts"><button class="btn btn--ghost btn--s" type="button" data-av-no>Refuser</button><button class="btn btn--signal btn--s" type="button" data-av-ok>Valider</button></div>
  </article>`).join("")}</div>` : `<p class="rv-empty">Aucune photo de profil à valider.</p>`;
  loadPreviews();
}
listEl.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-av-ok], [data-av-no]");
  if (!b) return;
  const c = b.closest("[data-prof]");
  const p = P.find((y) => y.id === c.dataset.prof);
  b.disabled = true;
  try {
    if (b.hasAttribute("data-av-ok")) {
      const dest = await copyToPublic(p.avatar_pending, `avatars/profile-${p.id.slice(0, 8)}-${Date.now()}.jpg`);
      await rpc("admin_avatar_decide", { p_user: p.id, p_avatar: dest });
      toast("Photo validée : elle s'affichera sur ses avis signés après la mise à jour du site.", 4000);
    } else {
      await rpc("admin_avatar_decide", { p_user: p.id, p_avatar: null });
      toast("Photo refusée.");
    }
    await removeFiles("photos-pending", [p.avatar_pending]).catch(() => {});
    await load(); tab = "avatars"; render();
  } catch (er) { toast(er.message.length < 140 ? er.message : "L'action a échoué."); b.disabled = false; }
});

/* ---------- offres proposées par les visiteurs (/partager-une-offre) ---------- */
const ZONES_ADM = ["Pays basque & Landes", "Béarn & Bigorre", "Bordeaux & Nouvelle-Aquitaine", "Étranger"];
function renderOffers() {
  if (!offersOk) { listEl.innerHTML = `<p class="rv-empty">Les offres proposées ne sont pas lisibles : lance une fois <code>supabase/2026-12-18_offres_admin.sql</code> dans Supabase (SQL Editor).</p>`; return; }
  listEl.innerHTML = O.length ? O.map((o) => `<article class="card adm-card" data-offer="${esc(o.id)}">
    <p class="adm-card__co">${esc(o.title)}</p>
    <p class="adm-card__m">${esc(o.company)} · ${esc([o.city, o.country].filter(Boolean).join(", "))} · proposée le ${frDate(o.created_at)}</p>
    <p><a class="tlink" href="${esc(/^https?:\/\//.test(o.url || "") ? o.url : "#")}" target="_blank" rel="noopener nofollow">Ouvrir l'annonce ↗</a> <small class="acc-small">Vérifie qu'elle est encore ouverte avant de publier.</small></p>
    ${o.note ? `<p class="acc-small">Mot de la personne : « ${esc(o.note)} »</p>` : ""}
    <div class="adm-cols">
      <label class="field"><span>Zone</span><select name="zone">${ZONES_ADM.map((z) => `<option${z === o.zone ? " selected" : ""}>${esc(z)}</option>`).join("")}</select></label>
      <label class="field"><span>Ville</span><input name="city" value="${esc(o.city || "")}"></label>
      <label class="field"><span>Domaine</span><input name="domain" value="${esc(o.domain || "")}"></label>
      <label class="field"><span>Gratification</span><input name="pay" value="${esc(o.pay || "")}"></label>
    </div>
    <div class="adm-acts"><button class="btn btn--ghost btn--s" type="button" data-off-no>Refuser</button><button class="btn btn--signal btn--s" type="button" data-off-ok>Publier</button></div>
  </article>`).join("") : `<p class="rv-empty">Aucune offre proposée en attente.</p>`;
}
listEl.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-off-ok], [data-off-no]");
  if (!b) return;
  const c = b.closest("[data-offer]");
  const id = encodeURIComponent(c.dataset.offer);
  if (b.hasAttribute("data-off-no") && !confirm("Refuser et supprimer cette offre proposée ?")) return;
  b.disabled = true;
  try {
    if (b.hasAttribute("data-off-ok")) {
      const v = (n) => (c.querySelector(`[name="${n}"]`)?.value || "").trim() || null;
      await api(`/rest/v1/offers?id=eq.${id}`, { method: "PATCH", json: { active: true, zone: v("zone"), city: v("city"), domain: v("domain"), pay: v("pay"), checked_at: new Date().toISOString() }, headers: { Prefer: "return=minimal" } });
      toast(SETTINGS.deploy_hook ? "Offre publiée. Clique sur « Mettre le site à jour » pour la voir en ligne." : "Offre publiée : elle sera en ligne après la mise à jour de la nuit.", 4500);
    } else {
      await api(`/rest/v1/offers?id=eq.${id}`, { method: "DELETE", headers: { Prefer: "return=minimal" } });
      toast("Offre refusée.");
    }
    await load(); tab = "offers"; render();
  } catch (er) { toast(er.message.length < 140 ? er.message : "L'action a échoué."); b.disabled = false; }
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

/* ---------- messages signalés ---------- */
// L'équipe ne voit une conversation que si l'une des deux personnes l'a signalée ; elle voit alors les deux adresses.
function renderConvs() {
  if (!convOk) { listEl.innerHTML = `<p class="rv-empty">La messagerie n'est pas encore installée : lance une fois <code>supabase/2026-12-18_messagerie.sql</code> dans Supabase (SQL Editor).</p>`; return; }
  const who = (c, k) => (k === "reader" ? `${c.reader_name || "Lecteur anonyme"} (${c.reader_email || "compte supprimé"})` : `${c.author_name || "Auteur anonyme"} (${c.author_email || "compte supprimé"})`);
  listEl.innerHTML = C.length ? C.map((c) => `<article class="card adm-card" data-cv="${esc(c.id)}">
    <header class="adm-card__h"><div><p class="adm-card__co">${c.review ? `${esc(c.review.company)} <span>· ${esc(c.review.role || c.review.type || "")}</span>` : "Avis retiré"}</p>
    <p class="adm-card__m">Signalée le ${frDate(c.reported_at)} par ${c.reported_by === "reader" ? "le lecteur" : "l'auteur de l'avis"}${c.blocked ? " · conversation bloquée" : ""}</p></div></header>
    ${c.reason ? `<p class="rv-text">« ${esc(c.reason)} »</p>` : ""}
    <dl class="adm-ro"><div><dt>Lecteur</dt><dd>${esc(who(c, "reader"))}</dd></div><div><dt>Auteur de l'avis</dt><dd>${esc(who(c, "author"))}</dd></div></dl>
    <ol class="msg-list adm-msgs">${(c.messages || []).map((m) => `<li class="msg${m.from === "author" ? " msg--me" : ""}"><p>${esc(m.body)}</p><time>${m.from === "author" ? "Auteur" : "Lecteur"} · ${frDate(m.created_at)}</time></li>`).join("")}</ol>
    <div class="adm-acts">${c.review ? `<a class="tlink" href="${reviewPath(c.review)}" target="_blank">Voir l'avis</a>` : ""}<button class="btn btn--ghost btn--s" type="button" data-cv-act="delete">Supprimer la conversation</button><button class="btn btn--ink btn--s" type="button" data-cv-act="done">Marquer comme traité</button></div>
  </article>`).join("") : `<p class="rv-empty">Aucune conversation signalée.</p>`;
}
listEl.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-cv-act]");
  if (!b) return;
  const del = b.dataset.cvAct === "delete";
  if (del && !confirm("Supprimer cette conversation et tous ses messages ? C'est définitif.")) return;
  b.disabled = true;
  try {
    await rpc("admin_conversation_close", { p_conv: b.closest("[data-cv]").dataset.cv, p_delete: del });
    toast(del ? "Conversation supprimée." : "Signalement traité.");
    await load(); tab = "convs"; render();
  } catch (er) { toast("L'action a échoué."); b.disabled = false; }
});

/* ---------- réglages ---------- */
function renderSettings() {
  listEl.innerHTML = `<div class="card adm-card">
    <h2 class="h3">Mise à jour du site</h2>
    <p>Les listes se mettent à jour toutes seules ; les pages d'avis et d'entreprise sont créées quand le site est reconstruit. Colle ici le lien « Deploy Hook » de Vercel (Settings &gt; Git &gt; Deploy Hooks) pour avoir un bouton « Mettre le site à jour ».</p>
    <form data-settings class="adm-set"><label class="field"><span>Deploy Hook Vercel</span><input name="deploy_hook" type="url" value="${esc(SETTINGS.deploy_hook || "")}" placeholder="https://api.vercel.com/v1/integrations/deploy/…"></label><button class="btn btn--ink btn--s" type="submit">Enregistrer</button></form>
  </div>
  <div class="card adm-card"><h2 class="h3">Ajouter un admin</h2><p>Dans Supabase (Table Editor), ajoute son adresse dans la table <code>admins</code>. Il se connecte ensuite ici avec le code reçu par e-mail.</p></div>`;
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
