// Fabrique le fond de la carte des témoignages : public/assets/vendor/carte-<date>.json et carte-<date>-detail.json (lus par public/assets/js/carte.mjs).
// À relancer seulement pour changer le dessin du fond. Rien à installer dans le dépôt : travailler dans un dossier à part.
//   mkdir /tmp/geo && cd /tmp/geo && npm init -y && npm i world-atlas topojson-client topojson-simplify
//   y télécharger depuis github.com/nvkelso/natural-earth-vector (geojson/) : ne_10m_admin_1_states_provinces_lines,
//   ne_10m_rivers_lake_centerlines, ne_50m_lakes, et ne_10m_populated_places sous le nom pp.geojson
//   node <dépôt>/scripts/carte.mjs /tmp/geo <sortie.json>
// Données : Natural Earth (domaine public).
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const [, , DIR, OUT] = process.argv;
const req = createRequire(path.resolve(DIR, "package.json"));
const topo = req("topojson-client");
const read = (f) => JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8"));
const W = JSON.parse(fs.readFileSync(req.resolve("world-atlas/countries-10m.json"), "utf8"));

const Q = 2 ** 19, LAT = 84;
const X = (lon) => ((lon + 180) / 360) * Q;
const Y = (lat) => { const s = Math.sin((Math.max(-LAT, Math.min(LAT, lat)) * Math.PI) / 180); return (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * Q; };
const proj = ([lon, lat]) => [X(lon), Y(lat)];
// Zones dessinées finement : là où sont la plupart des avis.
const BOX = [[-11, 35.5, 11, 59.5, 9], [-2.6, 42.6, 0.6, 44.6, 2.5], [13.9, 35.7, 14.7, 36.2, 0.6], [102, -11, 120, -5, 9], [163, -23, 168.5, -19.5, 9]];
const tolOf = (P) => { let t = 180; for (const [a, b, c, d, v] of BOX) if (P.some(([x, y]) => x >= a && x <= c && y >= b && y <= d)) t = Math.min(t, v); return t; };
// Douglas-Peucker sur des points projetés.
function dp(p, tol) {
  const keep = new Uint8Array(p.length); keep[0] = keep[p.length - 1] = 1;
  const st = [[0, p.length - 1]];
  while (st.length) {
    const [a, b] = st.pop(); let m = 0, k = -1;
    const [ax, ay] = p[a], dx = p[b][0] - ax, dy = p[b][1] - ay, l = dx * dx + dy * dy;
    for (let i = a + 1; i < b; i++) {
      const t = l ? Math.max(0, Math.min(1, ((p[i][0] - ax) * dx + (p[i][1] - ay) * dy) / l)) : 0;
      const d = (p[i][0] - ax - t * dx) ** 2 + (p[i][1] - ay - t * dy) ** 2;
      if (d > m) { m = d; k = i; }
    }
    if (m > tol * tol) { keep[k] = 1; st.push([a, k], [k, b]); }
  }
  return p.filter((_, i) => keep[i]);
}
// Topologie simplifiée arc par arc : deux pays voisins gardent exactement la même frontière.
const { scale, translate } = W.transform;
const arcs = W.arcs.map((a) => { let x = 0, y = 0; return a.map(([dx, dy]) => { x += dx; y += dy; return [x * scale[0] + translate[0], y * scale[1] + translate[1]]; }); });
const simplified = (f) => ({ type: "Topology", objects: W.objects, arcs: arcs.map((a) => dp(a.map(proj), f(a))) });
const area = (r) => { let s = 0; for (let i = 0; i < r.length - 1; i++) s += r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1]; return Math.abs(s / 2); };
// Un pays à cheval sur le 180e méridien (Russie, Fidji) continue au-delà du bord au lieu de traverser la carte.
const unwrap = (r) => { let s = 0; return r.map(([x, y], i) => { if (i) { const d = x - r[i - 1][0]; if (d < -Q / 2) s += Q; else if (d > Q / 2) s -= Q; } return [x + s, y]; }); };
const enc = (r) => { const o = []; let px = 0, py = 0; for (const [x, y] of r) { const a = Math.round(x), b = Math.round(y); if (o.length && a === px && b === py) continue; o.push(a - px, b - py); px = a; py = b; } return o; };

const ISO = { 250: "FRA", 56: "BEL", 442: "LUX", 528: "NLD", 372: "IRL", 470: "MLT", 578: "NOR", 124: "CAN", 840: "USA", 764: "THA", 724: "ESP", 620: "PRT", 276: "DEU", 380: "ITA", 300: "GRC", 40: "AUT", 616: "POL", 752: "SWE", 208: "DNK", 246: "FIN", 756: "CHE", 826: "GBR", 484: "MEX", 188: "CRI", 76: "BRA", 32: "ARG", 152: "CHL", 504: "MAR", 788: "TUN", 686: "SEN", 784: "ARE", 356: "IND", 156: "CHN", 392: "JPN", 410: "KOR", 704: "VNM", 360: "IDN", 702: "SGP", 344: "HKG", 36: "AUS", 554: "NZL", 540: "NCL", 304: "GRL" };
function level(T, minArea) {
  const land = [];
  for (const g of T.objects.countries.geometries) {
    if (+g.id === 10 || g.properties.name === "Antarctica") continue;
    const geo = topo.feature(T, g).geometry; if (!geo) continue;
    const iso = ISO[+g.id] || "";
    for (const raw of geo.type === "Polygon" ? [geo.coordinates] : geo.coordinates) {
      const poly = raw.map(unwrap);
      const close = poly[0].some(([x, y]) => x > X(-11) && x < X(11) && y > Y(59.5) && y < Y(35.5)) || iso === "NCL" || iso === "IDN";
      if (area(poly[0]) < (iso === "MLT" || iso === "SGP" || iso === "HKG" ? 0 : close ? minArea / 12 : minArea)) continue;
      land.push([iso, poly.filter((r, i) => !i || area(r) > minArea).map(enc).filter((r) => r.length > 6)]);
    }
  }
  const lines = (f) => topo.mesh(T, T.objects.countries, f).coordinates;
  return {
    land: land.filter(([, r]) => r.length),
    border: lines((a, b) => a !== b).map((l) => enc(unwrap(l))).filter((l) => l.length > 2),
  };
}
const fine = level(simplified(tolOf), 24000), low = level(simplified(() => 300), 200000);

