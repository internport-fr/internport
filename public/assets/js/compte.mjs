// « Mon compte » : connexion par code, nouveautés selon les critères, alertes, avis (photos, prénom), profil.
// Toutes les écritures passent par les fonctions Supabase my_* (supabase/2026-12-14_comptes.sql).
import { SUPA, OFIELDS, esc, safeUrl, frDate, reviewPath, ticket, track } from "./shared.mjs";
import { toJpeg, experiences } from "./api.mjs";
import { signedIn, me, sendCode, verifyCode, fromLink, rpc, api, headers, logout, changeEmail, claimsList, dropClaim, matchOffer, matchReview, ALL, queuedReviewLike, clearQueuedReviewLike } from "./auth.mjs";
import { paintReviewLikes } from "./likes.mjs";
import { toast } from "./app.mjs";

const root = document.querySelector("[data-acc]");
const $ = (s, el = root) => el.querySelector(s);
const $$ = (s, el = root) => [...el.querySelectorAll(s)];
const msg = $("[data-msg]");
const login = $("[data-login]");
const app = $("[data-app]");
const emailForm = $("[data-email-form]");
const codeForm = $("[data-code-form]");
const q = new URLSearchParams(location.search);
const PUB = (p) => `${SUPA.url}/storage/v1/object/public/photos/${String(p).split("/").map(encodeURIComponent).join("/")}`;
const STATUS = { pending: ["En relecture", "pending"], published: ["Publié", "ok"], rejected: ["Non publié", "no"] };
const blobs = new Map();
const TABS = ["nouveautes", "messages", "alertes", "avis", "likes", "profil"];
let ACC = null, MAIL = "", KEEP = true;

function say(html, kind = "") {
  msg.className = `acc-msg card${kind ? ` acc-msg--${kind}` : ""}`;
  msg.innerHTML = html;
  msg.hidden = false;
  msg.focus({ preventScroll: true });
  msg.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
const fail = (form, m) => { const e = $("[data-err]", form); e.textContent = m; e.hidden = !m; };
async function busy(btn, label, fn) {
  const old = btn.textContent; btn.disabled = true; btn.textContent = label;
  try { return await fn(); } finally { btn.disabled = false; btn.textContent = old; }
}
const safeNext = () => { const n = q.get("next") || ""; return /^\/[a-z0-9/_-]*$/i.test(n) && !n.startsWith("//") ? n : ""; };

/* ---------- connexion ---------- */
emailForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  fail(emailForm, "");
  const mail = emailForm.email.value.trim();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) return fail(emailForm, "Vérifie ton adresse e-mail.");
  if (!emailForm.consent.checked) return fail(emailForm, "Coche la case d'accord pour créer ton espace.");
  await busy(emailForm.querySelector("[type=submit]"), "Envoi du code…", async () => {
    try {
      await sendCode(mail, safeNext() || "/compte");
      MAIL = mail; KEEP = emailForm.remember ? emailForm.remember.checked : true;
      $("[data-code-to]").innerHTML = `On a envoyé un code à <b>${esc(mail)}</b> (regarde aussi dans les spams). Tape-le ici : c'est le plus sûr pour rester connecté sur ce navigateur, car le bouton de l'e-mail peut s'ouvrir dans une autre application.`;
      emailForm.hidden = true; codeForm.hidden = false; codeForm.code.value = ""; codeForm.code.focus();
    } catch (er) { fail(emailForm, er.message); }
  });
});
codeForm.addEventListener("input", (e) => { if (e.target.name === "code" && e.target.value.replace(/\D/g, "").length === 6) codeForm.requestSubmit(); });
codeForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  fail(codeForm, "");
  await busy(codeForm.querySelector("[type=submit]"), "Connexion…", async () => {
    try { await verifyCode(MAIL, codeForm.code.value, KEEP); track("compte-connexion"); await afterLogin(); }
    catch (er) { fail(codeForm, er.message); }
  });
});
$("[data-resend]").addEventListener("click", async (e) => {
  const b = e.target; b.disabled = true;
  try { await sendCode(MAIL, safeNext() || "/compte"); fail(codeForm, ""); toast("Nouveau code envoyé."); } catch (er) { fail(codeForm, er.message); }
  setTimeout(() => (b.disabled = false), 30000);
});
$("[data-other]").addEventListener("click", () => { codeForm.hidden = true; emailForm.hidden = false; emailForm.email.focus(); });
$("[data-logout]").addEventListener("click", async () => { await logout(); location.href = "/compte"; });

async function afterLogin() {
  const pendingLike = queuedReviewLike();
  if (pendingLike) {
    await rpc("my_set_review_like", { p_id: pendingLike.id, p_liked: pendingLike.liked });
    clearQueuedReviewLike();
    const back = new URL(pendingLike.returnTo, location.origin);
    if (back.origin === location.origin && back.pathname !== "/compte") { location.href = back.pathname + back.search + back.hash; return; }
  }
  const n = safeNext();
  if (n && n !== "/compte") { location.href = n; return; }
  await open();
}

