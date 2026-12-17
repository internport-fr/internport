// Comptes Stagavis : connexion sans mot de passe (code à 6 chiffres ou lien reçu par e-mail, Supabase Auth),
// session gardée dans ce navigateur, appels à l'API au nom de l'étudiant connecté.
// Utilisé par /compte, le questionnaire, l'espace admin et la pastille de notifications de l'en-tête.
import { SUPA } from "./shared.mjs";

const KEY = "stagavis:session";
const CLAIMS = "stagavis:claims";
const BASE = { apikey: SUPA.key, "Content-Type": "application/json" };
export const ALL = "*";

let sess = read();
let refreshing = null;

// « Rester connecté » (par défaut) : session gardée dans ce navigateur (localStorage), renouvelée toute seule.
// Case décochée : session gardée seulement dans cet onglet (sessionStorage), effacée à sa fermeture.
function read() { try { return JSON.parse(localStorage.getItem(KEY) || sessionStorage.getItem(KEY) || "null"); } catch { return null; } }
function save(s) {
  sess = s;
  try {
    localStorage.removeItem(KEY); sessionStorage.removeItem(KEY);
    if (s) (s.keep === false ? sessionStorage : localStorage).setItem(KEY, JSON.stringify(s));
  } catch {}
  try { sessionStorage.removeItem("stagavis:notif"); } catch {}
  dispatchEvent(new CustomEvent("stagavis:session", { detail: s ? { email: s.email } : null }));
}
// Connexion ou déconnexion dans un autre onglet : on suit.
addEventListener("storage", (e) => {
  if (e.key !== KEY) return;
  sess = read();
  dispatchEvent(new CustomEvent("stagavis:session", { detail: sess ? { email: sess.email } : null }));
});
function claims(jwt) { try { return JSON.parse(decodeURIComponent(escape(atob(jwt.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))))); } catch { return {}; } }
function fromTokens(j, keep = true) {
  const c = claims(j.access_token);
  return { access: j.access_token, refresh: j.refresh_token, exp: Date.now() + ((+j.expires_in || 3600) - 60) * 1000, email: (j.user && j.user.email) || c.email || "", id: (j.user && j.user.id) || c.sub || "", keep: keep !== false };
}

export const signedIn = () => !!sess;
export const me = () => (sess ? { email: sess.email, id: sess.id } : null);

// Messages d'erreur de Supabase Auth, en clair.
function authError(j, status) {
  const m = `${j.error_code || ""} ${j.msg || j.message || j.error_description || j.error || ""}`;
  if (status === 429 || /rate|security purposes|seconds/i.test(m)) {
    const s = (m.match(/(\d+)\s*seconds?/) || [])[1];
    return new Error(s ? `Patiente ${s} secondes avant de redemander un code.` : "Trop de demandes : patiente une minute et réessaie.");
  }
  if (/expired|invalid|otp/i.test(m)) return new Error("Code incorrect ou expiré. Vérifie le dernier e-mail reçu, ou redemande un code.");
  if (/email.*(invalid|format)|validate email/i.test(m)) return new Error("Cette adresse e-mail n'a pas l'air valide.");
  if (/signups? not allowed|disabled/i.test(m)) return new Error("La création de compte est momentanément fermée.");
  if (/smtp|sending|send/i.test(m)) return new Error("L'e-mail n'a pas pu partir. Réessaie dans quelques minutes.");
  return new Error("La connexion a échoué. Réessaie dans un instant.");
}

// 1. Recevoir un code (et un lien) par e-mail. Crée le compte s'il n'existe pas.
export async function sendCode(email, next = "/compte") {
  const back = `${location.origin}/compte${next && next !== "/compte" ? `?next=${encodeURIComponent(next)}` : ""}`;
  const r = await fetch(`${SUPA.url}/auth/v1/otp?redirect_to=${encodeURIComponent(back)}`, { method: "POST", headers: BASE, body: JSON.stringify({ email: String(email).trim().toLowerCase(), create_user: true }) });
  if (!r.ok) throw authError(await r.json().catch(() => ({})), r.status);
}

