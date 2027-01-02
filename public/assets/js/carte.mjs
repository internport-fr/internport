// La carte des témoignages : dessinée par Stagavis sur un <canvas>, sans bibliothèque ni serveur extérieur.
// Fond : /assets/vendor/carte-*.json (scripts/carte.mjs, données Natural Earth). Les épingles sont de vrais boutons HTML.

const SRC = "/assets/vendor/carte-20270102.json", DETAIL = "/assets/vendor/carte-20270102-detail.json";
const TILE = 256, ZMAX = 11.5, LAT = 84;
const INK = "#16181C", SEA = "#CFE4EA", WAVE = "#A9CDD8", SHADOW = "#9CC3CF", LAND = "#FBF4E2", HOME = "#FFCDB4", SOFT = "#B9A98A", RIVER = "#8FC1D1";
// Monde de 0 à 1 (projection Mercator, celle des cartes en ligne).
export const toX = (lon) => (lon + 180) / 360;
export const toY = (lat) => { const s = Math.sin((Math.max(-LAT, Math.min(LAT, lat)) * Math.PI) / 180); return 0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI); };
const lat = (y) => (Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) * 180) / Math.PI;
const plain = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** Regroupe les points à moins de `r` pixels les uns des autres. Toujours le même résultat pour les mêmes points et le même zoom. */
export function groups(P, z, r) {
  const k = TILE * 2 ** z, left = P.slice(), out = [];
  while (left.length) {
    const a = left.shift(), g = [a];
    for (let i = left.length - 1; i >= 0; i--) if (Math.hypot(left[i].x - a.x, left[i].y - a.y) * k < r) g.push(left.splice(i, 1)[0]);
    out.push({ ids: g, x: g.reduce((s, p) => s + p.x, 0) / g.length, y: g.reduce((s, p) => s + p.y, 0) / g.length, key: g.map((p) => p.id).sort().join("|") });
  }
  return out;
}