/* ---------- espace ---------- */
async function open() {
  login.hidden = true;
  try { ACC = await rpc("my_account"); }
  catch (er) {
    if (er.status === 401) { await logout(); return showLogin("Ta session a expiré : reconnecte-toi."); }
    return say(`<h2 class="h3">Ton espace n'a pas pu s'ouvrir</h2><p>${esc(er.message)}</p>`, "warn");
  }
  let claimed = 0;
  for (const c of claimsList()) { try { if (await rpc("my_review_claim", { p_claim: c })) claimed++; } catch {} dropClaim(c); }
  app.hidden = false;
  $("[data-acc-title]", document).textContent = ACC.first_name ? `Salut ${ACC.first_name}` : "Ton espace Stagavis";
  $("[data-acc-lead]", document).textContent = "Tes messages, tes nouveautés, tes alertes, tes avis aimés et ton profil.";
  head();
  fillPrefs();
  fillProfile();
  if (claimed) say(`<p class="lbl">C'est fait</p><h2 class="h3">${claimed > 1 ? `${claimed} avis rattachés` : "Ton avis est rattaché"} à ton espace</h2><p>Tu verras ici quand ${claimed > 1 ? "ils seront publiés" : "il sera publié"}, et tu peux déjà ajouter des photos.</p>`, "ok");
  else if (q.get("email") === "ok") say(`<h2 class="h3">Adresse e-mail mise à jour</h2><p>Tu te connectes maintenant avec <b>${esc(ACC.email)}</b>.</p>`, "ok");
  const first = (location.hash || "").slice(1);
  if (q.get("c")) openConv = q.get("c");
  tab(TABS.includes(first) ? first : openConv ? "messages" : claimed ? "avis" : "nouveautes");
  if (first !== "messages") unread();
}
function head() {
  const av = ACC.avatar ? `<img src="${PUB(ACC.avatar)}" alt="">` : esc((ACC.first_name || ACC.email || "?")[0].toUpperCase());
  $("[data-av]").innerHTML = av;
  $("[data-hi]").textContent = ACC.first_name || "Mon espace";
  $("[data-mail]").textContent = ACC.email || (me() && me().email) || "";
  // Met à jour le petit personnage de l'en-tête (me.mjs).
  dispatchEvent(new CustomEvent("stagavis:profile", { detail: { email: ACC.email || (me() && me().email) || "", first_name: ACC.first_name || "", avatar: ACC.avatar || "" } }));
}
function showLogin(m = "") {
  app.hidden = true; login.hidden = false; codeForm.hidden = true; emailForm.hidden = false;
  if (q.get("suivre")) $("[data-acc-lead]", document).textContent = "Crée ton espace en 30 secondes pour suivre l'avis que tu viens d'envoyer : tu sauras quand il est publié et tu pourras y ajouter des photos.";
  if (q.get("next") === "/alertes") $("[data-acc-lead]", document).textContent = "Connecte-toi pour retrouver et modifier tes alertes.";
  if (queuedReviewLike()) $("[data-acc-lead]", document).textContent = "Connecte-toi pour ajouter ce témoignage à tes avis utiles et le retrouver dans ton espace.";
  if (m) fail(emailForm, m);
}

/* ---------- onglets ---------- */
const loaded = new Set();
function tab(k) {
  $$("[data-tab]").forEach((b) => { const on = b.dataset.tab === k; b.setAttribute("aria-selected", on); b.setAttribute("aria-pressed", on); });
  $$("[data-pane]").forEach((p) => { p.hidden = p.dataset.pane !== k; });
  history.replaceState(null, "", `${location.pathname}${location.search}#${k}`);
  if (k === "nouveautes") news();
  if (k === "avis" && !loaded.has("avis")) reviews();
  if (k === "likes" && !loaded.has("likes")) likedReviews();
  if (k === "messages") conversations(); else stopPoll();
}
$("[data-tabs]").addEventListener("click", (e) => { const b = e.target.closest("[data-tab]"); if (b) tab(b.dataset.tab); });
// Liens du menu de l'en-tête (/compte#alertes…) quand on est déjà sur cette page.
addEventListener("hashchange", () => { const k = location.hash.slice(1); if (!app.hidden && TABS.includes(k)) { tab(k); scrollTo({ top: 0, behavior: "smooth" }); } });
root.addEventListener("click", (e) => { const g = e.target.closest("[data-go]"); if (g) { msg.hidden = true; tab(g.dataset.go); } });

