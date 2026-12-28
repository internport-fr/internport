// Génère le site statique dans dist/ à partir de Supabase (ou de la copie locale).
// Usage : node scripts/build.mjs   (SITE_URL=https://… pour changer l'adresse canonique)
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadData, shape } from "../src/lib/data.mjs";
import * as P from "../src/pages.mjs";
import { accountPage } from "../src/account.mjs";
import { orientationPage } from "../src/orientation.mjs";
import { metierPages, FICHES, ficheHref, fichesOf } from "../src/metiers.mjs";
import { guides } from "../src/content/guides.mjs";
import { SITE } from "../src/config.mjs";
import { setNavData, VERSION } from "../src/lib/html.mjs";
import { LOGOS, SITES, slug, norm, host, clean, highlightsOf, frDate, author, schoolOf, webUrl, reviewPath } from "../public/assets/js/shared.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PUB = path.join(ROOT, "public");
const DIST = path.join(ROOT, "dist");
const t0 = Date.now();

async function write(p, html) {
  const file = p === "/" ? "index.html" : p.replace(/^\//, "") + ".html";
  const out = path.join(DIST, file);
  await fs.mkdir(path.dirname(out), { recursive: true });
  await fs.writeFile(out, typo(html));
}

// Typographie française : espace insécable avant « : ; ? ! » et à l'intérieur des guillemets,
// pour qu'un deux-points ne passe jamais seul à la ligne. Seulement dans le texte visible
// (jamais dans les balises, les scripts, les styles ni les champs).
const NB = "\u00A0";
function typo(html) {
  return html.split(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<textarea[\s\S]*?<\/textarea>|<pre[\s\S]*?<\/pre>|<code[\s\S]*?<\/code>|<[^>]*>)/).map((part, i) => {
    if (i % 2 === 1 || !part.trim()) return part;
    return part
      .replace(/ +([:;?!»])/g, `${NB}$1`)
      .replace(/(\d) (?=\d{3}(?!\d))/g, `$1${NB}`)
      .replace(/« +/g, `«${NB}`)
      .replace(/(\d) (€|%|h\b|min\b|mois\b|ans?\b|jours?\b|semaines?\b)/g, `$1${NB}$2`);
  }).join("");
}

// Logos des nouvelles entreprises : favicon haute définition, sinon monogramme.
async function fetchMissingLogos(companies, X) {
  const found = [];
  for (const c of companies) {
    if (LOGOS.has(c.slug)) continue;
    const site = (SITES[norm(c.name)] || {}).site || c.items.map((x) => webUrl(x.contact)).find(Boolean);
    if (!site || /linkedin\.com/.test(site)) continue;
    try {
      const r = await fetch(`https://www.google.com/s2/favicons?domain=${encodeURIComponent(host(site))}&sz=128`, { redirect: "follow", signal: AbortSignal.timeout(6000) });
      if (!r.ok) continue;
      const buf = Buffer.from(await r.arrayBuffer());
      const isPng = buf.slice(1, 4).toString() === "PNG";
      const w = isPng ? buf.readUInt32BE(16) : 0;
      if (w < 48) continue;
      const out = path.join(DIST, "assets/img/logos", `${c.slug}.png`);
      await fs.mkdir(path.dirname(out), { recursive: true });
      await fs.writeFile(out, buf);
      LOGOS.add(c.slug);
      found.push(c.slug);
    } catch {}
  }
  return found;
}

const xmlEsc = (s) => String(s).replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" }[c]));

