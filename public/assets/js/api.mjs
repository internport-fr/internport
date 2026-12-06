// Accès à Supabase par son API REST (pas de bibliothèque à charger).
import { SUPA, FIELDS, OFIELDS, LOGOS } from "./shared.mjs";

const H = { apikey: SUPA.key, Authorization: `Bearer ${SUPA.key}` };
const withTimeout = (p, ms = 8000) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error("délai dépassé")), ms))]);

async function get(table, select, order) {
  const r = await withTimeout(fetch(`${SUPA.url}/rest/v1/${table}?select=${select}&order=${order}`, { headers: H }));
  if (!r.ok) throw new Error(`${table} ${r.status}`);
  return r.json();
}

let snap;
async function snapshot() {
  if (!snap) snap = fetch("/data/snapshot.json").then((r) => r.json()).catch(() => ({ experiences: [], offers: [], logos: [] }));
  const s = await snap;
  (s.logos || []).forEach((l) => LOGOS.add(l));
  return s;
}

export async function experiences() {
  await snapshot();
  try {
    const s = await snapshot();
    if (s.has_details !== false) {
      try { return { data: await get("experiences", FIELDS + ",details", "created_at.desc"), live: true }; } catch {}
    }
    return { data: await get("experiences", FIELDS, "created_at.desc"), live: true };
  } catch (e) {
    console.warn("Internport : base injoignable, copie du site utilisée.", e);
    return { data: (await snapshot()).experiences, live: false };
  }
}

export async function offers() {
  try { return { data: await get("offers", OFIELDS, "posted_at.desc"), live: true }; }
  catch (e) { console.warn("Internport : offres injoignables, copie du site utilisée.", e); return { data: (await snapshot()).offers, live: false }; }
}

export async function insert(table, row) {
  const r = await withTimeout(fetch(`${SUPA.url}/rest/v1/${table}`, { method: "POST", headers: { ...H, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify(row) }), 12000);
  if (!r.ok) { const t = await r.text().catch(() => ""); const e = new Error(`HTTP ${r.status} ${t}`); e.status = r.status; e.body = t; throw e; }
  return true;
}