/* ---------- nouveautés ---------- */
async function anon(path) {
  const r = await fetch(`${SUPA.url}/rest/v1/${path}`, { headers: { apikey: SUPA.key, Authorization: `Bearer ${SUPA.key}` } });
  if (!r.ok) throw new Error(`${r.status}`);
  return r.json();
}
async function news() {
  const pane = $('[data-pane="nouveautes"]');
  const a = ACC.alerts;
  const since = new Date(Date.now() - 45 * 864e5).toISOString();
  let O = [], R = [];
  try {
    [O, R] = await Promise.all([
      anon(`offers?select=${OFIELDS},created_at&created_at=gte.${since}&order=created_at.desc&limit=200`).catch(() => anon(`offers?select=${OFIELDS}&order=posted_at.desc.nullslast&limit=60`)),
      anon(`experiences?select=id,created_at,company,role,type,city,country,duration,pay,details&details-%3E%3Epupil=is.null&created_at=gte.${since}&order=created_at.desc&limit=60`),
    ]);
  } catch { pane.innerHTML = `<p class="acc-empty">Impossible de charger les nouveautés pour l'instant.</p>`; return; }
  const seen = Date.parse(ACC.last_seen_at || 0) || 0;
  const isNew = (x) => Date.parse(x.created_at || x.posted_at || 0) > seen;
  const mo = a ? O.filter((o) => matchOffer(o, a)) : O.slice(0, 12);
  const mr = a ? R.filter((x) => matchReview(x, a)) : R.slice(0, 6);
  const n = [...mo, ...mr].filter(isNew).length;
  const badge = $("[data-badge]"); badge.textContent = n; badge.hidden = !n;
  const offer = (o) => `<a class="acc-item" href="${esc(safeUrl(o.url) || "/offres")}" target="_blank" rel="noopener"><span class="acc-item__t">${isNew(o) ? '<span class="chip chip--new">Nouveau</span>' : ""}<b>${esc(o.title)}</b></span><span class="acc-item__m">${esc([o.company, o.city, o.country].filter(Boolean).join(" · "))}${o.domain ? ` · ${esc(o.domain)}` : ""}</span></a>`;
  const review = (x) => { return `<a class="acc-item" href="${reviewPath(x)}"><span class="acc-item__t">${isNew(x) ? '<span class="chip chip--new">Nouveau</span>' : ""}<b>${esc(x.company)}</b></span><span class="acc-item__m">${esc([x.role, x.city, x.country].filter(Boolean).join(" · "))}</span></a>`; };
  const crit = a ? [a.countries && a.countries.length && !a.countries.includes(ALL) ? a.countries.join(", ") : "Tous les pays", a.zones && a.zones.length ? a.zones.join(", ") : "", a.domains && a.domains.length ? a.domains.join(", ") : ""].filter(Boolean).join(" · ") : "";
  pane.innerHTML = `${a ? `<p class="acc-crit"><span class="lbl">Tes critères</span> ${esc(crit)} <button class="linkbtn" type="button" data-go="alertes">Modifier</button></p>` : `<div class="card acc-card acc-card--hint"><p><b>Ton espace est prêt.</b> Choisis tes pays, régions et domaines pour ne voir ici que ce qui te concerne. En attendant, voici les dernières nouveautés.</p><button class="btn btn--ink btn--s" type="button" data-go="alertes">Choisir mes critères</button></div>`}
  ${a && a.want_offers === false ? "" : `<h2 class="h3 acc-h">Offres de stage <small>${mo.length ? `${mo.length} sur les 45 derniers jours` : ""}</small></h2>${mo.length ? `<div class="acc-list">${mo.slice(0, 30).map(offer).join("")}</div><p><a class="tlink" href="/offres">Toutes les offres</a></p>` : `<p class="acc-empty">Aucune offre ne correspond à tes critères ces 45 derniers jours. <button class="linkbtn" type="button" data-go="alertes">Élargir mes critères</button></p>`}`}
  ${a && a.want_reviews === false ? "" : `<h2 class="h3 acc-h">Témoignages <small>${mr.length ? `${mr.length} sur les 45 derniers jours` : ""}</small></h2>${mr.length ? `<div class="acc-list">${mr.slice(0, 20).map(review).join("")}</div>` : `<p class="acc-empty">Pas de nouveau témoignage dans tes pays ces 45 derniers jours.</p>`}`}`;
  if (n) {
    rpc("my_seen").then((t) => { ACC.last_seen_at = t; try { sessionStorage.removeItem("stagavis:notif"); } catch {} document.querySelectorAll("[data-acc-badge]").forEach((b) => { b.hidden = true; }); }).catch(() => {});
  }
}