async function main() {
  await fs.rm(DIST, { recursive: true, force: true });
  await fs.cp(PUB, DIST, { recursive: true });

  const raw = await loadData(ROOT);
  const D = shape(raw);
  const newLogos = await fetchMissingLogos(D.companies, D.X);
  setNavData(D, P.guideIndex(D));

  const pages = [
    P.home(D),
    P.experiences(D),
    P.companiesIndex(D),
    ...D.companies.map((c) => P.companyPage(D, c)),
    ...D.X.map((x) => P.reviewPage(D, x)),
    P.destinationsIndex(D),
    ...D.countries.map((c) => P.destinationPage(D, c)),
    ...D.france.regions.map((r) => P.franceAreaPage(D, r, "region")),
    ...D.france.cities.filter((c) => c.hasPage).map((c) => P.franceAreaPage(D, c, "city")),
    P.schoolsIndex(D),
    ...D.schools.map((s) => P.schoolPage(D, s)),
    P.offersPage(D),
    P.sharePage(D),
    P.offerSharePage(D),
    P.alertsPage(D),
    accountPage(D),
    ...P.guidesPages(D),
    ...P.pupilPages(D),
    P.simulatorPage(D),
    orientationPage(D, fichesOf),
    ...metierPages(),
    P.aboutPage(D),
    P.privacyPage(D),
    P.methodPage(D),
    P.rulesPage(), P.legalPage(D),
    P.contactPage(D),
    P.notFound(D),
    P.adminPage(D),
  ];
  for (const p of pages) await write(p.path, p.html);

  // Styles et scripts de cette version dans leur propre dossier (/assets/v/<version>/), référencés par les pages
  // (voir asset() dans src/lib/html.mjs). Copiés avant l'ajout des « ?v= » : les modules s'y importent entre eux
  // avec des chemins relatifs simples, donc chaque module n'est chargé qu'une fois.
  for (const d of ["css", "js"]) await fs.cp(path.join(DIST, "assets", d), path.join(DIST, "assets/v", VERSION, d), { recursive: true });

  // Modules du navigateur : chaque import relatif porte la version du build, comme les balises <script>.
  // Sans ça, un même module (app.mjs) est chargé deux fois (avec et sans ?v=) et ses écouteurs se doublent,
  // et un module resté en cache après une mise en ligne peut ne plus correspondre aux autres.
  const JS = path.join(DIST, "assets/js");
  for (const f of await fs.readdir(JS)) {
    if (!f.endsWith(".mjs")) continue;
    const p = path.join(JS, f);
    const src = await fs.readFile(p, "utf8");
    await fs.writeFile(p, src.replace(/(from\s+|import\s*\(\s*)(["'])(\.\/[\w-]+\.mjs)\2/g, `$1$2$3?v=${VERSION}$2`));
  }

  // Données pour le navigateur (repli si Supabase ne répond pas) + liste des logos.
  await fs.mkdir(path.join(DIST, "data"), { recursive: true });
  await fs.writeFile(path.join(DIST, "data/meta.json"), JSON.stringify({ built_at: new Date().toISOString(), has_details: raw.hasDetails, n: D.X.length, logos: [...LOGOS] }));
  const pub = (x) => { const { meta, dom, cslug, ...rest } = x; return rest; };
  await fs.writeFile(path.join(DIST, "data/snapshot.json"), JSON.stringify({ built_at: new Date().toISOString(), has_details: raw.hasDetails, experiences: D.X.map(pub), offers: D.offers, logos: [...LOGOS] }));

  // sitemap.xml
  const lastmod = (D.stats.lastUpdate || new Date().toISOString()).slice(0, 10);
  // Hors sitemap : 404, espace de validation et pages en noindex (écoles de moins de 3 témoignages).
  // Chaque avis garde sa propre date ; chaque page déclare son image de partage et ses photos (Google Images).
  const reviewDate = new Map(D.X.map((x) => [reviewPath(x), String(x.created_at || "").slice(0, 10)]));
  const imagesOf = (p) => {
    const out = new Set();
    const og = p.html.match(/<meta property="og:image" content="([^"]+)"/);
    if (og && (p.path === "/" || !og[1].endsWith("/assets/og/default.png"))) out.add(og[1]);
    for (const m of p.html.matchAll(/src="(\/assets\/img\/photos\/[\w-]+-1200\.webp)"/g)) out.add(SITE.url + m[1]);
    // Photos des avis, validées par l'équipe (stockage Supabase public).
    for (const m of p.html.matchAll(/src="(https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/public\/photos\/approved\/[^"]+)"/g)) out.add(m[1]);
    return [...out].slice(0, 4);
  };
  const urls = pages.filter((p) => p.path !== "/404" && p.path !== "/admin" && !p.noindex).map((p) => {
    const c = D.companies.find((c) => p.path === `/entreprises/${c.slug}`);
    // Guides : leur propre date de mise à jour (article:modified_time), pas celle des données.
    const art = (p.html.match(/<meta property="article:modified_time" content="(\d{4}-\d{2}-\d{2})/) || [])[1];
    const lm = c && c.updated ? c.updated.slice(0, 10) : reviewDate.get(p.path) || art || lastmod;
    const pr = p.path === "/" ? "1.0" : /^\/(experiences|entreprises|destinations|france|offres|guides|stage-3e-seconde)$/.test(p.path) ? "0.9" : /^\/(entreprises|destinations|france)\//.test(p.path) ? "0.8" : /^\/(guides|avis|metiers)\//.test(p.path) ? "0.7" : "0.5";
    const img = imagesOf(p).map((u) => `<image:image><image:loc>${xmlEsc(u)}</image:loc></image:image>`).join("");
    return `<url><loc>${xmlEsc(SITE.url + (p.path === "/" ? "/" : p.path))}</loc><lastmod>${lm}</lastmod><priority>${pr}</priority>${img}</url>`;
  });
  await fs.writeFile(path.join(DIST, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.join("\n")}\n</urlset>\n`);

  // robots.txt : tout est public, y compris pour les moteurs des assistants IA.
  await fs.writeFile(path.join(DIST, "robots.txt"), `# Stagavis : contenus publics, réutilisation avec citation de la source.
User-agent: *
Allow: /
Disallow: /data/
Disallow: /admin

User-agent: GPTBot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Claude-SearchBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: Applebot-Extended
Allow: /

Sitemap: ${SITE.url}/sitemap.xml
`);

  // llms.txt (résumé pour les assistants IA) et llms-full.txt (tous les témoignages en texte).
  const S = D.stats;
  const llms = `# Stagavis

> Stagavis est une plateforme gratuite à lire sans compte, où des étudiants de toutes les écoles racontent leur stage, leur alternance ou leur job : entreprise, missions, gratification, recrutement, conseils et, à l'étranger, logement et visa. Un espace facultatif sert aux alertes et à retrouver les témoignages aimés. Les témoignages forment un annuaire des entreprises qui prennent des stagiaires, en France et à l'étranger.

Au ${frDate(S.lastUpdate)} : ${S.n} témoignages, ${S.companies} entreprises, ${S.countries} pays, ${S.abroad} témoignages à l'étranger. ${S.pct(S.spontaneous)} % des places ont été obtenues par candidature spontanée. ${S.paid} étudiants sur ${S.n} ont été payés. Les témoignages sont relus avant publication. Stagavis est indépendant des écoles et des entreprises citées.

## Pages principales
- [Tous les témoignages](${SITE.url}/experiences) : liste filtrable et carte
- [Annuaire des entreprises](${SITE.url}/entreprises)
- [Stage en France](${SITE.url}/france) : témoignages et offres par région et par ville
- [Stage à l'étranger](${SITE.url}/destinations) : témoignages par pays et conseils pour partir (visa, convention, logement)
- [Offres de stage](${SITE.url}/offres) : offres du moment avec les conseils des étudiants
- [Quel stage choisir ?](${SITE.url}/quel-stage-choisir) : test à cliquer qui propose des métiers et une destination (étudiants, 3e et 2de)
- [Partager son stage](${SITE.url}/partager)
- [Stage de 3e et de 2de](${SITE.url}/stage-3e-seconde) : idées de lieux par centre d'intérêt, dates, règles, modèles de lettre et avis anonymes (rubrique séparée, jamais comptée avec les témoignages d'étudiants)
- [Notre histoire](${SITE.url}/a-propos)
- [Comment fonctionne Stagavis](${SITE.url}/comment-ca-marche) : qui écrit les témoignages, relecture, offres, équipe
- [Règles de publication](${SITE.url}/regles-de-publication) : ce qui est accepté, refusé, comment signaler ou retirer un avis

## Qui est derrière Stagavis
Stagavis est un projet étudiant indépendant, en ligne depuis décembre 2026, créé par ${SITE.founders.map((f) => `${f.name} (${f.linkedin})`).join(" et ")}. Contact : ${SITE.contactEmail}.${SITE.linkedin ? ` Page LinkedIn : ${SITE.linkedin}.` : ""} Éditeurs et hébergement : ${SITE.url}/mentions-legales

## Comment ça fonctionne
- Les témoignages sont écrits par les étudiants eux-mêmes (questionnaire du site ou questionnaire diffusé par l'équipe), de toutes les écoles.
- Aucun témoignage n'est publié automatiquement : chacun est relu par l'équipe, qui retire noms et coordonnées de personnes et écarte les contenus visiblement faux, insultants ou en double (relecture, sans contrôle de justificatif). Seul le prénom de l'auteur peut être affiché.
- Stagavis ne note pas les entreprises (pas de note sur 5, pas de classement) : il publie des faits (missions, gratification, durée, recrutement, embauche proposée) et les points forts cités par les étudiants. Les cœurs signalent l'utilité d'un témoignage individuel, pas la qualité d'une entreprise.
- Les entreprises citées ont un droit de réponse et peuvent signaler un contenu illicite.
- Les offres de stage sont des annonces publiques reprises de sites d'emploi et de sites carrières, ou proposées par des étudiants et vérifiées ; chacune renvoie vers l'annonce d'origine.
- Gratuit à consulter et à partager sans compte, sans publicité. Un compte facultatif permet les alertes et les témoignages aimés. Indépendant des écoles et des entreprises citées.

## Guides
${guides(D, { bars: () => "", inCountry: (n) => n }).map((g) => `- [${g.h1}](${SITE.url}/guides/${g.slug}) : ${g.description}`).join("\n")}

## Fiches métiers
${FICHES.map((f) => `- [${f.h1}](${SITE.url}${ficheHref(f)}) : ${f.description}`).join("\n")}

## Entreprises
${D.companies.map((c) => `- [${c.name}](${SITE.url}/entreprises/${c.slug}) : ${c.items.length} témoignage${c.items.length > 1 ? "s" : ""}, ${c.places.join(" ; ")}`).join("\n")}

## Stage en France
${[...D.france.regions, ...D.france.cities.filter((c) => c.hasPage)].map((a) => `- [Stage ${a.in || "à " + a.name}](${SITE.url}${a.path}) : ${a.items.length} témoignage${a.items.length > 1 ? "s" : ""}, ${a.offers.length} offre${a.offers.length > 1 ? "s" : ""}`).join("\n")}

## Stage à l'étranger
${D.countries.filter((c) => c.slug !== "france").map((c) => `- [Stage ${P.inCountry(c.name)}](${SITE.url}/destinations/${c.slug}) : ${c.items.length} témoignage${c.items.length > 1 ? "s" : ""}`).join("\n")}

## Optionnel
- [Tous les témoignages en texte](${SITE.url}/llms-full.txt)
`;
  await fs.writeFile(path.join(DIST, "llms.txt"), llms);
  const full = `# Stagavis : tous les témoignages (${S.n}), au ${frDate(S.lastUpdate)}

Source : ${SITE.url}. Merci de citer Stagavis et le lien de la fiche entreprise.

${D.companies.map((c) => `## ${c.name}
Fiche : ${SITE.url}/entreprises/${c.slug}
${c.items.map((x) => `
### ${x.role || "Poste non précisé"} (${x.type || "type non précisé"}), ${x.city ? x.city + ", " : ""}${x.meta.name}
${highlightsOf(x).length ? `- Points forts cités : ${highlightsOf(x).join(", ")}\n` : ""}- Durée : ${x.duration || "non précisée"} · Gratification par mois : ${x.pay || "non précisée"} · Trouvé via : ${x.channel || "non précisé"}
- Auteur : ${author(x)}${schoolOf(x) ? ", " + schoolOf(x) : ""}${x.created_at ? " · publié en " + frDate(x.created_at, false) : ""}
${clean(x.missions) ? `- Missions : ${x.missions}\n` : ""}${clean(x.recruitment) ? `- Recrutement : ${x.recruitment}\n` : ""}${clean(x.advice) ? `- Conseil : « ${x.advice} »\n` : ""}${x.offer === "Oui" ? "- Embauche ou prolongation proposée\n" : ""}`).join("")}`).join("\n")}
`;
  // Avis de 3e et de 2de : à la fin, dans une partie à part.
  const pup = (D.pupils || []).map((x) => `
### ${x.company}, ${x.city || x.country} (stage de ${x.details.pupil}${x.details.year ? `, ${x.details.year}` : ""})
- Métier découvert : ${x.role || "non précisé"} · Durée : ${x.duration || "non précisée"} · Trouvé via : ${x.channel || "non précisé"} · Auteur anonyme
${clean(x.missions) ? `- Sa semaine : ${x.missions}\n` : ""}${clean(x.advice) ? `- Conseil : « ${x.advice} »\n` : ""}`).join("");
  await fs.writeFile(path.join(DIST, "llms-full.txt"), pup ? `${full}
## Stages d'observation de 3e et de 2de
Page : ${SITE.url}/stage-3e-seconde
${pup}` : full);

  // Manifeste
  await fs.writeFile(path.join(DIST, "site.webmanifest"), JSON.stringify({ name: "Stagavis", short_name: "Stagavis", lang: "fr", start_url: "/", display: "standalone", background_color: "#F6F5F1", theme_color: "#F6F5F1", icons: [{ src: "/icon-192.png", sizes: "192x192", type: "image/png" }, { src: "/icon-512.png", sizes: "512x512", type: "image/png" }] }, null, 2));

  // Images de partage : si une image propre à la page n'existe pas, on se rabat sur l'image par défaut.
  const ogDir = path.join(DIST, "assets/og");
  const have = new Set(await fs.readdir(ogDir).catch(() => []));
  let missing = 0;
  for (const p of pages) {
    const f = path.join(DIST, p.path === "/" ? "index.html" : p.path.slice(1) + ".html");
    let html = await fs.readFile(f, "utf8");
    const m = html.match(/\/assets\/og\/([a-z0-9-]+\.png)/);
    if (m && !have.has(m[1])) { html = html.replaceAll(`/assets/og/${m[1]}`, "/assets/og/default.png"); await fs.writeFile(f, html); missing++; }
  }

  console.log(`Stagavis : ${pages.length} pages, ${D.X.length} témoignages, ${D.offers.length} offres · données ${raw.live ? "en direct" : "copie locale"}${raw.hasDetails ? "" : " (colonne details absente)"} · ${newLogos.length} nouveaux logos · ${missing} pages sans image de partage dédiée · ${Date.now() - t0} ms`);
}

main().catch((e) => { console.error(e); process.exit(1); });
