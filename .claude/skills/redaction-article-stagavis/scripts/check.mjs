#!/usr/bin/env node
// Contrôle qualité d'un guide Stagavis avant livraison.
// Usage (racine du projet, après `npm run build`) :
//   node .claude/skills/redaction-article-stagavis/scripts/check.mjs <slug>
// Lit la page générée dist/guides/<slug>.html et la compare aux règles du skill.
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const slug = process.argv[2];
if (!slug) {
  console.error("Usage : node .claude/skills/redaction-article-stagavis/scripts/check.mjs <slug>");
  process.exit(1);
}
// Fiche métier : passer « metiers/<slug> ».
const file = [path.join(ROOT, "dist", `${slug}.html`), path.join(ROOT, "dist/guides", `${slug}.html`), path.join(ROOT, "dist/guides", slug, "index.html")].find((f) => fs.existsSync(f));
if (!file) {
  console.error(`Page introuvable : dist/guides/${slug}.html (lance d'abord npm run build, et vérifie le slug).`);
  process.exit(1);
}
const html = fs.readFileSync(file, "utf8");

const decode = (s) => s.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n));
const strip = (s) => decode(s.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();

const title = decode((html.match(/<title>([^<]*)<\/title>/) || [])[1] || "");
const desc = decode((html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || "");
const h1 = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => strip(m[1]));

const a = html.search(/<article class="guide[" ]/);
// Fin du guide : la balise </article> qui ferme la sienne (les cartes d'avis sont aussi des <article>).
const b = (() => {
  if (a < 0) return -1;
  const re = /<\/?article\b/g;
  re.lastIndex = a + 1;
  let depth = 1, m;
  while ((m = re.exec(html))) { depth += m[0][1] === "/" ? -1 : 1; if (!depth) return m.index; }
  return -1;
})();
const art = a >= 0 && b > a ? html.slice(a, b) : "";
const h2 = [...art.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].map((m) => strip(m[1])).filter((t) => !/déjà passé par là/i.test(t));
const h3 = (art.match(/<h3/g) || []).length;
const text = strip(art);
const words = text.split(" ").filter(Boolean).length;