/* ---------- messages ---------- */
// Conversations avec les auteurs d'avis (ou les lecteurs qui t'écrivent). Fonctions my_* de supabase/2026-12-18_messagerie.sql.
// Personne ne voit l'adresse de l'autre : seulement le prénom choisi, ou « anonyme ».
const mPane = $('[data-pane="messages"]');
const nb = (s) => s.replace(/ ([:;?!])(?=[\s<"]|$)/g, "\u00a0$1").replace(/« /g, "«\u00a0").replace(/ »/g, "\u00a0»");
let CONVS = [], openConv = null, pollT = null;
const nameOf = (c) => c.other_name || (c.role === "reader" ? "Auteur anonyme" : "Étudiant anonyme");
const aboutOf = (c) => (c.review ? `${c.review.role || c.review.type || "Stage"} chez ${c.review.company}` : "Avis retiré du site");
const when = (t) => {
  const d = new Date(t), now = new Date();
  const same = d.toDateString() === now.toDateString();
  return same ? d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) : d.toLocaleDateString("fr-FR", { day: "numeric", month: "short", ...(d.getFullYear() !== now.getFullYear() ? { year: "numeric" } : {}) });
};
const whenFull = (t) => new Date(t).toLocaleString("fr-FR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
function setUnread(n) {
  const b = $("[data-mbadge]"); b.textContent = n > 9 ? "9+" : String(n); b.hidden = !n;
  try { sessionStorage.removeItem("stagavis:notif"); } catch {}
  dispatchEvent(new CustomEvent("stagavis:unread", { detail: n }));
}
async function unread() { try { setUnread(Number(await rpc("my_unread_messages")) || 0); } catch {} }
function stopPoll() { clearInterval(pollT); pollT = null; }

async function conversations() {
  try { CONVS = await rpc("my_conversations"); loaded.add("messages"); }
  // 404 : messagerie pas encore installée dans la base (supabase/2026-12-18_messagerie.sql) → liste vide.
  catch (er) { if (er.status === 404) { CONVS = []; list(); return; } mPane.innerHTML = nb(`<p class="acc-empty">Tes messages n'ont pas pu être chargés. Réessaie dans un instant.</p>`); return; }
  setUnread(CONVS.reduce((a, c) => a + (c.blocked_by_me ? 0 : Number(c.unread) || 0), 0));
  if (openConv && CONVS.some((c) => c.id === openConv)) return thread(openConv);
  openConv = null;
  list();
}
function list() {
  stopPoll();
  if (!CONVS.length) {
    mPane.innerHTML = nb(`<div class="card acc-card acc-card--hint"><h2 class="h3">Aucun message pour l'instant</h2>
      <p>Sur les avis dont l'auteur accepte les messages, un bouton « Écrire à… » te permet de lui poser tes questions sans montrer ton adresse. Tu choisis de signer avec ton prénom ou en anonyme.</p>
      <p>Tu as publié un avis ? Coche « Accepter les messages des lecteurs » dans <button class="linkbtn" type="button" data-go="avis">Mes avis</button> pour que d'autres étudiants puissent t'écrire.</p>
      <a class="btn btn--ink btn--s" href="/experiences">Explorer les avis</a></div>`);
    return;
  }
  mPane.innerHTML = nb(`<p class="acc-small">Personne ne voit ton adresse e-mail : seulement ton prénom si tu l'as choisi, sinon « anonyme ». Tu es prévenu par e-mail à chaque nouveau message.</p>
  <div class="msg-items">${CONVS.map((c) => {
    const n = c.blocked_by_me ? 0 : Number(c.unread) || 0;
    const last = c.last ? `${c.last.mine ? "Toi : " : ""}${c.last.body}` : "";
    return `<button class="msg-item${n ? " is-unread" : ""}" type="button" data-conv="${esc(c.id)}">
      <span class="msg-item__av" aria-hidden="true">${esc(nameOf(c)[0].toUpperCase())}</span>
      <span class="msg-item__main">
        <span class="msg-item__top"><b>${esc(nameOf(c))}</b><time datetime="${esc(c.last_message_at)}">${esc(when(c.last_message_at))}</time></span>
        <span class="msg-item__about">${c.role === "author" ? "Sur ton avis" : "Avis"} · ${esc(aboutOf(c))}</span>
        <span class="msg-item__last">${c.blocked ? "Conversation fermée" : esc(last)}</span>
      </span>
      ${n ? `<b class="acc-badge" aria-label="${n} non lu${n > 1 ? "s" : ""}">${n > 9 ? "9+" : n}</b>` : ""}
    </button>`;
  }).join("")}</div>`);
}
async function thread(id, keepScroll = false) {
  const c = CONVS.find((x) => x.id === id);
  if (!c) return list();
  openConv = id;
  let M;
  try { M = await rpc("my_messages", { p_conv: id }); }
  catch (er) { mPane.innerHTML = nb(`<p class="acc-empty">Cette conversation n'a pas pu être chargée. <button class="linkbtn" type="button" data-msg-back>Retour</button></p>`); return; }
  if (c.unread) { c.unread = 0; setUnread(CONVS.reduce((a, x) => a + (x.blocked_by_me ? 0 : Number(x.unread) || 0), 0)); }
  const listEl = mPane.querySelector(".msg-list");
  const typed = mPane.querySelector("[data-msg-reply] textarea")?.value || "";
  if (keepScroll && listEl && listEl.dataset.conv === id && listEl.children.length === M.length) return;
  const sig = c.my_name || "anonyme";
  const href = c.review && c.review.published ? reviewPath(c.review) : "";
  mPane.innerHTML = nb(`<div class="msg-thread">
    <header class="msg-thread__h">
      <button class="linkbtn msg-back" type="button" data-msg-back>← Toutes les conversations</button>
      <p class="msg-thread__n">${esc(nameOf(c))}</p>
      <p class="acc-small">${c.role === "author" ? "Sur ton avis" : "À propos de l'avis"} ${href ? `<a href="${href}">${esc(aboutOf(c))}</a>` : esc(aboutOf(c))}</p>
    </header>
    <ol class="msg-list" data-conv="${esc(id)}">${M.map((m) => `<li class="msg${m.mine ? " msg--me" : ""}"><p>${esc(m.body)}</p><time datetime="${esc(m.created_at)}">${m.mine ? "Toi" : esc(nameOf(c))} · ${esc(whenFull(m.created_at))}</time></li>`).join("")}</ol>
    ${c.blocked
      ? `<p class="msg-closed">${c.blocked_by_me ? `Tu as bloqué cette conversation : personne ne peut plus y écrire. <button class="linkbtn" type="button" data-msg-unblock>Débloquer</button>` : "Cette conversation est fermée : tu ne peux plus y écrire."}</p>`
      : `<form class="msg-reply" data-msg-reply novalidate>
          <label class="field"><span class="sr">Ta réponse</span><textarea name="body" rows="3" maxlength="2000" placeholder="Ta réponse…"></textarea></label>
          <p class="err" data-err role="alert" hidden></p>
          <div class="msg-reply__row"><small class="acc-small">Tu signes : <b>${esc(sig)}</b></small><button class="btn btn--signal btn--s" type="submit">Envoyer</button></div>
        </form>`}
    <div class="msg-tools">
      ${c.blocked ? "" : `<button class="linkbtn" type="button" data-msg-block>Bloquer</button>`}
      ${c.reported ? `<span class="acc-small">Signalée à l'équipe</span>` : `<button class="linkbtn" type="button" data-msg-report>Signaler à l'équipe</button>`}
    </div>
    <form class="card msg-report" data-msg-report-form hidden novalidate>
      <h2 class="h3">Signaler cette conversation</h2>
      <p class="acc-small">L'équipe Stagavis pourra lire cette conversation et voir quels comptes l'ont écrite. Elle ne la lit jamais sans signalement.</p>
      <label class="field"><span>Ce qui pose problème <small>(facultatif)</small></span><textarea name="reason" rows="3" maxlength="500" placeholder="ex. Messages insistants, propos déplacés, une entreprise qui cherche à savoir qui je suis…"></textarea></label>
      <label class="acc-check acc-check--inline"><input type="checkbox" name="block" checked><span>Bloquer aussi la conversation</span></label>
      <div class="sheet__acts"><button class="btn btn--ghost btn--s" type="button" data-msg-report-cancel>Annuler</button><button class="btn btn--ink btn--s" type="submit">Envoyer le signalement</button></div>
    </form>
  </div>`);
  const ta = mPane.querySelector("[data-msg-reply] textarea");
  if (ta && typed) ta.value = typed;
  const L = mPane.querySelector(".msg-list");
  L.scrollTop = L.scrollHeight;
  if (!pollT) pollT = setInterval(() => { if (!document.hidden && openConv && !mPane.hidden) refreshThread(); }, 20000);
}
async function refreshThread() {
  try { CONVS = await rpc("my_conversations"); } catch { return; }
  if (openConv) thread(openConv, true);
}
mPane.addEventListener("click", async (e) => {
  const item = e.target.closest("[data-conv]");
  if (item && item.classList.contains("msg-item")) {
    history.replaceState(null, "", `/compte?c=${encodeURIComponent(item.dataset.conv)}#messages`);
    thread(item.dataset.conv); scrollTo({ top: 0, behavior: "smooth" }); return;
  }
  if (e.target.closest("[data-msg-back]")) {
    openConv = null; history.replaceState(null, "", "/compte#messages");
    loaded.delete("messages"); conversations(); return;
  }
  const c = CONVS.find((x) => x.id === openConv);
  if (!c) return;
  if (e.target.closest("[data-msg-block]")) {
    if (!confirm(`Bloquer cette conversation ? ${nameOf(c)} ne pourra plus t'écrire, ni ouvrir une nouvelle conversation avec toi.`)) return;
    try { await rpc("my_conversation_block", { p_conv: c.id, p_block: true }); c.blocked = true; c.blocked_by_me = true; toast("Conversation bloquée."); thread(c.id); } catch (er) { toast(er.message); }
    return;
  }
  if (e.target.closest("[data-msg-unblock]")) {
    try { await rpc("my_conversation_block", { p_conv: c.id, p_block: false }); c.blocked = false; c.blocked_by_me = false; toast("Conversation débloquée."); thread(c.id); } catch (er) { toast(er.message); }
    return;
  }
  if (e.target.closest("[data-msg-report]")) { const f = mPane.querySelector("[data-msg-report-form]"); f.hidden = false; f.reason.focus(); return; }
  if (e.target.closest("[data-msg-report-cancel]")) { mPane.querySelector("[data-msg-report-form]").hidden = true; }
});
mPane.addEventListener("submit", async (e) => {
  e.preventDefault();
  const c = CONVS.find((x) => x.id === openConv);
  if (!c) return;
  const f = e.target;
  if (f.matches("[data-msg-reply]")) {
    const body = f.body.value.trim();
    fail(f, "");
    if (body.length < 2) { f.body.focus(); return; }
    await busy(f.querySelector("[type=submit]"), "Envoi…", async () => {
      try {
        const m = await rpc("my_message_send", { p_conv: c.id, p_body: body });
        f.body.value = "";
        c.last = { body: body.slice(0, 140), mine: true }; c.last_message_at = m.created_at;
        const L = mPane.querySelector(".msg-list");
        L.insertAdjacentHTML("beforeend", `<li class="msg msg--me"><p>${esc(m.body)}</p><time datetime="${esc(m.created_at)}">Toi · ${esc(whenFull(m.created_at))}</time></li>`);
        L.scrollTop = L.scrollHeight;
      } catch (er) { fail(f, er.message); }
    });
    return;
  }
  if (f.matches("[data-msg-report-form]")) {
    await busy(f.querySelector("[type=submit]"), "Envoi…", async () => {
      try {
        await rpc("my_conversation_report", { p_conv: c.id, p_reason: f.reason.value });
        c.reported = true;
        if (f.block.checked && !c.blocked) { await rpc("my_conversation_block", { p_conv: c.id, p_block: true }); c.blocked = true; c.blocked_by_me = true; }
        toast("Merci : l'équipe va regarder cette conversation.", 4000);
        thread(c.id);
      } catch (er) { toast(er.message); }
    });
  }
});
mPane.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && e.target.matches("[data-msg-reply] textarea")) e.target.form.requestSubmit();
});
document.addEventListener("visibilitychange", () => { if (!document.hidden && !mPane.hidden && openConv) refreshThread(); });