/* ---------- petits dessins posés sur la carte (tracés maison) ---------- */
// [dessin, longitude, latitude, zoom min, zoom max, taille]
const DOODLES = [
  ["boat", -24, 44, 2, 6, 1.2], ["whale", -38, 30, 2, 6, 1.3], ["boat", 75, -22, 2, 6, 1.1], ["whale", -130, 10, 2, 6, 1.3], ["whale", 170, 20, 2, 6, 1.1], ["boat", -15, -28, 2, 6, 1],
  ["boat", -6.5, 46.2, 5.2, 9, 1.1], ["whale", -4.6, 44.8, 5.4, 10, 1.1], ["boat", 5.2, 41.6, 5, 9, 1], ["boat", 2.6, 55.6, 4.6, 8, 1],
  ["surf", -1.72, 43.56, 8, 11.5, 1], ["boat", -2.05, 43.5, 8.2, 11.5, 1], ["wave", -1.62, 43.7, 8, 11.5, 1.2],
  ["mount", -0.9, 42.72, 5.6, 10, 1], ["mount", 0.4, 42.66, 5.6, 10, 1.15], ["mount", 1.4, 42.56, 6.2, 10, 0.95], ["mount", 7, 45.5, 4.8, 9, 1.2], ["mount", 9.6, 46.5, 4.8, 9, 1], ["mount", 86, 29.5, 2.4, 7, 1.3], ["mount", -71, -24, 2.4, 7, 1.2], ["mount", -113, 46, 2.4, 7, 1.2],
  ["tree", -0.75, 44.25, 6.4, 11, 1], ["tree", -1, 44.02, 7.2, 11, 0.9], ["tree", -0.55, 44.05, 7.4, 11, 1.05], ["tree", 16, 62.5, 3.4, 8, 1], ["tree", -105, 56, 2.6, 7, 1.1], ["tree", 95, 61, 2.4, 7, 1.1],
  ["palm", 15, 24, 2.6, 7, 1.1], ["palm", 134, -23, 2.6, 7, 1.1], ["palm", 101.5, 16.5, 4.4, 8, 1],
];
const DRAW = {
  boat(c) { c.beginPath(); c.moveTo(-13, 3); c.lineTo(13, 3); c.quadraticCurveTo(10, 11, 5, 11); c.lineTo(-6, 11); c.quadraticCurveTo(-11, 10, -13, 3); c.fillStyle = "#FF5B22"; c.fill(); c.stroke(); c.beginPath(); c.moveTo(0, 3); c.lineTo(0, -15); c.quadraticCurveTo(11, -7, 11, -1); c.lineTo(0, -1); c.moveTo(-2, -11); c.lineTo(-10, -1); c.lineTo(-2, -1); c.closePath(); c.fillStyle = "#fff"; c.fill(); c.stroke(); },
  whale(c) { c.beginPath(); c.moveTo(-15, 2); c.bezierCurveTo(-15, -11, 6, -11, 9, 0); c.quadraticCurveTo(12, 2, 14, -4); c.quadraticCurveTo(10, -6, 11, -10); c.quadraticCurveTo(15, -10, 16, -7); c.quadraticCurveTo(18, -11, 21, -9); c.quadraticCurveTo(21, -5, 17, -4); c.bezierCurveTo(17, 8, 8, 9, 0, 9); c.bezierCurveTo(-10, 9, -15, 8, -15, 2); c.fillStyle = "#6FA9BC"; c.fill(); c.stroke(); c.beginPath(); c.moveTo(-5, -11); c.quadraticCurveTo(-5, -16, -9, -17); c.moveTo(-5, -11); c.quadraticCurveTo(-5, -16, -1, -17); c.stroke(); c.beginPath(); c.arc(-9, 0, 1.4, 0, 7); c.fillStyle = INK; c.fill(); c.beginPath(); c.arc(-9.5, 2.5, 3, 0.4, 1.8); c.stroke(); },
  wave(c) { c.beginPath(); for (const y of [-4, 4]) { c.moveTo(-14, y); c.quadraticCurveTo(-9, y - 7, -4, y); c.quadraticCurveTo(1, y - 7, 6, y); c.quadraticCurveTo(10, y - 6, 14, y); } c.strokeStyle = "#7FB3C3"; c.stroke(); },
  surf(c) { c.rotate(0.45); c.beginPath(); c.ellipse(0, 0, 5, 15, 0, 0, 7); c.fillStyle = "#fff"; c.fill(); c.stroke(); c.beginPath(); c.moveTo(0, -14); c.lineTo(0, 14); c.strokeStyle = "#FF5B22"; c.stroke(); },
  mount(c) { c.beginPath(); c.moveTo(-17, 9); c.lineTo(-6, -9); c.lineTo(0, 0); c.lineTo(5, -6); c.lineTo(16, 9); c.closePath(); c.fillStyle = "#D9CDB3"; c.fill(); c.stroke(); c.beginPath(); c.moveTo(-9.6, -3); c.lineTo(-6, -9); c.lineTo(-2.2, -3.2); c.lineTo(-4.6, -1.4); c.lineTo(-6.6, -3.6); c.closePath(); c.fillStyle = "#fff"; c.fill(); c.stroke(); },
  tree(c) { c.beginPath(); c.moveTo(0, 5); c.lineTo(0, 11); c.stroke(); c.beginPath(); c.moveTo(0, -13); c.lineTo(8, 5); c.lineTo(-8, 5); c.closePath(); c.fillStyle = "#8DBB9A"; c.fill(); c.stroke(); },
  palm(c) { c.beginPath(); c.moveTo(1, 12); c.quadraticCurveTo(-3, 3, 1, -5); c.stroke(); c.fillStyle = "#8DBB9A"; for (const a of [-2.7, -1.9, -1.1, -0.35]) { c.save(); c.translate(1, -5); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(7, -5, 13, 1); c.quadraticCurveTo(6, 1, 0, 0); c.fill(); c.stroke(); c.restore(); } },
};
const SEAS = [["Océan Atlantique", -34, 38, 2.4, 5], ["Océan Pacifique", -142, 0, 2, 5], ["Océan Indien", 78, -12, 2, 5], ["Méditerranée", 5.6, 39.4, 4.6, 7.5], ["Golfe de Gascogne", -4.4, 45.6, 5.4, 8], ["Mer du Nord", 3.4, 56.6, 4.6, 7.5]];

/* ---------- fond : tracés prêts à dessiner ---------- */
function path(rings, close) {
  const p = new Path2D(); let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
  for (const r of rings) {
    let x = 0, y = 0;
    for (let i = 0; i < r.length; i += 2) { x += r[i]; y += r[i + 1]; if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y; i ? p.lineTo(x, y) : p.moveTo(x, y); }
    if (close) p.closePath();
  }
  return { p, b: [a, b, c, d] };
}
const level = (l) => ({ land: l.land.map(([iso, rings]) => ({ iso, ...path(rings, true) })), border: l.border.map((r) => path([r], false)) });