// 2. Valider le code reçu.
export async function verifyCode(email, code, keep = true) {
  const token = String(code).replace(/\D/g, "");
  if (token.length < 6) throw new Error("Le code fait 6 chiffres.");
  const r = await fetch(`${SUPA.url}/auth/v1/verify`, { method: "POST", headers: BASE, body: JSON.stringify({ type: "email", email: String(email).trim().toLowerCase(), token }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw authError(j, r.status);
  save(fromTokens(j, keep));
  return me();
}

// 3. Retour par le lien de l'e-mail : la session arrive dans l'adresse (#access_token=…).
export function fromLink() {
  if (!location.hash || location.hash.length < 2) return false;
  const h = new URLSearchParams(location.hash.slice(1));
  const clean = () => history.replaceState(null, "", location.pathname + location.search);
  if (h.get("error") || h.get("error_description")) { clean(); throw new Error(/expired|invalid/i.test(h.get("error_description") || "") ? "Ce lien a expiré ou a déjà servi. Redemande un code." : "Ce lien ne fonctionne pas. Redemande un code."); }
  if (!h.get("access_token")) return false;
  save(fromTokens({ access_token: h.get("access_token"), refresh_token: h.get("refresh_token"), expires_in: h.get("expires_in") }));
  clean();
  return true;
}

async function refresh() {
  if (!refreshing) refreshing = (async () => {
    // Un jeton de renouvellement ne sert qu'une fois : si un autre onglet l'a déjà utilisé, on reprend sa session.
    const other = read();
    if (other && other.refresh !== sess.refresh) { sess = other; if (Date.now() < sess.exp) return; }
    const keep = sess.keep !== false;
    const r = await fetch(`${SUPA.url}/auth/v1/token?grant_type=refresh_token`, { method: "POST", headers: BASE, body: JSON.stringify({ refresh_token: sess.refresh }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) {
      const again = read();
      if (again && again.refresh !== sess.refresh) { sess = again; return; }
      // Session vraiment terminée (jeton refusé) : on se déconnecte. Une panne passagère ne déconnecte pas.
      if (r.status === 400 || r.status === 401 || r.status === 403) { save(null); throw new Error("Ta session a expiré : reconnecte-toi."); }
      throw new Error("Connexion au serveur impossible pour l'instant. Réessaie dans un moment.");
    }
    save(fromTokens(j, keep));
  })().finally(() => { refreshing = null; });
  return refreshing;
}

// En-têtes au nom de l'étudiant connecté (ou anonymes s'il ne l'est pas).
export async function headers() {
  if (sess && Date.now() > sess.exp) { try { await refresh(); } catch {} }
  return { apikey: SUPA.key, Authorization: `Bearer ${sess ? sess.access : SUPA.key}` };
}

export async function api(path, opts = {}) {
  if (!sess) throw Object.assign(new Error("Connecte-toi d'abord."), { status: 401 });
  if (Date.now() > sess.exp) await refresh();
  const go = () => fetch(`${SUPA.url}${path}`, {
    method: opts.method || "GET",
    headers: { apikey: SUPA.key, Authorization: `Bearer ${sess.access}`, ...(opts.json !== undefined ? { "Content-Type": "application/json" } : {}), ...(opts.headers || {}) },
    body: opts.json !== undefined ? JSON.stringify(opts.json) : opts.body,
  });
  let r = await go();
  if (r.status === 401 && sess) { await refresh(); r = await go(); }
  if (!r.ok) {
    const t = await r.text().catch(() => "");
    let m = t; try { const j = JSON.parse(t); m = j.message || j.msg || j.error || t; } catch {}
    throw Object.assign(new Error(m || `Erreur ${r.status}`), { status: r.status, body: t });
  }
  if (opts.raw) return r;
  const t = await r.text();
  if (!t) return null;
  try { return JSON.parse(t); } catch { return t; }
}
export const rpc = (fn, args = {}) => api(`/rest/v1/rpc/${fn}`, { method: "POST", json: args });

// Déconnexion de cet appareil seulement (scope=local) : sans ce paramètre, Supabase ferme la session
// sur tous les appareils, et l'étudiant se retrouvait déconnecté de son téléphone en sortant de son ordinateur.
export async function logout() {
  try { await api("/auth/v1/logout?scope=local", { method: "POST" }); } catch {}
  clearQueuedReviewLike();
  save(null);
}

// Changer d'adresse : Supabase envoie un lien de confirmation à la nouvelle adresse.
export async function changeEmail(email) {
  const back = `${location.origin}/compte?email=ok`;
  await api(`/auth/v1/user?redirect_to=${encodeURIComponent(back)}`, { method: "PUT", json: { email: String(email).trim().toLowerCase() } });
}

// Avis envoyés sans être connecté : un jeton gardé ici permet de les rattacher au compte créé juste après.
export const claimsList = () => { try { return JSON.parse(localStorage.getItem(CLAIMS) || "[]"); } catch { return []; } };
export function addClaim(c) { try { localStorage.setItem(CLAIMS, JSON.stringify([...claimsList(), c].slice(-10))); } catch {} }
export function dropClaim(c) { try { localStorage.setItem(CLAIMS, JSON.stringify(claimsList().filter((x) => x !== c))); } catch {} }

const LIKE_RETURN = "stagavis:likeAfterLogin";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export function queueReviewLike(id, returnTo, liked = true) {
  try {
    const target = new URL(returnTo, location.origin);
    if (!UUID.test(String(id)) || target.origin !== location.origin || target.pathname === "/compte") return;
    localStorage.setItem(LIKE_RETURN, JSON.stringify({ id: String(id), liked: !!liked, returnTo: target.pathname + target.search + target.hash, at: Date.now() }));
  } catch {}
}
export function queuedReviewLike() {
  try {
    const q = JSON.parse(localStorage.getItem(LIKE_RETURN) || "null");
    if (!q || !UUID.test(String(q.id)) || Date.now() - q.at > 30 * 60 * 1000) { clearQueuedReviewLike(); return null; }
    const target = new URL(q.returnTo, location.origin);
    if (target.origin !== location.origin || target.pathname === "/compte") { clearQueuedReviewLike(); return null; }
    return { id: q.id, liked: q.liked !== false, returnTo: target.pathname + target.search + target.hash };
  } catch { clearQueuedReviewLike(); return null; }
}
export function clearQueuedReviewLike() { try { localStorage.removeItem(LIKE_RETURN); } catch {} }

// Critères d'alertes : la même règle que la fonction d'envoi des e-mails (supabase/functions/alerts).
const norm = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
function inList(list, v) {
  const L = (list || []).map(norm);
  return !L.length || L.includes(ALL) || L.includes(norm(v));
}
export const matchOffer = (o, a) => !!a && a.want_offers !== false && inList(a.countries, o.country) && inList(a.zones, o.zone) && inList(a.domains, o.domain);
export const matchReview = (x, a) => !!a && a.want_reviews !== false && inList(a.countries, x.country);