/* ---------- alertes ---------- */
const prefs = $("[data-prefs]");
function fillPrefs() {
  const a = ACC.alerts || {};
  const set = (name, list) => $$(`input[name="${name}"]`, prefs).forEach((i) => { i.checked = (list || []).includes(i.value); });
  set("country", (a.countries || []).filter((c) => c !== ALL));
  set("zone", a.zones); set("domain", a.domains);
  prefs.want_offers.checked = a.want_offers !== false;
  prefs.want_reviews.checked = a.want_reviews !== false;
  ccount();
}
function ccount() { const n = $$('input[name="country"]:checked', prefs).length; $("[data-ccount]", prefs).textContent = n ? `${n} choisi${n > 1 ? "s" : ""}` : "tous les pays"; }
prefs.addEventListener("change", ccount);
prefs.addEventListener("submit", async (e) => {
  e.preventDefault();
  fail(prefs, "");
  const vals = (name) => $$(`input[name="${name}"]:checked`, prefs).map((i) => i.value);
  const v = { p_countries: vals("country"), p_zones: vals("zone"), p_domains: vals("domain"), p_offers: prefs.want_offers.checked, p_reviews: prefs.want_reviews.checked };
  if (!v.p_offers && !v.p_reviews) return fail(prefs, "Choisis au moins les offres ou les témoignages.");
  await busy(prefs.querySelector("[type=submit]"), "Enregistrement…", async () => {
    try {
      await rpc("my_alerts_save", v);
      ACC.alerts = { countries: v.p_countries, zones: v.p_zones, domains: v.p_domains, want_offers: v.p_offers, want_reviews: v.p_reviews };
      try { sessionStorage.removeItem("stagavis:notif"); } catch {}
      track("alerte-inscription", { pays: v.p_countries.length || "tous" });
      msg.hidden = true;
      toast("Alertes enregistrées.");
      tab("nouveautes");
    } catch (er) { fail(prefs, er.message); }
  });
});

