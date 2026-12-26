// Offres : données en direct, zones, domaines, recherche, pagination.
import { offers, experiences } from "./api.mjs";
import { offerRow, norm, domainOf } from "./shared.mjs";

const root = document.querySelector("[data-offers]");
const listEl = root.querySelector("[data-olist]");
const countEl = root.querySelector("[data-ocount]");
const more = root.querySelector("[data-omore]");
const qEl = root.querySelector("[data-oq]");
const domEl = root.querySelector("[data-odom]");
const STEP = matchMedia("(max-width: 680px)").matches ? 8 : 15; // moins d'offres à la fois sur téléphone
const st = { zone: "", dom: "", q: "", n: STEP };
let O = [], X = [];

function match(o) {
  if (st.zone && o.zone !== st.zone) return false;
  if (st.dom && o.domain !== st.dom) return false;
  if (st.q) { const hay = norm([o.title, o.company, o.domain, o.city, o.country, o.zone].join(" ")); if (!norm(st.q).split(/\s+/).every((w) => hay.includes(w))) return false; }
  return true;
}
function render() {
  const R = O.filter(match);
  countEl.textContent = `${R.length} offre${R.length > 1 ? "s" : ""}`;
  listEl.innerHTML = R.length ? R.slice(0, st.n).map((o) => offerRow(o, X, { now: Date.now() })).join("") : `<div class="empty card"><p><b>Aucune offre ne correspond.</b></p><p>Change de zone ou de domaine, ou efface ta recherche.</p></div>`;
  more.hidden = R.length <= st.n;
  more.textContent = `Voir plus d'offres (${Math.max(0, R.length - st.n)} restantes)`;
}
root.addEventListener("click", (e) => {
  const z = e.target.closest("[data-zone]");
  if (!z) return;
  st.zone = z.dataset.zone; st.n = STEP;
  root.querySelectorAll("[data-zone]").forEach((b) => b.setAttribute("aria-pressed", String(b === z)));
  render();
});
domEl.addEventListener("change", () => { st.dom = domEl.value; st.n = STEP; render(); });
let deb;
qEl.addEventListener("input", () => { clearTimeout(deb); deb = setTimeout(() => { st.q = qEl.value.trim(); st.n = STEP; render(); }, 140); });
more.addEventListener("click", () => { st.n += STEP; render(); });

// Liens directs : /offres?zone=Étranger&domaine=Finance%20%26%20gestion
const qs = new URLSearchParams(location.search);
st.zone = qs.get("zone") || "";
st.dom = qs.get("domaine") || "";
if (![...root.querySelectorAll("[data-zone]")].some((b) => b.dataset.zone === st.zone)) st.zone = "";
root.querySelectorAll("[data-zone]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.zone === st.zone)));
if (st.dom) { domEl.value = st.dom; if (domEl.value !== st.dom) st.dom = ""; } // domaine inconnu dans le lien : on l'ignore
function syncUrl() {
  const q = new URLSearchParams();
  if (st.zone) q.set("zone", st.zone);
  if (st.dom) q.set("domaine", st.dom);
  history.replaceState(null, "", location.pathname + (q.toString() ? "?" + q : ""));
}
root.addEventListener("click", (e) => { if (e.target.closest("[data-zone]")) syncUrl(); });
domEl.addEventListener("change", syncUrl);

const [o, x] = await Promise.all([offers(), experiences()]);
O = o.data.filter((v) => v && v.title);
X = x.data.filter((v) => v.company).map((v) => ({ ...v, dom: domainOf(v) }));
render();
