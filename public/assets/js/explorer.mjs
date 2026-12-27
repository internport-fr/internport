// Témoignages : filtres, tri, carte, synchronisation de l'adresse.
import { experiences, offers } from "./api.mjs";
import { ticket, norm, slug, richness, PAY, countryMeta, esc, isPaid, place, offerRow, domainOf, track } from "./shared.mjs";
import { loadReviewLikes, reviewLikeCount, paintReviewLikes } from "./likes.mjs";

const root = document.querySelector("[data-explorer]");
const form = root.querySelector("[data-filters]");
const listEl = root.querySelector("[data-list]");
const countEl = root.querySelector("[data-count]");
const grid = root.querySelector(".explorer__grid");
const mapEl = root.querySelector("[data-map]");
const follow = root.querySelector("[data-follow]");
const xo = root.querySelector("[data-xoffers]");

// Anciennes adresses du site (experiences.html#fiche-carrefour) : redirection vers la fiche.
if (location.hash.startsWith("#fiche-")) location.replace(`/entreprises/${location.hash.slice(7)}`);

const st = { q: "", ou: "", type: new Set(), zone: "", paid: false, sort: "new", bounds: null };
const p = new URLSearchParams(location.search);
st.q = (p.get("q") || "").trim();
st.ou = (p.get("ou") || "").trim();
form.q.value = st.q;
form.ou.value = st.ou;

let D = [], O = null;
const COORD = { bayonne: [43.49, -1.475], anglet: [43.48, -1.52], biarritz: [43.48, -1.56], bidart: [43.44, -1.59], ciboure: [43.385, -1.67], paris: [48.86, 2.35], bordeaux: [44.84, -0.58], bruxelles: [50.85, 4.35], amsterdam: [52.37, 4.9], luxembourg: [49.61, 6.13], dublin: [53.35, -6.26], londres: [51.51, -0.13], barcelone: [41.39, 2.17], madrid: [40.42, -3.7], lisbonne: [38.72, -9.14], berlin: [52.52, 13.4], montreal: [45.5, -73.57], "new york": [40.71, -74], bangkok: [13.75, 100.5], singapour: [1.35, 103.82], dubai: [25.2, 55.27], tokyo: [35.68, 139.69] };
const PAYS = { france: [46.6, 2.4], belgique: [50.6, 4.6], luxembourg: [49.7, 6.1], "pays-bas": [52.2, 5.5], irlande: [53.2, -8], malte: [35.9, 14.45], "norvege / groenland": [69.65, 18.96], canada: [46.8, -71.2], "etats-unis": [39.5, -98.5], thailande: [13.75, 100.5], espagne: [40.3, -3.7], portugal: [39.6, -8], allemagne: [51, 10.3], italie: [42.8, 12.6], suisse: [46.8, 8.2], "royaume-uni": [53.5, -1.5] };
const pos = (x) => (x.lat != null && x.lon != null ? [x.lat, x.lon, true] : COORD[norm(x.city)] ? [...COORD[norm(x.city)], true] : PAYS[norm(x.country)] ? [...PAYS[norm(x.country)], false] : null);

/* ---------- recherche tolérante ----------
   Un mot suffit : les avis qui contiennent tous les mots passent d'abord ; s'il n'y en a aucun,
   on montre ceux qui en contiennent au moins un, du plus proche au moins proche.
   Les petits mots sont ignorés et les mots longs réduits à leur début :
   « comptabilité » trouve « comptable », « marketing digital » trouve les avis marketing. */
