// Images de partage (1200×630) et icônes, générées avec Chrome sans interface. Usage local : npm run og
// `npm run og -- --manquantes` ne crée que les images qui n'existent pas encore (nouvelle entreprise, nouveau pays).
import { execFile } from "node:child_process";
import http from "node:http";
import { promisify } from "node:util";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadData, shape } from "../src/lib/data.mjs";
import { esc, LOGOS, slug } from "../public/assets/js/shared.mjs";
import { guides } from "../src/content/guides.mjs";
import { inCountry } from "../src/pages.mjs";
import { OG_PAGES, PHOTOS, photoUrl } from "../src/config.mjs";
import { FICHES } from "../src/metiers.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PUB = path.join(ROOT, "public");
const OUT = path.join(PUB, "assets/og");
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const tmp = await fs.mkdtemp(path.join(os.tmpdir(), "ip-og-"));
await fs.mkdir(OUT, { recursive: true });
const F = (f) => `/${f}`;
const PAGES = new Map();
const TYPES = { ".woff2": "font/woff2", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml" };
const server = http.createServer(async (req, res) => {
  const u = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (PAGES.has(u)) { res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }); return res.end(PAGES.get(u)); }
  try { const b = await fs.readFile(path.join(PUB, path.normalize(u))); res.writeHead(200, { "Content-Type": TYPES[path.extname(u)] || "application/octet-stream" }); res.end(b); }
  catch { res.writeHead(404); res.end(); }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const PORT = server.address().port;
const run = promisify(execFile);
const COLORS = { top: "#0E7A53", bien: "#2449B3", moyen: "#9C6410", eviter: "#C22F1F" };

const css = `
@font-face{font-family:Y;src:url(${F("assets/fonts/yellowtail.woff2")})}
@font-face{font-family:S;src:url(${F("assets/fonts/schibsted-wght.woff2")});font-weight:400 900}
@font-face{font-family:M;src:url(${F("assets/fonts/plex-mono-500.woff2")})}
*{box-sizing:border-box;margin:0}:root{--g:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}html,body{width:1200px;height:630px;overflow:hidden}
body{background:#F6F5F1;color:#16181C;font-family:S;position:relative}
.brand{position:absolute;left:64px;bottom:52px;display:flex;align-items:center;gap:12px;font-weight:750;font-size:30px;letter-spacing:-.02em}
.lbl{font-family:M;font-size:20px;letter-spacing:.08em;text-transform:uppercase;color:#565B63}
h1{font-family:S;font-weight:800;letter-spacing:-.04em;line-height:.98}
h1 i{font-family:Y;font-style:normal;font-weight:400;color:#FF5B22;letter-spacing:0;display:inline-block;transform:rotate(-4deg);font-size:1.12em}
.grain{position:absolute;inset:0;background:var(--g) 0 0/220px;opacity:.3;mix-blend-mode:overlay}
.ph{position:absolute;top:0;right:0;bottom:0;width:470px;background-size:cover;background-position:center}
.stamp{display:inline-block;transform:rotate(-6deg);border:4px solid currentColor;border-radius:12px;padding:5px}
.stamp span{display:block;border:2px solid currentColor;border-radius:7px;padding:12px 18px;font-family:M;font-size:26px;letter-spacing:.1em;text-transform:uppercase}
.logo{width:120px;height:120px;border-radius:24px;background:#fff;box-shadow:inset 0 0 0 2px #E3E1DA;display:grid;place-items:center}
.logo img{width:72%;height:72%;object-fit:contain}
.mono{width:120px;height:120px;border-radius:24px;display:grid;place-items:center;color:#fff;font-family:S;font-weight:800;font-size:60px}
`;
const MARK = `<svg viewBox="0 0 40 28" width="48" height="34"><path d="M4 2h32a2 2 0 0 1 2 2v6.2a3.8 3.8 0 0 0 0 7.6V24a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6.2a3.8 3.8 0 0 0 0-7.6V4a2 2 0 0 1 2-2z" fill="#FF5B22"/><path d="M27 6.5v15" stroke="#16181C" stroke-width="1.6" stroke-dasharray="2 2.4"/><path d="M9 18.5l5-9 5 9" fill="none" stroke="#16181C" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
const brand = (light) => `<div class="brand" style="${light ? "color:#fff" : ""}">${MARK}<span>Stagavis</span></div>`;
const photo = (k) => (PHOTOS[k]?.remote ? photoUrl(k, 1200) : F(`assets/img/photos/${k}-1200.webp`));

const MISSING_ONLY = process.argv.includes("--manquantes");
const have = new Set((await fs.readdir(OUT)).map((f) => f.replace(/\.png$/, "")));
let made = 0;
// Quatre images à la fois : `flush` attend que tout soit fini.
const jobs = new Set();
async function shoot(...a) {
  while (jobs.size >= 4) await Promise.race(jobs);
  const j = shot(...a).finally(() => jobs.delete(j));
  jobs.add(j);
}
const flush = () => Promise.all(jobs);
async function shot(name, html, w = 1200, h = 630) {
  if (MISSING_ONLY && (have.has(name) || name.startsWith("icon-"))) return;
  made++;
  PAGES.set(`/__og/${name}.html`, `<!doctype html><meta charset="utf-8"><style>${css}</style>${html}`);
  const profile = path.join(tmp, "p-" + name);
  await run(CHROME, ["--headless=new", "--disable-gpu", "--hide-scrollbars", `--user-data-dir=${profile}`, "--force-device-scale-factor=1", "--run-all-compositor-stages-before-draw", "--virtual-time-budget=10000", `--window-size=${w},${h}`, `--screenshot=${path.join(OUT, name + ".png")}`, `http://127.0.0.1:${PORT}/__og/${name}.html`], { timeout: 60000 });
}

const D = shape(await loadData(ROOT));

await shoot("default", `<div class="ph" style="background-image:url(${photo("hero-ville")});background-position:72% 45%"><div class="grain"></div></div>
<div style="position:absolute;left:64px;top:64px;width:600px"><p class="lbl">Avis de stage</p>
<h1 style="font-size:78px;margin-top:22px">Trouve ton stage grâce à ceux qui <i>y sont passés</i></h1>
<p class="lbl" style="margin-top:40px;color:#16181C">Missions · gratification · recrutement</p></div>${brand()}`);

for (const [k, [kicker, title, ph]] of Object.entries(OG_PAGES)) {
  await shoot(`page-${k}`, `<div class="ph" style="background-image:url(${photo(ph)})"><div class="grain"></div></div>
<div style="position:absolute;left:64px;top:64px;width:600px"><p class="lbl">${esc(kicker)}</p>
<h1 style="font-size:72px;margin-top:22px">${esc(title)}</h1></div>${brand()}`);
}

for (const c of D.companies) {
  const lg = LOGOS.has(c.slug) ? `<div class="logo"><img src="${F(`assets/img/logos/${c.slug}.png`)}"></div>` : `<div class="mono" style="background:#16181C">${esc(c.name.replace(/^(la|le|les|l')\s+/i, "")[0].toUpperCase())}</div>`;
  await shoot(`entreprise-${c.slug}`, `<div style="position:absolute;left:64px;top:64px;right:64px">${lg}
<p class="lbl" style="margin-top:36px">Avis de stage · ${c.items.length} témoignage${c.items.length > 1 ? "s" : ""}</p>
<h1 style="font-size:${c.name.length > 18 ? 84 : 104}px;margin-top:10px">${esc(c.name)}</h1>
<p style="font-size:28px;color:#565B63;margin-top:14px">${esc(c.places.slice(0, 2).join(" · "))}</p></div>
<div style="position:absolute;right:72px;top:84px;color:${COLORS.bien}" class="stamp"><span>${c.items.length > 1 ? `${c.items.length} avis relus` : "1 avis relu"}</span></div>${brand()}`);
}

for (const ct of D.countries) {
  const k = ct.meta.photo;
  await shoot(`destination-${ct.slug}`, `<div style="position:absolute;inset:0;background:#111417 ${k ? `url(${PHOTOS[k]?.remote ? photoUrl(k, 1800) : F(`assets/img/photos/${k}-1800.webp`)})` : ""} center/cover"></div>
<div class="grain"></div><div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,12,14,.2),rgba(10,12,14,.15) 40%,rgba(10,12,14,.85))"></div>
<div style="position:absolute;left:64px;bottom:130px;color:#fff"><p class="lbl" style="color:#FF5B22">${esc(ct.meta.iso)}</p>
<h1 style="font-size:96px;margin-top:8px">Stage ${esc(inCountry(ct.name))}</h1>
<p style="font-size:28px;margin-top:12px;opacity:.9">${ct.items.length > 1 ? `${ct.items.length} témoignages d'étudiants` : "1 témoignage d'étudiant"}</p></div>${brand(true)}`);
}

for (const g of guides(D, { tickets: () => "", bars: () => "", photo: () => "", inCountry })) {
  await shoot(`guide-${g.slug}`, `<div class="ph" style="background-image:url(${photo(g.photo)})"></div>
<div style="position:absolute;left:64px;top:64px;width:620px"><p class="lbl">Guide Stagavis</p>
<h1 style="font-size:62px;margin-top:22px">${esc(g.h1)}</h1></div>${brand()}`);
}

for (const f of FICHES) {
  await shoot(`metier-${f.slug}`, `<div class="ph" style="background-image:url(${photo(f.photo)})"></div>
<div style="position:absolute;left:64px;top:64px;width:620px"><p class="lbl">Fiche métier</p>
<h1 style="font-size:62px;margin-top:22px">${esc(f.h1)}</h1></div>${brand()}`);
}

// Icônes
await shoot("icon-512", `<div style="width:512px;height:512px;background:#F6F5F1;display:grid;place-items:center"><svg viewBox="0 0 40 28" width="400" height="280">${MARK.replace(/^<svg[^>]*>/, "").replace("</svg>", "")}</svg></div>`, 512, 512);
await flush();
if (!MISSING_ONLY) await fs.rename(path.join(OUT, "icon-512.png"), path.join(PUB, "icon-512.png"));
await fs.rm(tmp, { recursive: true, force: true });
server.close();
console.log(`Images de partage créées : ${made}`);
