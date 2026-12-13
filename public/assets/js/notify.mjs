// Pastille de l'en-tête « Mon compte » : nouveautés (offres et témoignages selon les critères) depuis la dernière visite.
// Chargé seulement si une session existe sur cet appareil (voir app.mjs). Résultat gardé 10 minutes.
import { SUPA, OFIELDS } from "./shared.mjs";
import { signedIn, rpc, matchOffer, matchReview } from "./auth.mjs";

const KEY = "stagavis:notif";
async function count() {
  try { const c = JSON.parse(sessionStorage.getItem(KEY) || "null"); if (c && Date.now() - c.t < 10 * 60e3) return c.n; } catch {}
  const a = await rpc("my_account");
  if (!a || !a.alerts) return 0;
  const since = encodeURIComponent(a.last_seen_at);
  const H = { apikey: SUPA.key, Authorization: `Bearer ${SUPA.key}` };
  const get = (p) => fetch(`${SUPA.url}/rest/v1/${p}`, { headers: H }).then((r) => (r.ok ? r.json() : [])).catch(() => []);
  const [O, R] = await Promise.all([
    a.alerts.want_offers === false ? [] : get(`offers?select=${OFIELDS},created_at&created_at=gt.${since}&limit=200`),
    a.alerts.want_reviews === false ? [] : get(`experiences?select=id,country,created_at&created_at=gt.${since}&limit=100`),
  ]);
  const n = O.filter((o) => matchOffer(o, a.alerts)).length + R.filter((x) => matchReview(x, a.alerts)).length;
  try { sessionStorage.setItem(KEY, JSON.stringify({ t: Date.now(), n })); } catch {}
  return n;
}
if (signedIn() && location.pathname !== "/compte") {
  count().then((n) => {
    document.querySelectorAll("[data-acc-badge]").forEach((b) => { b.textContent = n > 9 ? "9+" : String(n); b.hidden = !n; b.title = `${n} nouveauté${n > 1 ? "s" : ""}`; });
  }).catch(() => {});
}