/**
 * createMap(el, { onMove(bounds) })
 * setPoints([{ id, lat, lon, title, iso, html }]) : épingles ; rien n'est refait si la liste n'a pas changé.
 */
export async function createMap(el, { onMove = () => {} } = {}) {
  const get = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(u); return r.json(); });
  const base = await get(SRC);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const Q = base.q, low = level(base.low), lakes = base.lakes.map((r) => path([r], true));
  const cities = base.city.map(([n, x, y, z]) => ({ n, x: x / Q, y: y / Q, z }));
  let fine = null, dep = [], rivers = [];

  el.innerHTML = `<canvas class="carte__c" aria-hidden="true"></canvas><div class="carte__pins" data-pins></div>
    <div class="carte__zoom"><button type="button" data-z="1" aria-label="Zoomer"><span aria-hidden="true">+</span></button><button type="button" data-z="-1" aria-label="Dézoomer"><span aria-hidden="true">−</span></button></div>
    <div class="carte__go" role="group" aria-label="Aller à">${[["pb", "Pays basque"], ["fr", "France"], ["eu", "Europe"], ["w", "Monde"]].map(([k, l]) => `<button type="button" data-go="${k}">${l}</button>`).join("")}</div>
    <div class="carte__pop" data-pop role="dialog" aria-label="Témoignages à cet endroit" hidden></div>`;
  el.classList.add("carte"); el.tabIndex = 0;
  const cv = el.querySelector("canvas"), out = cv.getContext("2d", { alpha: false });
  // Fond gardé en image, plus large que l'écran : pendant un mouvement on la déplace, sans tout redessiner.
  const buf = document.createElement("canvas"); let ctx = buf.getContext("2d", { alpha: false }), B = null;
  const PAD = 0.22;
  const pinsEl = el.querySelector("[data-pins]"), popEl = el.querySelector("[data-pop]");
  let w = 0, h = 0, dpr = 1;
  const v = { x: toX(2), y: toY(46), z: 4 };            // centre et zoom affichés
  let pts = [], ptsKey = "", homes = new Set(), nodes = new Map(), G = [], gz = null, hotId = null, pop = null;
  let raf = 0, anim = null, moved = false, labels = [], lkey = "", wheelIdle = 0;

  const scale = (z = v.z) => TILE * 2 ** z;
  const zmin = () => clamp(Math.log2(Math.max(w / 0.97, 300) / TILE), 0.4, 3);
  const sx = (x) => (x - v.x) * scale() + w / 2, sy = (y) => (y - v.y) * scale() + h / 2;
  function limit() {
    v.z = clamp(v.z, zmin(), ZMAX);
    const mx = w / 2 / scale(), y0 = toY(80), y1 = toY(-58), my = h / 2 / scale();
    v.x = mx * 2 >= 1 ? 0.5 : clamp(v.x, mx, 1.03 - mx);
    v.y = my * 2 >= y1 - y0 ? (y0 + y1) / 2 : clamp(v.y, y0 + my, y1 - my);
  }
  const ask = () => { if (!raf) raf = requestAnimationFrame(frame); };
  function bounds() {
    const k = scale(), a = v.x - w / 2 / k, b = v.x + w / 2 / k, c = v.y - h / 2 / k, d = v.y + h / 2 / k;
    return { contains: ([lat, lon]) => { const x = toX(lon), y = toY(lat); return x >= a && x <= b && y >= c && y <= d; } };
  }
  function settle() { if (moved) { moved = false; onMove(bounds()); } }

  /* ---------- une image ---------- */
  let last = 0;
  function frame(t) {
    raf = 0;
    const dt = Math.min(48, t - last || 16); last = t;
    if (anim && !anim(t, dt)) anim = null;
    limit(); draw(!!anim || fingers.size > 0 || !!wheelIdle); pins();
    if (anim) ask(); else if (!fingers.size && !wheelIdle) settle();
  }
  function draw(moving = false) {
    const k = scale(), f = B ? 2 ** (v.z - B.z) : 0;
    const hw = w / 2 / k, hh = h / 2 / k, kb = B && scale(B.z);
    const covers = B && Math.abs(v.x - B.x) + hw <= B.w / 2 / kb && Math.abs(v.y - B.y) + hh <= B.h / 2 / kb;
    if (!covers || (moving ? f > 1.7 || f < 0.62 : f !== 1)) paint();
    const g = 2 ** (v.z - B.z), dw = B.w * g, dh = B.h * g;
    out.setTransform(dpr, 0, 0, dpr, 0, 0); out.imageSmoothingEnabled = g !== 1;
    const x = (B.x - v.x) * k + w / 2 - dw / 2, y = (B.y - v.y) * k + h / 2 - dh / 2, snap = (n) => (g === 1 ? Math.round(n * dpr) / dpr : n);
    out.drawImage(buf, snap(x), snap(y), dw, dh);
    const c = ctx; ctx = out; words(); ctx = c;
  }
  // Redessine le fond dans le tampon, centré sur la vue actuelle.
  function paint() {
    const W0 = w, H0 = h;
    w = Math.ceil(W0 * (1 + 2 * PAD)); h = Math.ceil(H0 * (1 + 2 * PAD));
    const bw = Math.round(w * dpr), bh = Math.round(h * dpr);
    if (buf.width !== bw || buf.height !== bh) { buf.width = bw; buf.height = bh; }
    B = { x: v.x, y: v.y, z: v.z, w: bw / dpr, h: bh / dpr };
    ground(); w = W0; h = H0;
  }
  function ground() {
    const k = scale(), u = (k / Q) * dpr, ox = (w / 2 - v.x * k) * dpr, oy = (h / 2 - v.y * k) * dpr;
    const a = (v.x - w / 2 / k) * Q, b = (v.y - h / 2 / k) * Q, c = (v.x + w / 2 / k) * Q, d = (v.y + h / 2 / k) * Q, m = (10 / k) * Q;
    const see = (o) => o.b[2] > a - m && o.b[0] < c + m && o.b[3] > b - m && o.b[1] < d + m;
    const L = fine && v.z > 4 ? fine : low, land = L.land.filter(see);
    const px = (n) => n / (k / Q); // épaisseur constante à l'écran
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = SEA; ctx.fillRect(0, 0, buf.width, buf.height);
    seaMarks(k);
    ctx.lineJoin = ctx.lineCap = "round";
    // Ombre portée puis gros trait : l'effet « autocollant » de la carte.
    const big = clamp(0.5 + (v.z - 3) * 0.16, 0.5, 1), off = 3.5 * big * dpr;
    ctx.setTransform(u, 0, 0, u, ox + off, oy + off); ctx.fillStyle = SHADOW;
    for (const o of land) ctx.fill(o.p);
    ctx.setTransform(u, 0, 0, u, ox, oy); ctx.strokeStyle = INK; ctx.lineWidth = px(3.6 * big);
    for (const o of land) ctx.stroke(o.p);
    for (const o of land) { ctx.fillStyle = homes.has(o.iso) ? HOME : LAND; ctx.fill(o.p); }
    ctx.fillStyle = SEA; for (const o of lakes) if (see(o)) ctx.fill(o.p);
    if (fine && v.z > 5.6) { ctx.strokeStyle = RIVER; ctx.lineWidth = px(v.z > 8 ? 2.6 : 1.5); for (const o of rivers) if (see(o)) ctx.stroke(o.p); }
    if (fine && v.z > 5.8) { ctx.strokeStyle = "rgba(194, 61, 11, .28)"; ctx.lineWidth = px(1); ctx.setLineDash([px(2), px(4)]); for (const o of dep) if (see(o)) ctx.stroke(o.p); ctx.setLineDash([]); }
    ctx.strokeStyle = v.z > 3.4 ? INK : SOFT; ctx.lineWidth = px(v.z > 3.4 ? 1.3 : 0.8);
    for (const o of L.border) if (see(o)) ctx.stroke(o.p);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (const [n, lon, lat, z0, z1, s] of DOODLES) {
      if (v.z < z0 || v.z > z1) continue;
      const x = sx(toX(lon)), y = sy(toY(lat)); if (x < -40 || x > w + 40 || y < -40 || y > h + 40) continue;
      const f = s * clamp(0.7 + (v.z - z0) * 0.25, 0.7, 1.15);
      ctx.save(); ctx.globalAlpha = clamp((v.z - z0) * 4, 0, 1) * clamp((z1 - v.z) * 4 + 0.01, 0, 1); ctx.translate(x, y); ctx.scale(f, f); ctx.strokeStyle = INK; ctx.lineWidth = 1.7; DRAW[n](ctx); ctx.restore();
    }
  }
  // Vaguelettes : une grille fixe dans le monde, recouverte ensuite par les terres.
  function seaMarks(k) {
    const step = 2 ** -Math.round(Math.log2(k / 120)), s = step * k;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.strokeStyle = WAVE; ctx.lineWidth = 1.6; ctx.beginPath();
    const i0 = Math.floor((v.x - w / 2 / k) / step) - 1, j0 = Math.floor((v.y - h / 2 / k) / step) - 1, r = clamp(s / 20, 4, 7);
    for (let j = j0; j < j0 + h / s + 3; j++) for (let i = i0; i < i0 + w / s + 3; i++) {
      const x = sx((i + (j & 1 ? 0.5 : 0)) * step), y = sy(j * step);
      ctx.moveTo(x - r * 2, y); ctx.quadraticCurveTo(x - r, y - r, x, y); ctx.quadraticCurveTo(x + r, y - r, x + r * 2, y);
    }
    ctx.stroke();
  }
  // Noms : choisis une fois par palier de zoom, pour ne pas clignoter pendant le mouvement.
  const size = (c) => (c.z < 5 ? 14 : c.z < 7 ? 13 : 12);
  function words() {
    const key = `${Math.round(v.z * 3)}|${G.length}|${w}`;
    if (key !== lkey) {
      lkey = key; labels = []; const k = scale(), box = G.map((g) => { const r = g.ids.length > 1 ? 24 : 18; return [g.x * k - r, g.y * k - r * (g.ids.length > 1 ? 1 : 2), g.x * k + r, g.y * k + (g.ids.length > 1 ? r : 4)]; });
      for (const c of cities) {
        if (c.z > v.z) continue;
        ctx.font = `650 ${size(c)}px "Schibsted Grotesk", system-ui, sans-serif`;
        const tw = (c.w ||= ctx.measureText(c.n).width), X = c.x * k, Y = c.y * k;
        // À droite du point, sinon à gauche, sinon dessous.
        for (const [dx, dy] of [[9, 0], [-9 - tw, 0], [-tw / 2, 16], [26, 0], [-tw / 2, 32]]) {
          const b = [X + dx - 4, Y + dy - 9, X + dx + tw + 4, Y + dy + 9];
          if (box.some((o) => o[0] < b[2] && o[2] > b[0] && o[1] < b[3] && o[3] > b[1])) continue;
          box.push(b); labels.push({ c, dx, dy }); break;
        }
      }
    }
    ctx.textBaseline = "middle"; ctx.lineJoin = "round";
    for (const [n, lon, lat, z0, z1] of SEAS) {
      if (v.z < z0 || v.z > z1) continue;
      ctx.font = '24px Yellowtail, cursive'; ctx.textAlign = "center"; ctx.fillStyle = "#5E97A8"; ctx.fillText(n, sx(toX(lon)), sy(toY(lat)));
    }
    ctx.textAlign = "left";
    for (const { c, dx, dy } of labels) {
      const x = sx(c.x), y = sy(c.y); if (x < -120 || x > w + 120 || y < -20 || y > h + 20) continue;
      ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fillStyle = INK; ctx.fill();
      ctx.font = `650 ${size(c)}px "Schibsted Grotesk", system-ui, sans-serif`;
      ctx.strokeStyle = "rgba(255, 252, 244, .92)"; ctx.lineWidth = 4; ctx.strokeText(c.n, x + dx, y + dy); ctx.fillStyle = INK; ctx.fillText(c.n, x + dx, y + dy);
    }
  }

  /* ---------- épingles ---------- */
  function pins() {
    const z = Math.round(v.z * 2) / 2;
    if (z !== gz) {
      gz = z; G = groups(pts, z, w < 700 ? 38 : 42); lkey = "";
      const keep = new Set(G.map((g) => g.key));
      for (const [k, n] of nodes) if (!keep.has(k)) { n.remove(); nodes.delete(k); }
      for (const g of G) {
        if (nodes.has(g.key)) continue;
        const b = document.createElement("button"), n = g.ids.length;
        b.type = "button"; b.className = n > 1 ? `bulle${n > 9 ? " bulle--l" : ""}` : "epingle"; b.dataset.key = g.key;
        b.setAttribute("aria-label", n > 1 ? `${n} témoignages ici : ${[...new Set(g.ids.map((p) => p.city || p.title))].slice(0, 3).join(", ")}` : `${g.ids[0].title}${g.ids[0].city ? `, ${g.ids[0].city}` : ""}`);
        b.innerHTML = n > 1 ? `<span>${n}</span>` : '<svg viewBox="0 0 36 44" width="36" height="44" aria-hidden="true"><path class="epingle__o" d="M20 43C11 33 6 27 6 19a14 14 0 0 1 28 0c0 8-5 14-14 24z"/><path class="epingle__b" d="M18 41C9 31 4 25 4 17a14 14 0 0 1 28 0c0 8-5 14-14 24z"/><path class="epingle__y" d="M13 13.5v4M23 13.5v4"/><path class="epingle__s" d="M12.5 21.5c2.6 4 8.4 4 11 0"/></svg>';
        nodes.set(g.key, b); pinsEl.append(b);
      }
      light();
    }
    for (const g of G) {
      const n = nodes.get(g.key), x = sx(g.x), y = sy(g.y), on = x > -40 && x < w + 40 && y > -20 && y < h + 60;
      if (n._on !== on) { n._on = on; n.style.display = on ? "" : "none"; }
      if (on) n.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    }
    if (pop) {
      const x = clamp(sx(pop.x), popEl.offsetWidth / 2 + 8, w - popEl.offsetWidth / 2 - 8), y = sy(pop.y);
      popEl.style.transform = `translate3d(${(x - popEl.offsetWidth / 2).toFixed(1)}px, ${(y - popEl.offsetHeight - pop.up).toFixed(1)}px, 0)`;
    }
  }
  function light() { for (const g of G) nodes.get(g.key).classList.toggle("is-hot", hotId !== null && g.ids.some((p) => p.id === hotId)); }
  function openPop(g) {
    pop = { x: g.x, y: g.y, up: g.ids.length > 1 ? 32 : 52 };
    popEl.innerHTML = `<button class="carte__x" type="button" data-x aria-label="Fermer">×</button>${g.ids.length > 1 ? `<p class="carte__n">${g.ids.length} témoignages ici</p>` : ""}<div class="carte__l">${g.ids.map((p) => p.html).join("")}</div>`;
    popEl.hidden = false;
    // La fiche doit tenir dans la carte : on la fait glisser juste ce qu'il faut.
    const top = sy(g.y) - popEl.offsetHeight - pop.up, k = scale();
    fly({ x: v.x, y: top < 12 ? v.y - (12 - top) / k : v.y, z: v.z }, 260);
    popEl.querySelector("a")?.focus({ preventScroll: true });
  }
  function closePop(back) { if (!pop) return; const p = pop; pop = null; popEl.hidden = true; if (back) { const g = G.find((o) => o.x === p.x && o.y === p.y); if (g) nodes.get(g.key).focus({ preventScroll: true }); } }

  /* ---------- mouvements ---------- */
  function fly(to, ms = 650) {
    const a = { ...v }; to.z = clamp(to.z, zmin(), ZMAX);
    if (reduce.matches || !ms) { Object.assign(v, to); anim = null; moved = true; ask(); return; }
    const far = Math.hypot(to.x - a.x, to.y - a.y) * scale(Math.min(a.z, to.z)) / Math.max(w, 1), dip = far > 1.2 ? Math.min(2.2, Math.log2(far)) : 0;
    let t0 = 0; moved = true;
    anim = (t) => {
      t0 ||= t; const p = Math.min(1, (t - t0) / (ms * (1 + dip * 0.35))), e = p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2;
      v.z = a.z + (to.z - a.z) * e - dip * Math.sin(Math.PI * p);
      // Le centre avance au rythme du zoom : la cible reste dans le champ au lieu de filer sur le côté.
      const r = Math.abs(to.z - a.z) > 0.05 && !dip ? (1 - 2 ** ((a.z - to.z) * e)) / (1 - 2 ** (a.z - to.z)) : e;
      v.x = a.x + (to.x - a.x) * r; v.y = a.y + (to.y - a.y) * r;
      return p < 1;
    };
    ask();
  }
  function around(z, px, py) { // zoom qui garde le même lieu sous le doigt ou la souris
    z = clamp(z, zmin(), ZMAX); const k = scale(), x = v.x + (px - w / 2) / k, y = v.y + (py - h / 2) / k, k2 = scale(z);
    return { z, x: x - (px - w / 2) / k2, y: y - (py - h / 2) / k2 };
  }
  function fit(P, { maxZoom = 10.5, ms = 650 } = {}) {
    if (!P.length || !w) return;
    const xs = P.map((p) => p.x), ys = P.map((p) => p.y), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), d = Math.max(...ys);
    // Marges : de quoi laisser les épingles hors des boutons (zoom à droite, raccourcis en bas).
    const padL = Math.min(50, w * 0.1), padR = 84, padT = 60, padB = 76;
    const z = clamp(Math.min(maxZoom, Math.log2(Math.min((w - padL - padR) / Math.max(b - a, 1e-7), (h - padT - padB) / Math.max(d - c, 1e-7)) / TILE)), zmin(), ZMAX);
    fly({ x: (a + b) / 2 + (padR - padL) / 2 / scale(z), y: (c + d) / 2 + (padB - padT) / 2 / scale(z), z }, ms);
  }
  const box = (o, s, e, n) => [{ x: toX(o), y: toY(n) }, { x: toX(e), y: toY(s) }];
  const GO = { pb: box(-1.85, 43.3, -0.95, 43.75), fr: box(-4.5, 42.5, 8, 51), eu: box(-10, 36.5, 18, 59), w: box(-170, -42, 135, 68) };

  const fingers = new Map(); let track = [], tap = null, pinch = null, lastTap = null;
  const at = (e) => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  el.addEventListener("pointerdown", (e) => {
    if (e.button || e.target.closest(".carte__zoom, .carte__go, .carte__pop")) return;
    const p = at(e); fingers.set(e.pointerId, p); anim = null; zt = null; pinch = null;
    tap = fingers.size === 1 ? { p, t: e.timeStamp, on: e.target.closest("[data-key]") } : null; track = [[e.timeStamp, ...p]];
  });
  addEventListener("pointermove", (e) => {
    const o = fingers.get(e.pointerId); if (!o) return;
    const p = at(e);
    if (tap && Math.hypot(p[0] - tap.p[0], p[1] - tap.p[1]) > 6) { tap = null; el.classList.add("is-drag"); closePop(); }
    if (fingers.size === 1) {
      if (tap) return;
      const s = scale(); v.x -= (p[0] - o[0]) / s; v.y -= (p[1] - o[1]) / s;
      track.push([e.timeStamp, ...p]); if (track.length > 6) track.shift();
    } else if (fingers.size === 2) {
      const other = [...fingers.entries()].find(([id]) => id !== e.pointerId)[1];
      const d0 = Math.hypot(o[0] - other[0], o[1] - other[1]), d1 = Math.hypot(p[0] - other[0], p[1] - other[1]);
      const m0 = [(o[0] + other[0]) / 2, (o[1] + other[1]) / 2], m1 = [(p[0] + other[0]) / 2, (p[1] + other[1]) / 2];
      const s = scale(); v.x -= (m1[0] - m0[0]) / s; v.y -= (m1[1] - m0[1]) / s;
      if (d0 > 8 && d1 > 8) Object.assign(v, around(v.z + Math.log2(d1 / d0), ...m1));
      pinch = true; closePop();
    }
    fingers.set(e.pointerId, p); moved = true; ask();
  });
  function up(e) {
    if (!fingers.delete(e.pointerId)) return;
    el.classList.remove("is-drag");
    if (fingers.size) { track = []; return; }
    if (e.type === "pointercancel") { tap = null; ask(); return; }
    if (tap) {
      if (!tap.on) {
        const p = tap.p;
        if (lastTap && e.timeStamp - lastTap.t < 320 && Math.hypot(p[0] - lastTap.p[0], p[1] - lastTap.p[1]) < 30) { lastTap = null; fly(around(v.z + 1.2, ...p), 320); }
        else { lastTap = { p, t: e.timeStamp }; closePop(); }
      }
      tap = null; return;
    }
    // Élan : la carte continue un peu sur sa lancée.
    const a = track[0], b = track.at(-1);
    if (!pinch && track.length > 2 && e.timeStamp - b[0] < 60 && b[0] > a[0] && !reduce.matches) {
      let vx = (b[1] - a[1]) / (b[0] - a[0]), vy = (b[2] - a[2]) / (b[0] - a[0]);
      if (Math.hypot(vx, vy) > 0.15) anim = (t, dt) => { const s = scale(); v.x -= (vx * dt) / s; v.y -= (vy * dt) / s; const f = Math.exp(-dt / 220); vx *= f; vy *= f; return Math.hypot(vx, vy) > 0.02; };
    }
    ask();
  }
  addEventListener("pointerup", up); addEventListener("pointercancel", up);
  // Molette et pavé tactile : zoom continu vers le curseur. Carte déjà au plus large : la page défile.
  let zt = null;
  el.addEventListener("wheel", (e) => {
    if (e.target.closest(".carte__pop")) return;
    const d = -e.deltaY * (e.deltaMode === 1 ? 30 : 1) * (e.ctrlKey ? 0.012 : 0.0028);
    if (d < 0 && v.z <= zmin() + 0.01 && !e.ctrlKey) return;
    e.preventDefault(); closePop();
    const p = at(e); zt = { z: clamp((zt ? zt.z : v.z) + clamp(d, -0.8, 0.8), zmin(), ZMAX), p };
    anim = (t, dt) => { if (!zt) return false; const g = zt.z - v.z, n = Math.abs(g) < 0.004 || reduce.matches; Object.assign(v, around(n ? zt.z : v.z + g * (1 - Math.exp(-dt / 70)), ...zt.p)); if (n) zt = null; return !n; };
    moved = true; clearTimeout(wheelIdle); wheelIdle = setTimeout(() => { wheelIdle = 0; ask(); }, 180); ask();
  }, { passive: false });
  el.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && pop) { closePop(true); return; }
    if (e.target !== el) return;
    const s = 90 / scale(), K = { ArrowLeft: [-s, 0, 0], ArrowRight: [s, 0, 0], ArrowUp: [0, -s, 0], ArrowDown: [0, s, 0], "+": [0, 0, 1], "=": [0, 0, 1], "-": [0, 0, -1] }[e.key];
    if (K) { e.preventDefault(); closePop(); fly({ x: v.x + K[0], y: v.y + K[1], z: v.z + K[2] }, 220); }
  });
  el.addEventListener("click", (e) => {
    const z = e.target.closest("[data-z]"), g = e.target.closest("[data-go]"), n = e.target.closest("[data-key]");
    if (e.target.closest("[data-x]")) { closePop(true); return; }
    if (z) { closePop(); zt = null; fly(around(v.z + +z.dataset.z, w / 2, h / 2), 260); }
    else if (g) { closePop(); zt = null; fit(GO[g.dataset.go], { maxZoom: 10 }); }
    else if (n) {
      const c = G.find((o) => o.key === n.dataset.key); if (!c) return;
      const wide = Math.max(...c.ids.map((p) => Math.hypot(p.x - c.x, p.y - c.y))) * scale(ZMAX);
      // Groupe qu'un zoom peut séparer : on s'approche. Avis au même endroit : la liste s'ouvre.
      if (c.ids.length > 1 && wide > 30 && v.z < ZMAX - 0.6) { closePop(); const z0 = v.z; fit(c.ids, { maxZoom: ZMAX }); if (reduce.matches && v.z < z0 + 0.5) fly({ x: c.x, y: c.y, z: z0 + 1.2 }); } else openPop(c);
    }
  });

  /* ---------- taille, polices, détail ---------- */
  function resize() {
    const r = el.getBoundingClientRect(); if (!r.width || (r.width === w && r.height === h)) return;
    w = r.width; h = r.height; dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); lkey = ""; gz = null; B = null;
    if (api.onsize) { const f = api.onsize; api.onsize = null; f(); }
    cancelAnimationFrame(raf); raf = 0; limit(); draw(); pins(); if (anim) ask();
  }
  const api = {
    bounds,
    // Position d'une ville repère, si elle est bien du côté de `near` ([lat, lon] du pays).
    city(name, near) { const k = plain(name); const c = k && cities.find((o) => plain(o.n) === k); if (!c) return null; const la = lat(c.y), lo = c.x * 360 - 180; return Math.hypot(la - near[0], lo - near[1]) < 12 ? [la, lo] : null; },
    fit: (ids, o) => fit(ids ? pts.filter((p) => ids.has(p.id)) : pts, o),
    get ready() { return w > 0; }, onsize: null,
    hot(id, on) { hotId = on ? id : null; light(); },
    setPoints(P) {
      const key = P.map((p) => p.id).sort().join("|"); if (key === ptsKey) return;
      ptsKey = key; pts = P.map((p) => ({ ...p, x: toX(p.lon), y: toY(p.lat) })); homes = new Set(P.map((p) => p.iso)); if (homes.has("NOR") && P.some((p) => p.both)) homes.add("GRL");
      gz = null; B = null; closePop(); ask();
    },
    resize,
  };
  new ResizeObserver(resize).observe(el); resize();
  Promise.all([document.fonts?.load('650 14px "Schibsted Grotesk"'), document.fonts?.load("24px Yellowtail")]).then(() => { cities.forEach((c) => { c.w = 0; }); lkey = ""; ask(); }).catch(() => {});
  get(DETAIL).then((d) => { fine = level(d.fine); dep = d.dep.map((r) => path([r], false)); rivers = d.rivers.map((r) => path([r], false)); B = null; ask(); }).catch(() => {});
  return api;
}
