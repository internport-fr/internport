// Accès à Supabase par son API REST (pas de bibliothèque à charger).
import { SUPA, FIELDS, OFIELDS, LOGOS, tidy, pupilOf } from "./shared.mjs";

const H = { apikey: SUPA.key, Authorization: `Bearer ${SUPA.key}` };
const withTimeout = (p, ms = 8000) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error("délai dépassé")), ms))]);

async function get(table, select, order, filter = "") {
  const r = await withTimeout(fetch(`${SUPA.url}/rest/v1/${table}?select=${select}&order=${order}${filter ? "&" + filter : ""}`, { headers: H }));
  if (!r.ok) { const e = new Error(`${table} ${r.status}`); e.status = r.status; throw e; }
  return r.json();
}

// Petit fichier écrit au build : logos disponibles et présence de la colonne details.
// La copie complète des données (snapshot.json, bien plus lourde) n'est téléchargée qu'en cas de panne de Supabase.
let metaP, snap;
function meta() {
  if (!metaP) metaP = fetch("/data/meta.json").then((r) => (r.ok ? r.json() : {})).catch(() => ({})).then((m) => { (m.logos || []).forEach((l) => LOGOS.add(l)); return m; });
  return metaP;
}
async function snapshot() {
  if (!snap) snap = fetch("/data/snapshot.json").then((r) => r.json()).catch(() => ({ experiences: [], offers: [], logos: [] }));
  const s = await snap;
  (s.logos || []).forEach((l) => LOGOS.add(l));
  return s;
}

// Les avis de 3e et de 2de ont leur rubrique : ils n'entrent ni dans ces listes ni dans ce nombre.
const students = (rows) => rows.filter((x) => !pupilOf(x)).map(tidy);

// Nombre de témoignages publiés, sans télécharger les témoignages eux-mêmes.
export async function count() {
  try {
    const r = await withTimeout(fetch(`${SUPA.url}/rest/v1/experiences?select=id&details-%3E%3Epupil=is.null`, { method: "HEAD", headers: { ...H, Prefer: "count=exact" } }), 5000);
    const n = Number(((r.headers.get("content-range") || "").split("/")[1]));
    return r.ok && Number.isFinite(n) ? n : null;
  } catch { return null; }
}

// Appel public d'une fonction Supabase (par exemple des compteurs agrégés).
export async function publicRpc(fn, args = {}) {
  const r = await withTimeout(fetch(`${SUPA.url}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { ...H, "Content-Type": "application/json" },
    body: JSON.stringify(args),
  }));
  if (!r.ok) { const e = new Error(`Fonction ${fn} indisponible (${r.status})`); e.status = r.status; throw e; }
  return r.json();
}

export async function experiences() {
  const m = await meta();
  try {
    if (m.has_details !== false) {
      // Nouvel essai sans `details` seulement si la base refuse la colonne (400) ;
      // après un délai dépassé, on passe directement à la copie du site (sinon 16 s d'attente).
      try { return { data: students(await get("experiences", FIELDS + ",details", "created_at.desc", "status=eq.published")), live: true }; }
      catch (e) { if (e.status !== 400) throw e; }
    }
    return { data: (await get("experiences", FIELDS, "created_at.desc", "status=eq.published")).map(tidy), live: true };
  } catch (e) {
    console.warn("Stagavis : base injoignable, copie du site utilisée.", e);
    return { data: (await snapshot()).experiences.map(tidy), live: false };
  }
}

export async function offers() {
  meta();
  try { return { data: await get("offers", OFIELDS, "posted_at.desc.nullslast", "active=eq.true"), live: true }; }
  catch (e) { console.warn("Stagavis : offres injoignables, copie du site utilisée.", e); return { data: (await snapshot()).offers, live: false }; }
}

// auth : en-têtes de l'étudiant connecté (voir auth.mjs), sinon accès anonyme.
export async function insert(table, row, auth) {
  const r = await withTimeout(fetch(`${SUPA.url}/rest/v1/${table}`, { method: "POST", headers: { ...H, ...(auth || {}), "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify(row) }), 12000);
  if (!r.ok) { const t = await r.text().catch(() => ""); const e = new Error(`HTTP ${r.status} ${t}`); e.status = r.status; e.body = t; throw e; }
  return true;
}

// Dépôt d'un fichier dans le stockage Supabase (photos en attente de validation).
export async function upload(bucket, path, blob, auth) {
  const r = await withTimeout(fetch(`${SUPA.url}/storage/v1/object/${bucket}/${path}`, { method: "POST", headers: { ...H, ...(auth || {}), "Content-Type": blob.type || "image/jpeg", "x-upsert": "false", "cache-control": "3600" }, body: blob }), 30000);
  if (!r.ok) { const e = new Error(`upload ${r.status}`); e.status = r.status; throw e; }
  return path;
}

// Réduit une image (JPEG, côté le plus long = max) ; le ré-encodage retire les métadonnées (GPS, appareil).
export async function toJpeg(file, max = 1600, square = false) {
  let src;
  try { src = await createImageBitmap(file); }
  catch {
    src = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(file); });
  }
  const sw = src.width, sh = src.height;
  let sx = 0, sy = 0, cw = sw, ch = sh;
  if (square) { const m = Math.min(sw, sh); sx = (sw - m) / 2; sy = (sh - m) / 2; cw = ch = m; }
  const k = Math.min(1, max / Math.max(cw, ch));
  const c = document.createElement("canvas");
  c.width = Math.round(cw * k); c.height = Math.round(ch * k);
  c.getContext("2d").drawImage(src, sx, sy, cw, ch, 0, 0, c.width, c.height);
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("conversion impossible"))), "image/jpeg", 0.82));
}