const inB = (P, [a, b, c, d]) => P.some(([x, y]) => x >= a && x <= c && y >= b && y <= d);
const linesOf = (g) => (g.type === "LineString" ? [g.coordinates] : g.coordinates);
const dep = read("ne_10m_admin_1_states_provinces_lines.geojson").features.filter((f) => /^FRA$/.test(f.properties.ADM0_A3 || f.properties.adm0_a3 || "")).flatMap((f) => linesOf(f.geometry)).filter((l) => inB(l, [-5.5, 41, 10, 51.5])).map((l) => enc(dp(l.map(proj), 6))).filter((l) => l.length > 2);
const rivers = read("ne_10m_rivers_lake_centerlines.geojson").features.filter((f) => f.geometry && f.properties.scalerank <= 8 && f.properties.featurecla.startsWith("River")).flatMap((f) => linesOf(f.geometry)).filter((l) => inB(l, [-9.5, 36, 10, 54])).map((l) => enc(dp(l.map(proj), 6))).filter((l) => l.length > 6);
const lakes = read("ne_50m_lakes.geojson").features.filter((f) => f.geometry && f.properties.scalerank <= 1).flatMap((f) => (f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates)).map((p) => enc(dp(p[0].map(proj), 200))).filter((r) => r.length > 8);

// Villes repères : [nom, x, y, zoom à partir duquel elle s'affiche]
const near = (x, y) => x > -11 && x < 11 && y > 36 && y < 59;
const places = read("pp.geojson").features.map((f) => { const p = f.properties; return { n: p.NAME_FR || p.NAME, x: p.LONGITUDE, y: p.LATITUDE, pop: p.POP_MAX, cap: p.ADM0CAP }; });
const cities = [];
for (const c of places) {
  const e = near(c.x, c.y);
  const z = e ? (c.pop > 2.5e6 ? 3.6 : c.pop > 1e6 ? 4.6 : c.pop > 4e5 ? 5.4 : c.pop > 1.5e5 ? 6.3 : c.pop > 6e4 ? 7.2 : 99) : c.pop > 9e6 ? 3.4 : c.pop > 3e6 ? 4.4 : c.pop > 1e6 || c.cap ? 5.4 : 99;
  if (z < 99) cities.push([c.n, c.x, c.y, z, c.pop]);
}
// Le Sud-Ouest et quelques lieux de stage, à la main (coordonnées des centres-villes).
const LOCAL = [["Bayonne", -1.475, 43.493, 5.4], ["Biarritz", -1.559, 43.483, 7.6], ["Anglet", -1.515, 43.485, 9.4], ["Saint-Jean-de-Luz", -1.663, 43.388, 8.2], ["Hendaye", -1.774, 43.359, 8.8], ["Dax", -1.054, 43.708, 7.4], ["Capbreton", -1.431, 43.642, 8.8], ["Hossegor", -1.398, 43.665, 9.6], ["Mont-de-Marsan", -0.5, 43.89, 7.4], ["Pau", -0.37, 43.296, 6.3], ["Orthez", -0.77, 43.488, 8.8], ["Lourdes", -0.046, 43.095, 8], ["Tarbes", 0.078, 43.233, 7.4], ["Cambo-les-Bains", -1.4, 43.358, 9], ["Saint-Jean-Pied-de-Port", -1.237, 43.163, 8.6], ["Saint-Sébastien", -1.981, 43.318, 6.8], ["Pampelune", -1.645, 42.817, 6.3], ["Arcachon", -1.168, 44.659, 7.8], ["Bordeaux", -0.58, 44.84, 4.8], ["Cork", -8.47, 51.9, 5.6], ["Clonmel", -7.7, 52.355, 7.4], ["Nouméa", 166.45, -22.27, 4.8], ["Byron Bay", 153.61, -28.64, 6]];
const have = new Set(LOCAL.map((c) => c[0]));
const all = [...LOCAL, ...cities.filter((c) => !have.has(c[0]) && !(Math.abs(c[1] + 1.5) < 0.25 && Math.abs(c[2] - 43.45) < 0.2)).sort((a, b) => a[3] - b[3] || b[4] - a[4])];
const city = all.map(([n, lon, lat, z]) => [n, Math.round(X(lon)), Math.round(Y(lat)), z]);

// Deux fichiers : le monde, léger, s'affiche tout de suite ; le détail arrive ensuite.
const OUT2 = OUT.replace(/\.json$/, "-detail.json");
fs.writeFileSync(OUT, JSON.stringify({ q: Q, low, lakes, city }));
fs.writeFileSync(OUT2, JSON.stringify({ fine, dep, rivers }));
const pts = (l) => l.reduce((n, r) => n + r.length / 2, 0);
console.log(`${(fs.statSync(OUT).size / 1024) | 0} + ${(fs.statSync(OUT2).size / 1024) | 0} Ko · fin : ${fine.land.length} polygones, ${pts(fine.land.flatMap((l) => l[1]))} points · léger : ${low.land.length}, ${pts(low.land.flatMap((l) => l[1]))} · ${dep.length} limites de départements · ${rivers.length} rivières · ${city.length} villes`);