/* ---------- mes avis ---------- */
async function pendingSrc(p) {
  if (!blobs.has(p)) {
    try { const r = await api(`/storage/v1/object/authenticated/photos-pending/${p}`, { raw: true }); blobs.set(p, URL.createObjectURL(await r.blob())); }
    catch { blobs.set(p, ""); }
  }
  return blobs.get(p);
}
async function reviews() {
  const pane = $('[data-pane="avis"]');
  let L = [];
  try { L = await rpc("my_reviews"); loaded.add("avis"); }
  catch { pane.innerHTML = `<p class="acc-empty">Impossible de charger tes avis pour l'instant.</p>`; return; }
  if (!L.length) {
    pane.innerHTML = `<div class="card acc-card acc-card--hint"><h2 class="h3">Aucun avis rattaché pour l'instant</h2><p>Les avis que tu envoies en étant connecté apparaissent ici, avec leur statut et leurs photos.</p><a class="btn btn--signal" href="/partager">Raconter mon stage</a></div>`;
    return;
  }
  pane.innerHTML = L.map((x) => {
    const [st, cls] = STATUS[x.status] || STATUS.pending;
    const alts = x.photo_alts || {};
    const ph = (p, pend) => `<figure class="acc-ph${pend ? " acc-ph--pend" : ""}"><img ${pend ? `data-pend="${esc(p)}"` : `src="${PUB(p)}"`} alt="${esc(alts[p] || "")}" loading="lazy">${pend ? '<span class="acc-ph__tag">En relecture</span>' : ""}<input class="acc-ph__alt" data-alt="${esc(p)}" value="${esc(alts[p] || "")}" maxlength="160" placeholder="Que montre la photo ?" aria-label="Description de la photo"></figure>`;
    const photos = [...(x.photos || []).map((p) => ph(p, false)), ...(x.pending_photos || []).map((p) => ph(p, true))];
    const room = 12 - (x.photos || []).length - (x.pending_photos || []).length;
    return `<article class="card acc-rv" data-rv="${esc(x.id)}">
      <header class="acc-rv__h"><div><p class="acc-rv__co">${esc(x.company)}</p><p class="acc-small">${esc([x.role, x.type, [x.city, x.country].filter(Boolean).join(", ")].filter(Boolean).join(" · "))}${x.created_at ? ` · envoyé le ${frDate(x.created_at)}` : ""}</p></div><span class="acc-st acc-st--${cls}">${st}</span></header>
      ${x.status === "published" ? `<p><a class="tlink" href="${reviewPath(x)}">Voir mon avis en ligne</a></p>` : x.status === "pending" ? `<p class="acc-small">L'équipe relit chaque avis avant publication, en général sous quelques jours.</p>` : `<p class="acc-small">Cet avis n'a pas été publié. Une question ? <a href="/contact">Écris-nous</a>.</p>`}
      <label class="acc-check acc-check--inline"><input type="checkbox" data-showname ${x.show_name ? "checked" : ""}><span>Afficher mon prénom${ACC.avatar ? " et ma photo" : ""} sur cet avis</span></label>
      <label class="acc-check acc-check--inline"><input type="checkbox" data-msgok ${x.messages_ok ? "checked" : ""}><span>Accepter les messages des lecteurs <small class="acc-hint">Ils t'écrivent depuis l'avis sans voir ton adresse, et tu es prévenu par e-mail.</small></span></label>
      <div class="acc-phs">${photos.join("")}${room > 0 ? `<label class="acc-ph acc-ph--add"><input type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" multiple data-add hidden><span aria-hidden="true">+</span><span>Ajouter des photos</span></label>` : ""}</div>
      <p class="acc-small">${photos.length ? "Une courte description de chaque photo aide les lecteurs et Google. " : ""}Les nouvelles photos sont relues par l'équipe avant publication.</p>
    </article>`;
  }).join("");
  for (const img of $$("img[data-pend]", pane)) { const s = await pendingSrc(img.dataset.pend); if (s) img.src = s; else img.closest(".acc-ph").classList.add("is-missing"); }
}

/* ---------- avis aimés ---------- */
const emptyLikes = () => `<div class="card acc-card acc-card--hint"><h2 class="h3">Aucun avis aimé pour l'instant</h2><p>Quand un récit t'aide, ajoute un cœur pour le garder ici. Le cœur dit que le témoignage est utile ; il ne note pas l'entreprise.</p><a class="btn btn--ink btn--s" href="/experiences">Explorer les avis</a></div>`;
async function likedReviews() {
  const pane = $('[data-pane="likes"]');
  try {
    const [ids, result] = await Promise.all([rpc("my_liked_review_ids"), experiences()]);
    const byId = new Map(result.data.map((x) => [String(x.id), x]));
    const L = ids.map((id) => byId.get(String(id))).filter(Boolean);
    loaded.add("likes");
    if (!L.length) { pane.innerHTML = emptyLikes(); return; }
    pane.innerHTML = `<p class="acc-small">${L.length} avis aimé${L.length > 1 ? "s" : ""}. Les cœurs signalent l'utilité des récits, pas une note attribuée aux entreprises.</p><div class="tickets tickets--account" data-liked-list>${L.map((x) => ticket(x)).join("")}</div>`;
    paintReviewLikes(pane);
  } catch (er) {
    pane.innerHTML = `<p class="acc-empty">Tes avis aimés n'ont pas pu être chargés. Réessaie dans un instant. <span class="sr">${esc(er.message)}</span></p>`;
  }
}
document.addEventListener("stagavis:review-like", (e) => {
  if (e.detail.liked) return;
  const pane = $('[data-pane="likes"]');
  [...pane.querySelectorAll(".ticket")].filter((card) => card.dataset.id === String(e.detail.id)).forEach((card) => card.remove());
  if (!pane.querySelector(".ticket") && loaded.has("likes")) pane.innerHTML = emptyLikes();
});

const avisPane = $('[data-pane="avis"]');
avisPane.addEventListener("change", async (e) => {
  const card = e.target.closest("[data-rv]");
  if (!card) return;
  const id = card.dataset.rv;
  if (e.target.matches("[data-alt]")) {
    try { await rpc("my_photo_alt", { p_id: id, p_path: e.target.dataset.alt, p_alt: e.target.value }); toast("Description enregistrée."); } catch (er) { toast(er.message); }
    return;
  }
  if (e.target.matches("[data-showname]")) {
    try { await rpc("my_review_set_name", { p_id: id, p_show: e.target.checked }); toast(e.target.checked ? "Ton prénom s'affichera sur cet avis." : "Cet avis s'affichera en anonyme."); }
    catch (er) { e.target.checked = !e.target.checked; toast(er.message); if (/prénom/.test(er.message)) tab("profil"); }
    return;
  }
  if (e.target.matches("[data-msgok]")) {
    try { await rpc("my_review_set_messages", { p_id: id, p_ok: e.target.checked }); toast(e.target.checked ? "Les lecteurs peuvent t'écrire depuis cet avis (visible après la prochaine mise à jour du site)." : "Plus personne ne peut ouvrir de conversation depuis cet avis.", 4500); }
    catch (er) { e.target.checked = !e.target.checked; toast(er.message); }
    return;
  }
  if (e.target.matches("[data-add]")) {
    const files = [...e.target.files].filter((f) => /^image\//.test(f.type) || /\.(heic|heif)$/i.test(f.name)).slice(0, 6);
    if (!files.length) return;
    const label = e.target.closest("label");
    label.classList.add("is-busy");
    const folder = (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`).toLowerCase();
    const H = await headers();
    const done = [];
    for (let i = 0; i < files.length; i++) {
      try {
        const blob = await toJpeg(files[i], 1600);
        const path = `pending/${folder}/${i + 1}.jpg`;
        const r = await fetch(`${SUPA.url}/storage/v1/object/photos-pending/${path}`, { method: "POST", headers: { ...H, "Content-Type": "image/jpeg", "x-upsert": "false" }, body: blob });
        if (r.ok) done.push({ path, alt: "" });
      } catch {}
    }
    try {
      if (!done.length) throw new Error("Les photos n'ont pas pu être envoyées. Réessaie.");
      await rpc("my_review_add_photos", { p_id: id, p_photos: done });
      toast(done.length > 1 ? `${done.length} photos envoyées : elles seront visibles après relecture.` : "Photo envoyée : elle sera visible après relecture.", 4000);
      loaded.delete("avis"); await reviews();
    } catch (er) { toast(er.message); label.classList.remove("is-busy"); }
  }
});

/* ---------- profil ---------- */
const profile = $("[data-profile]");
async function fillProfile() {
  profile.first_name.value = ACC.first_name || "";
  profile.linkedin.value = ACC.linkedin || "";
  const big = $("[data-av-big]");
  const note = $("[data-av-note]");
  $("[data-avatar-rm]").hidden = !ACC.avatar && !ACC.avatar_pending;
  if (ACC.avatar_pending) {
    const s = await pendingSrc(ACC.avatar_pending);
    big.innerHTML = s ? `<img src="${s}" alt="">` : "";
    note.textContent = "Nouvelle photo en attente de validation par l'équipe.";
  } else if (ACC.avatar) { big.innerHTML = `<img src="${PUB(ACC.avatar)}" alt="">`; note.textContent = ""; }
  else { big.textContent = (ACC.first_name || ACC.email || "?")[0].toUpperCase(); note.textContent = ""; }
}
profile.addEventListener("submit", async (e) => {
  e.preventDefault();
  fail(profile, "");
  await busy(profile.querySelector("[type=submit]"), "Enregistrement…", async () => {
    try {
      await rpc("my_profile_save", { p_first_name: profile.first_name.value, p_linkedin: profile.linkedin.value });
      ACC = await rpc("my_account"); head(); fillProfile();
      $("[data-acc-title]", document).textContent = ACC.first_name ? `Salut ${ACC.first_name}` : "Ton espace Stagavis";
      loaded.delete("avis");
      toast("Profil enregistré.");
    } catch (er) { fail(profile, er.message); }
  });
});
$("[data-avatar]").addEventListener("change", async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  const note = $("[data-av-note]");
  note.textContent = "Envoi…";
  try {
    const blob = await toJpeg(f, 480, true);
    const path = `profiles/${me().id}/avatar-${Date.now()}.jpg`;
    const H = await headers();
    const r = await fetch(`${SUPA.url}/storage/v1/object/photos-pending/${path}`, { method: "POST", headers: { ...H, "Content-Type": "image/jpeg", "x-upsert": "false" }, body: blob });
    if (!r.ok) throw new Error("La photo n'a pas pu être envoyée. Réessaie.");
    await rpc("my_avatar_set", { p_path: path });
    blobs.set(path, URL.createObjectURL(blob));
    ACC.avatar_pending = path;
    fillProfile();
    toast("Photo envoyée : elle s'affichera après validation.", 4000);
  } catch (er) { note.textContent = er.message; }
  e.target.value = "";
});
$("[data-avatar-rm]").addEventListener("click", async () => {
  try { await rpc("my_avatar_remove"); ACC.avatar = null; ACC.avatar_pending = null; head(); fillProfile(); toast("Photo retirée."); } catch (er) { toast(er.message); }
});
const emailChange = $("[data-email-change]");
emailChange.addEventListener("submit", async (e) => {
  e.preventDefault();
  fail(emailChange, "");
  const v = emailChange.email.value.trim();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) return fail(emailChange, "Vérifie la nouvelle adresse.");
  await busy(emailChange.querySelector("[type=submit]"), "Envoi…", async () => {
    try { await changeEmail(v); emailChange.reset(); say(`<h2 class="h3">Confirme ta nouvelle adresse</h2><p>On a envoyé un lien à <b>${esc(v)}</b>. Clique dessus pour terminer le changement (regarde aussi dans les spams).</p>`, "ok"); }
    catch (er) { fail(emailChange, /already|registered|exists/i.test(er.message) ? "Cette adresse a déjà un compte." : er.message); }
  });
});
$("[data-delete]").addEventListener("click", async (e) => {
  if (!confirm("Supprimer ton compte ? Ton adresse, ton profil, tes alertes, tes avis aimés et tes conversations seront effacés tout de suite. Tes avis restent en ligne, en anonyme.")) return;
  e.target.disabled = true;
  try { await rpc("my_account_delete"); await logout(); app.hidden = true; say(`<p class="lbl">Compte supprimé</p><h2 class="h3">C'est fait</h2><p>Ton adresse et ton profil ont été effacés. Tu peux recréer un espace quand tu veux.</p>`, "ok"); }
  catch (er) { e.target.disabled = false; toast(`Suppression impossible : ${er.message}`); }
});

/* ---------- démarrage ---------- */
try { if (fromLink()) await afterLogin(); else if (signedIn()) await open(); else showLogin(); }
catch (er) { showLogin(er.message); }