// Vouvoiement : on ignore les modèles de mail (<div class="template">), où il est normal.
const noTemplate = strip(art.replace(/<div class="template">[\s\S]*?<\/div>/g, " "));
const vous = (noTemplate.match(/(?<!\p{L})(vous|votre|vos)(?!\p{L})/giu) || []).length;
const tu = (noTemplate.match(/(?<!\p{L})(tu|ton|ta|tes|toi|t')(?!\p{L})/giu) || []).length;

const lds = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => {
  try { return JSON.parse(m[1]); } catch { return {}; }
}).flatMap((x) => (Array.isArray(x) ? x : x["@graph"] || [x]));
const faqLd = lds.find((l) => l["@type"] === "FAQPage");
const faqN = faqLd ? (faqLd.mainEntity || []).length : 0;
const articleLd = lds.find((l) => l["@type"] === "Article") || {};
const authorType = [].concat(articleLd.author || []).map((x) => x["@type"]).join(", ") || "aucun";

const hrefs = [...art.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>/g)].map((m) => ({ href: m[1], tag: m[0] }));
// Fil d'Ariane et lien de catégorie exclus (accueil, /guides, /guides#…).
const internal = [...new Set(hrefs.map((x) => x.href).filter((h) => h.startsWith("/") && !h.startsWith("/assets") && !/^\/(guides)?(#.*)?$/.test(h) && h !== `/guides/${slug}`))];
const groups = {};
for (const h of internal) {
  const k = h.split("/")[1] || "accueil";
  groups[k] = (groups[k] || 0) + 1;
}
const external = hrefs.filter((x) => /^https?:\/\//.test(x.href) && !/stagavis\.fr/.test(x.href));
const extUnsafe = external.filter((x) => !/target="_blank"/.test(x.tag) || !/rel="[^"]*noopener/.test(x.tag));
const extHosts = [...new Set(external.map((x) => new URL(x.href).hostname.replace(/^www\./, "")))];

const imgs = [...art.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
const imgsNoAlt = imgs.filter((t) => !/\balt="[^"]{5,}"/.test(t)).length;
const og = ["dist", "public"].map((d) => path.join(ROOT, d, "assets/og", `guide-${slug}.png`)).find((f) => fs.existsSync(f));
const signed = /(?<!\p{L})Par\s+\p{Lu}/u.test(text) || /Person/.test(authorType);

const rows = [];
const check = (ok, label, detail) => rows.push(`${ok ? "OK        " : "À CORRIGER"}  ${label}${detail ? " : " + detail : ""}`);
const note = (label, detail) => rows.push(`À VÉRIFIER  ${label}${detail ? " : " + detail : ""}`);

check(title.length > 0 && title.length <= 60, "Longueur du title", `${title.length} caractères (60 maximum) « ${title} »`);
check(desc.length >= 120 && desc.length <= 155, "Longueur de la meta description", `${desc.length} caractères (120 à 155)`);
check(h1.length === 1, "Un seul H1", h1.join(" / "));
check(!!art, "Contenu du guide trouvé", art ? "" : 'balise <article class="guide"> absente');
check(words >= 1200, "Longueur", `${words} mots (1 200 minimum, viser au moins le meilleur concurrent)`);
check(h2.length >= 4, "Sections H2", `${h2.length} H2, ${h3} H3`);
check(faqN >= 5 && faqN <= 8, "Questions FAQ (schéma FAQPage)", `${faqN} (5 à 8)`);
const linkDetail = `${internal.length} (5 à 10) : ${Object.entries(groups).map(([k, n]) => `${k} ${n}`).join(", ") || "aucun"}`;
check(internal.length >= 5, "Liens internes", linkDetail);
if (internal.length > 10) note("Beaucoup de liens internes", "normal pour une liste d'entreprises, sinon garder les 10 plus utiles");
check(!!groups.entreprises, "Liens vers des fiches entreprises", `${groups.entreprises || 0}`);
check(external.length >= 1, "Sources externes", `${external.length} lien(s) : ${extHosts.join(", ") || "aucun"}`);
check(extUnsafe.length === 0, 'Liens externes en target="_blank" rel="noopener"', extUnsafe.map((x) => x.href).join(", "));
check(vous === 0, "Pas de vouvoiement (hors modèles de mail)", `${vous} « vous / votre / vos » (vérifier le contexte)`);
check(tu > 0, "Tutoiement", `${tu} occurrence(s)`);
check(imgs.length >= 1 && imgsNoAlt === 0, "Photos avec texte alternatif", `${imgs.length} photo(s), ${imgsNoAlt} sans alt`);
check(!!og, "Image de partage", og ? path.relative(ROOT, og) : `assets/og/guide-${slug}.png absente : lancer npm run og`);
if (!signed) note("Signature des auteurs", `aucune ligne « Par … », auteur JSON-LD : ${authorType}. Remplir SITE.founders (src/config.mjs) avec l'accord de l'utilisateur, sans rien inventer`);
note("Sources officielles", "chaque règle ou montant légal a-t-il son lien et sa date ?");
note("Chiffres", "chaque chiffre issu des témoignages est-il calculé dans le code (pas écrit en dur) ?");

console.log(`\n${title}\n/guides/${slug}  ·  ${path.relative(ROOT, file)}\n`);
console.log(rows.join("\n"));
console.log("\nStructure H2 :\n" + h2.map((t, i) => `  ${i + 1}. ${t}`).join("\n"));
const bad = rows.filter((r) => r.startsWith("À CORRIGER")).length;
console.log(`\n${bad ? bad + " point(s) à corriger." : "Tout est conforme. Reste la relecture humaine."}`);
process.exit(bad ? 2 : 0);