const STOP = new Set(["stage", "stages", "stagiaire", "stagiaires", "en", "de", "des", "du", "la", "le", "les", "au", "aux", "et", "un", "une", "pour", "chez", "dans", "sur", "avec"]);
const SYN = { rh: ["rh", "ressources humaines"], com: ["communication"], btp: ["btp", "batiment"], banque: ["banque", "bancaire"], hotel: ["hotel", "hotellerie"], resto: ["restau"], event: ["evenement", "event"] };
const stem = (w) => (w.length > 6 ? w.slice(0, 6) : w);
// Chaque mot cherché devient une liste de variantes ; une variante est une suite de débuts de mots.
const terms = (s, stop = STOP) => [...new Set(norm(s).split(/[\s,;/'’()&+-]+/).filter((w) => w.length > 1 && !stop.has(w)))]
  .map((w) => (SYN[w] || [w]).map((v) => norm(v).split(" ").map(stem)));
const hits = (hay, T) => T.reduce((n, alts) => n + (alts.some((ws) => ws.every((w) => hay.includes(w))) ? 1 : 0), 0);
const hayOf = (x) => x._hay || (x._hay = norm([x.company, x.role, x.type, x.missions, x.school, x.channel, x.dom].join(" ")));

function match(x) {
  const where = norm([x.city, x.country, countryMeta(x.country).name].join(" "));
  if (st.ou && !norm(st.ou).split(/[\s,;/]+/).filter(Boolean).every((w) => where.includes(w))) return false;
  if (st.type.size && !st.type.has(x.type)) return false;
  if (st.zone === "France" && norm(x.country) !== "france") return false;
  if (st.zone === "Étranger" && norm(x.country) === "france") return false;
  if (st.paid && !isPaid(x)) return false;
  return true;
}
const inView = (x) => !st.bounds || (x._pos && st.bounds.contains([x._pos[0], x._pos[1]]));
const SORT = {
  new: (a, b) => String(b.created_at).localeCompare(String(a.created_at)),
  top: (a, b) => richness(b) - richness(a) || String(b.created_at).localeCompare(String(a.created_at)),
  likes: (a, b) => reviewLikeCount(b.id) - reviewLikeCount(a.id) || String(b.created_at).localeCompare(String(a.created_at)),
  unliked: (a, b) => reviewLikeCount(a.id) - reviewLikeCount(b.id) || String(b.created_at).localeCompare(String(a.created_at)),
  pay: (a, b) => PAY.indexOf(b.pay) - PAY.indexOf(a.pay),
  az: (a, b) => a.company.localeCompare(b.company, "fr"),
};

function syncUrl() {
  const q = new URLSearchParams();
  if (st.q) q.set("q", st.q);
  if (st.ou) q.set("ou", st.ou);
  history.replaceState(null, "", location.pathname + (q.toString() ? "?" + q : ""));
}

// « Afficher plus » : un premier lot, puis autant à chaque clic. Tout changement de recherche, de filtre,
// de tri ou de zone de carte repart du premier lot (rerender). La carte montre toujours tous les avis trouvés.
const STEP = matchMedia("(max-width: 680px)").matches ? 6 : 10;
let limit = STEP;
let lastN = 0, lastNear = false;
// Tant que les données ne sont pas arrivées, la liste pré-générée reste affichée : les filtres
// touchés pendant le chargement sont gardés (st) et appliqués dès l'arrivée des données.
let ready = false;
function rerender() { limit = STEP; render(); }
function render() {
  if (!ready) return;
  const T = terms(st.q);
  let B = D.filter(match), rank = null, near = false;
  if (T.length) {
    const scored = B.map((x) => [x, hits(hayOf(x), T)]).filter((e) => e[1] > 0);
    const full = scored.filter((e) => e[1] === T.length);
    near = !full.length && scored.length > 0;
    rank = new Map(full.length ? full : scored);
    B = [...rank.keys()];
  }
  const R = B.filter(inView).sort((a, b) => (near ? rank.get(b) - rank.get(a) : 0) || SORT[st.sort](a, b));
  const s = R.length > 1 ? "s" : "";
  lastN = R.length; lastNear = near;
  countEl.textContent = `${R.length} témoignage${s}${near ? ` proche${s}` : ""}${st.bounds ? " dans cette zone de la carte" : ""}`;
  const V = R.slice(0, limit);
  const left = Math.min(STEP, R.length - V.length);
  listEl.innerHTML = R.length
    ? `${near ? `<p class="explorer__near">Aucun avis ne contient tous les mots de « ${esc(st.q)} » : voici les plus proches.</p>` : ""}<div class="tickets">${V.map((x) => ticket(x)).join("")}</div>${left > 0 ? `<div class="feed__foot xmore"><p class="feed__count">${V.length} sur ${R.length} témoignages</p><button class="btn btn--ink feed__more" type="button" data-more>Afficher ${left} témoignage${left > 1 ? "s" : ""} de plus</button></div>` : ""}`
    : emptyHtml();
  paintReviewLikes(listEl);
  renderOffers();
  drawPins(B);
}
// Recherche sans résultat : dire ce qui a été cherché, proposer quoi changer, et une porte de sortie.
function emptyHtml() {
  const what = [st.q && `« ${esc(st.q)} »`, st.ou && esc(st.ou)].filter(Boolean).join(" · ");
  const tips = [st.q && "un mot plus court ou plus général (« compta », « marketing », « hôtel »)", (st.type.size || st.zone || st.paid) && "retirer un filtre", st.bounds && "dézoomer la carte"].filter(Boolean);
  const advice = tips.length > 1 ? `${tips.slice(0, -1).join(", ")} ou ${tips.at(-1)}` : tips[0];
  return `<div class="empty card"><p><b>${what ? `Pas encore d'avis pour ${what}.` : "Aucun avis ne correspond à ces filtres."}</b></p>${advice ? `<p>Essaie ${advice}.</p>` : ""}<div class="empty__acts"><button class="btn btn--ghost btn--s" type="button" data-reset>Voir tous les avis</button><a class="btn btn--ghost btn--s" href="/alertes">Être prévenu par mail</a></div></div>`;
}
// Mesure d'audience : la recherche est comptée une fois la frappe terminée, pas à chaque lettre.
let tdeb;
function trackSearch() {
  clearTimeout(tdeb);
  tdeb = setTimeout(() => { if (ready && (st.q || st.ou)) track(lastN ? "recherche" : "recherche-sans-resultat", { q: st.q.slice(0, 60), ou: st.ou.slice(0, 40), resultats: lastN, proches: lastNear }); }, 1500);
}

/* ---------- carte (chargée à la demande) ---------- */
// Style de la carte chargé sans bloquer la page, puis activé ici (un « onload » dans le HTML est interdit par la politique de sécurité).
document.querySelectorAll("link[data-late-css]").forEach((l) => { l.media = "all"; });
let map, cluster, markers = new Map(), fitted = false, mapLoading;
function loadScript(src) { return new Promise((res, rej) => { const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
async function initMap() {
  if (map || mapLoading) return mapLoading;
  mapLoading = (async () => {
    try {
      await loadScript("/assets/vendor/leaflet.js");
      await loadScript("/assets/vendor/leaflet.markercluster.js");
    } catch { mapEl.innerHTML = '<p class="map__fb">La carte n\'a pas pu se charger. La liste reste disponible.</p>'; return; }
    const L = window.L;
    mapEl.innerHTML = "";
    map = L.map(mapEl, { scrollWheelZoom: false, worldCopyJump: true, minZoom: 2 }).setView([46, 2], 4);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">les contributeurs OpenStreetMap</a>' }).addTo(map);
    cluster = L.markerClusterGroup({ showCoverageOnHover: false, maxClusterRadius: innerWidth < 700 ? 30 : 46, iconCreateFunction: (c) => L.divIcon({ className: "", html: `<div class="clu">${c.getChildCount()}</div>`, iconSize: [42, 42] }) });
    map.addLayer(cluster);
    map.on("focus", () => map.scrollWheelZoom.enable());
    map.on("blur", () => map.scrollWheelZoom.disable());
    map.on("moveend", () => { if (follow.checked) { st.bounds = map.getBounds(); rerender(); } });
    render();
  })();
  return mapLoading;
}
const pinIcon = (hot) => window.L.divIcon({ className: "", html: `<div class="pin${hot ? " is-hot" : ""}"><span></span></div>`, iconSize: [30, 30], iconAnchor: [15, 30], popupAnchor: [0, -28] });
function drawPins(B) {
  if (!map) return;
  const L = window.L;
  cluster.clearLayers();
  markers.clear();
  for (const x of B) {
    if (!x._pos) continue;
    const m = L.marker([x._pos[0], x._pos[1]], { icon: pinIcon(false), title: x.company, keyboard: true });
    m.bindPopup(`<span class="pop__co">${esc(x.company)}</span><span class="pop__p">${esc(x.role || "")} · ${esc(place(x))}${x._pos[2] ? "" : " (position approximative)"}</span><a class="tlink" href="/entreprises/${slug(x.company)}#t-${esc(x.id)}">Lire le témoignage</a>`);
    markers.set(String(x.id), m);
    cluster.addLayer(m);
  }
  if (!fitted && markers.size && mapEl.offsetWidth) {
    fitted = true;
    const pts = B.filter((x) => x._pos).map((x) => [x._pos[0], x._pos[1]]);
    const eu = pts.filter(([la, lo]) => lo > -15 && lo < 30 && la > 34 && la < 72);
    map.fitBounds(L.latLngBounds(eu.length > 2 ? eu : pts).pad(0.15), { maxZoom: 7 });
  }
}
/* ---------- offres sous les témoignages : même recherche (quoi + où) ---------- */
const words = (s) => norm(s).split(/[\s,;/]+/).filter(Boolean);
const GENERIC = new Set(["stage", "stages", "stagiaire", "stagiaires", "alternance", "alternant", "internship", "intern", "h/f", "f/h", "en", "de", "du", "la", "le", "les", "a", "au", "et"]);
function renderOffers() {
  if (!xo || !O) return;
  const head = xo.querySelector("[data-xoff-h]"), note = xo.querySelector("[data-xoff-note]"), list = xo.querySelector("[data-xoff-list]"), all = xo.querySelector("[data-xoff-all]");
  const W = words(st.ou), Q = terms(st.q, GENERIC);
  const where = (o) => norm([o.city, o.country, o.zone, countryMeta(o.country).name].join(" "));
  const what = (o) => norm([o.title, o.company, o.domain].join(" "));
  const byNew = (a, b) => String(b.posted_at || "").localeCompare(String(a.posted_at || ""));
  const P = W.length ? O.filter((o) => W.every((w) => where(o).includes(w))) : O;
  // Même tolérance que pour les avis : toutes les offres qui contiennent tous les mots, sinon les plus proches.
  let PQ = P, near = false;
  if (Q.length) {
    const scored = P.map((o) => [o, hits(what(o), Q)]).filter((e) => e[1] > 0);
    const full = scored.filter((e) => e[1] === Q.length);
    near = !full.length && scored.length > 0;
    PQ = (full.length ? full : scored).sort((a, b) => b[1] - a[1]).map((e) => e[0]);
  }
  const lieu = st.ou ? ` · ${esc(st.ou)}` : "";
  const quoi = Q.length ? `« ${esc(st.q)} »` : "";
  const nb = (n, mot) => `${n} offre${n > 1 ? "s" : ""} ${mot}${n > 1 && mot === "proche" ? "s" : ""}`;
  let R = PQ, msg;
  if (!st.ou && !Q.length) { head.innerHTML = "Les offres de stage du moment"; msg = "Les dernières offres en ligne. Cherche un pays ou une ville pour voir les offres sur place."; }
  else if (PQ.length && near) { head.innerHTML = `${nb(PQ.length, "proche")}${lieu}`; msg = `Aucune offre ne contient tous les mots de ${quoi} : voici les plus proches${st.ou ? " à cet endroit" : ""}, avec les conseils des étudiants.`; }
  else if (PQ.length) { head.innerHTML = `${nb(PQ.length, "en ligne")}${lieu}`; msg = `Les offres de stage ${quoi ? quoi + " " : ""}actuellement ouvertes${st.ou ? " à cet endroit" : ""}, avec les conseils des étudiants.`; }
  else if (Q.length && P.length && st.ou) { R = P; head.innerHTML = `${nb(P.length, "en ligne")}${lieu}`; msg = `Pas d'offre ${quoi} ici pour l'instant. Voici les autres offres en ligne à cet endroit.`; }
  else { R = O; head.innerHTML = "Les offres de stage du moment"; msg = `Pas d'offre ${quoi || "à cet endroit"} en ce moment : voici les plus récentes. Crée une alerte pour recevoir les prochaines par mail.`; }
  note.textContent = msg;
  const shown = near && R === PQ ? R.slice(0, 6) : R.slice().sort(byNew).slice(0, 6);
  list.innerHTML = shown.map((o) => offerRow(o, D, { now: Date.now() })).join("") || `<div class="empty card"><p>Tu connais une offre ${st.ou ? "à cet endroit" : "qui correspond"} ? <a href="/partager-une-offre">Partage-la</a>, ou <a href="/alertes">crée une alerte</a>.</p></div>`;
  all.textContent = R.length > 6 ? `Voir les ${R.length} offres` : "Toutes les offres";
}

function hot(id, on) {
  const m = markers.get(String(id));
  if (!m || !cluster) return;
  const vis = cluster.getVisibleParent(m);
  if (vis === m) m.setIcon(pinIcon(on));
  else if (vis && vis._icon) vis._icon.querySelector(".clu")?.classList.toggle("is-hot", on);
}

/* ---------- événements ---------- */
let deb;
form.addEventListener("input", (e) => {
  if (e.target.name === "q" || e.target.name === "ou") {
    clearTimeout(deb);
    deb = setTimeout(() => { st.q = form.q.value.trim(); st.ou = form.ou.value.trim(); syncUrl(); rerender(); trackSearch(); }, 140);
  }
});
form.addEventListener("submit", (e) => e.preventDefault());
form.sort.addEventListener("change", () => { st.sort = form.sort.value; rerender(); });
document.addEventListener("stagavis:review-like", () => { if (st.sort === "likes" || st.sort === "unliked") rerender(); });
form.addEventListener("click", (e) => {
  const b = e.target.closest(".chip--btn");
  if (!b) return;
  const { k, v } = b.dataset;
  if (k === "type") st.type.has(v) ? st.type.delete(v) : st.type.add(v);
  else if (k === "zone") st.zone = st.zone === v ? "" : v;
  else st.paid = !st.paid;
  form.querySelectorAll(".chip--btn").forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.k === "type" ? st.type.has(c.dataset.v) : c.dataset.k === "zone" ? st.zone === c.dataset.v : st.paid)));
  rerender();
});
follow.addEventListener("change", () => { st.bounds = follow.checked && map ? map.getBounds() : null; rerender(); });
listEl.addEventListener("click", (e) => {
  if (e.target.closest("[data-more]")) {
    const first = limit;
    limit += STEP;
    render();
    // Le clavier suit : le focus passe sur la première carte ajoutée.
    listEl.querySelectorAll(".ticket")[first]?.querySelector("a")?.focus({ preventScroll: true });
    return;
  }
  if (!e.target.closest("[data-reset]")) return;
  st.q = st.ou = st.zone = ""; st.type.clear(); st.paid = false; st.bounds = null; follow.checked = false;
  form.q.value = form.ou.value = "";
  form.querySelectorAll(".chip--btn").forEach((c) => c.setAttribute("aria-pressed", "false"));
  syncUrl(); rerender();
});
let hl = null;
listEl.addEventListener("pointerover", (e) => {
  const t = e.target.closest(".ticket");
  const id = t ? t.dataset.id : null;
  if (id === hl) return;
  if (hl) hot(hl, false);
  hl = id;
  if (id) hot(id, true);
});
listEl.addEventListener("pointerleave", () => { if (hl) hot(hl, false); hl = null; });
root.querySelector(".viewtoggle").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  grid.dataset.viewRoot = b.dataset.view;
  root.querySelectorAll(".viewtoggle button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  // Sur téléphone, la carte commençait sous l'écran : on remonte la barre « Liste / Carte » en haut.
  if (matchMedia("(max-width: 960px)").matches) scrollTo({ top: root.querySelector(".explorer__bar").getBoundingClientRect().top + scrollY - 84, behavior: "smooth" });
  if (b.dataset.view === "map") initMap().then(() => map && setTimeout(() => { map.invalidateSize(); fitted = false; render(); }, 60));
});

/* ---------- démarrage ---------- */
const [{ data }, off] = await Promise.all([experiences(), offers(), loadReviewLikes()]);
D = data.filter((x) => x.company && x.country).map((x) => ({ ...x, company: x.company.trim(), details: x.details || {}, dom: domainOf(x), _pos: pos(x) }));
O = off.data.filter((o) => o && o.title);
ready = true;
render();
trackSearch(); // recherche arrivée de l'accueil (?q=…&ou=…)
const desktop = matchMedia("(min-width: 961px)");
if (desktop.matches) {
  if ("IntersectionObserver" in window) new IntersectionObserver((en, o) => { if (en.some((x) => x.isIntersecting)) { o.disconnect(); initMap(); } }).observe(mapEl);
  else initMap();
}
desktop.addEventListener("change", (m) => { if (m.matches) { initMap().then(() => map && map.invalidateSize()); } });
