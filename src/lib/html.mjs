// Gabarit commun : <head>, en-tête, pied de page, petits composants.
import { esc } from "../../public/assets/js/shared.mjs";
import { SITE, PHOTOS, OG_PAGES, photoUrl, photoSrcset } from "../config.mjs";

export const abs = (p) => /^https?:\/\//i.test(String(p)) ? String(p) : SITE.url + (p === "/" ? "" : p);
export const VERSION = Date.now().toString(36);
// Styles et scripts servis depuis un dossier propre à chaque mise en ligne (/assets/v/<version>/…).
// Un « ?v= » ne suffit pas : le cache de Vercel ignore ce paramètre et pouvait renvoyer l'ancien fichier
// sous la nouvelle adresse (gardé ensuite un an par le navigateur). Un nouveau chemin ne peut pas être périmé.
export const asset = (p) => p.replace(/^\/assets\/(css|js)\//, `/assets/v/${VERSION}/$1/`);

// Petites icônes au trait (24 × 24, couleur du texte) : tableau des départs, thèmes des guides.
const svg = (d) => `<svg class="ic2" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">${d}</svg>`;
export const IC = {
  building: svg('<path d="M3.5 20.5h17M6 20.5V5a1 1 0 0 1 1-1h7.5a1 1 0 0 1 1 1v15.5M15.5 9.5H18a1 1 0 0 1 1 1v10M9 8h3.5M9 11.5h3.5M9 15h3.5"/>'),
  plane: svg('<path d="M20.5 14.6v-1.8l-7.3-4.6V4.1a1.2 1.2 0 0 0-2.4 0v4.1l-7.3 4.6v1.8l7.3-2.2v4.9l-2 1.5v1.6l3.2-.9 3.2.9v-1.6l-2-1.5v-4.9z"/>'),
  map: svg('<path d="M9 4.5 3.5 6.5v13l5.5-2 6 2 5.5-2v-13l-5.5 2-6-2zM9 4.5v13M15 6.5v13"/>'),
  case: svg('<rect x="3.5" y="7.5" width="17" height="12" rx="2"/><path d="M9 7.5V6a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 6v1.5M3.5 12.5h17"/>'),
  book: svg('<path d="M12 6.5C10.2 5.2 7.7 4.5 4.5 4.5v13c3.2 0 5.7.7 7.5 2 1.8-1.3 4.3-2 7.5-2v-13c-3.2 0-5.7.7-7.5 2zM12 6.5v13"/>'),
  pen: svg('<path d="m4 20 1-4.5L15.5 5a2.1 2.1 0 0 1 3 3L8 18.5zM13.5 7l3 3"/>'),
  mail: svg('<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="m4 7 8 6 8-6"/>'),
  coins: svg('<ellipse cx="9" cy="7" rx="5.5" ry="2.5"/><path d="M3.5 7v4c0 1.4 2.5 2.5 5.5 2.5s5.5-1.1 5.5-2.5V7M3.5 11v4c0 1.4 2.5 2.5 5.5 2.5 1 0 1.9-.1 2.7-.3"/><ellipse cx="16" cy="15" rx="4.5" ry="2"/><path d="M11.5 15v3c0 1.1 2 2 4.5 2s4.5-.9 4.5-2v-3"/>'),
  all: svg('<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>'),
  globe: svg('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.3 2.4 3.4 5.2 3.4 8.5s-1.1 6.1-3.4 8.5c-2.3-2.4-3.4-5.2-3.4-8.5S9.7 5.9 12 3.5z"/>'),
  pupil: svg('<path d="M7 8.5V7a5 5 0 0 1 10 0v1.5M5.5 20.5v-8a4 4 0 0 1 4-4h5a4 4 0 0 1 4 4v8zM8.5 20.5v-5h7v5M10 12h4"/>'),
  compass: svg('<circle cx="12" cy="12" r="8.5"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>'),
  user: svg('<circle cx="12" cy="8.6" r="3.7"/><path d="M4.9 20a7.1 7.1 0 0 1 14.2 0"/>'),
  search: svg('<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>'),
};

// Les trois rubriques du site, avec leurs sous-menus. Rempli par le générateur (chiffres réels).
// Thèmes des guides : chacun a son icône (filtres de /guides, menu).
export const GUIDE_CATS = [
  { id: "partir-a-l-etranger", label: "Partir à l'étranger", desc: "Trouver, signer, s'installer", icon: "plane" },
  { id: "candidater", label: "Candidater", desc: "Candidature spontanée, relance, entretien", icon: "mail" },
  { id: "organiser-son-stage", label: "Organiser son stage", desc: "Convention et démarches", icon: "case" },
  { id: "gratification-et-budget", label: "Gratification et budget", desc: "Ce que la loi prévoit, ce que touchent les étudiants", icon: "coins" },
  { id: "3e-et-2de", label: "3e et 2de", desc: "Stage d'observation, lettre, rapport", icon: "pupil" },
];
let RUB = null;
// guideList : [{ slug, cat }]. Une rubrique qui ne compte qu'un guide renvoie directement vers lui
// (lien utile pour Google), sinon vers sa section de /guides.
export function setNavData(D, guideList = []) {
  const { stats, offers } = D;
  const zone = (z) => offers.filter((o) => o.zone === z).length;
  const abroadN = D.countries ? D.countries.filter((c) => c.slug !== "france").length : stats.countries;
  const pupilGuides = guideList.filter((g) => g.cat === "3e-et-2de").map((g) => `/guides/${g.slug}`);
  const catHref = (c) => {
    const gs = guideList.filter((g) => g.cat === c.id);
    return gs.length === 1 ? `/guides/${gs[0].slug}` : `/guides#${c.id}`;
  };
  RUB = [
    { id: "avis", label: "Avis de stage", href: "/experiences", match: ["/experiences", "/entreprises", "/destinations", "/france", "/ecoles"], items: [
      ["/experiences", "Tous les témoignages", `${stats.n} récits, avec filtres et carte`],
      ["/entreprises", "Entreprises", `L'annuaire de ${stats.companies} entreprises`],
      ["/france", "Stage en France", "Par région et par ville"],
      ["/destinations", "Stage à l'étranger", `${abroadN} pays et l'essentiel pour partir`],
      ["/ecoles", "Écoles", "Où partent les étudiants de chaque école"],
      ["/alertes", "Alertes stage", "Offres et témoignages selon tes critères"],
    ] },
    { id: "offres", label: "Offres", href: "/offres", match: ["/offres", "/partager-une-offre"], items: [
      ["/offres", "Toutes les offres", `${offers.length} offres du moment`],
      ...["Pays basque & Landes", "Bordeaux & Nouvelle-Aquitaine", "Béarn & Bigorre", "Étranger"].map((z) => [`/offres?zone=${encodeURIComponent(z)}`, z, `${zone(z)} offre${zone(z) > 1 ? "s" : ""}`]),
      ["/partager-une-offre", "Publier une offre", "Gratuit, vérifiée avant publication"],
    ] },
    { id: "guides", label: "Guides", href: "/guides", match: ["/guides", "/simulateur-gratification-stage", "/quel-stage-choisir"], items: [
      ["/guides", "Tous les guides", "Des méthodes tirées des témoignages", "book"],
      ["/quel-stage-choisir", "Quel stage choisir ?", "Le test : métiers et destination", "compass"],
      ...GUIDE_CATS.filter((c) => c.id !== "3e-et-2de").map((c) => [catHref(c), c.label, c.desc, c.icon]),
      ["/guides#par-pays", "Guides par pays", "Visa, convention, logement", "globe"],
      ["/simulateur-gratification-stage", "Simulateur de gratification", "Ton montant mois par mois", "coins"],
    ] },
    // Rubrique à part : le public et les règles sont différents. `pages` : ses guides, à ne pas surligner dans « Guides ».
    { id: "eleves", label: "3e et 2de", href: "/stage-3e-seconde", match: ["/stage-3e-seconde"], pages: pupilGuides, items: [
      ["/stage-3e-seconde", "Trouver une idée de stage", "Des lieux selon ce que tu aimes", "pupil"],
      ["/quel-stage-choisir#p=eleve", "Quel stage de 3e ou de 2de choisir ?", "Le test, à cliquer", "compass"],
      ["/guides/stage-de-3e", "Stage de 3e", "5 jours, aux dates du collège", "case"],
      ["/guides/stage-de-seconde", "Stage de seconde", "2 semaines en juin", "case"],
      ["/guides/lettre-motivation-stage-3e-seconde", "Lettre et mail", "Des modèles à adapter", "mail"],
      ["/guides/rapport-de-stage-3e", "Rapport et oral", "Le plan, avec des exemples", "book"],
      ["/stage-3e-seconde/raconter", "Raconter mon stage", "Anonyme, sans compte", "pen"],
    ] },
  ];
}
const rubriques = () => RUB || [];
// Menu du téléphone : une icône par rubrique, les pages de la rubrique se déplient au toucher.
const MENU_IC = { avis: "building", offres: "case", guides: "book", eleves: "pupil" };

export const MARK = `<svg class="mark" viewBox="0 0 40 28" width="34" height="24" aria-hidden="true"><path d="M4 2h32a2 2 0 0 1 2 2v6.2a3.8 3.8 0 0 0 0 7.6V24a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6.2a3.8 3.8 0 0 0 0-7.6V4a2 2 0 0 1 2-2z" fill="var(--signal)"/><path d="M27 6.5v15" stroke="var(--ink)" stroke-width="1.6" stroke-dasharray="2 2.4"/><path d="M9 18.5l5-9 5 9" fill="none" stroke="var(--ink)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/></svg>`;

export function photo(key, { sizes = "100vw", eager = false, cls = "", alt } = {}) {
  const p = PHOTOS[key];
  if (!p) return "";
  const h = Math.round((1200 * p.h) / p.w);
  return `<img class="${cls}" src="${photoUrl(key, 1200)}" srcset="${photoSrcset(key)}" sizes="${sizes}" width="1200" height="${h}" alt="${esc(alt ?? p.alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;
}

export function crumbs(items) {
  // items : [[url, label], ...] ; le dernier est la page courante
  return `<nav class="crumbs" aria-label="Fil d'Ariane"><ol>${items
    .map(([u, l], i) => (i === items.length - 1 ? `<li><span aria-current="page">${esc(l)}</span></li>` : `<li><a href="${u}">${esc(l)}</a></li>`))
    .join("")}</ol></nav>`;
}
export const crumbsLd = (items) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map(([u, l], i) => ({ "@type": "ListItem", position: i + 1, name: l, item: abs(u) })),
});

export function faq(items, { h = 2, title = "Questions fréquentes", id = "faq", cls = "" } = {}) {
  if (!items.length) return "";
  return `<section class="section faq${cls ? " " + cls : ""}" id="${id}" aria-labelledby="${id}-h"><div class="wrap faq__grid">
  <div><h${h} class="h2" id="${id}-h">${title}</h${h}></div>
  <div class="faq__list">${items
    .map(([q, a]) => `<details class="qa"><summary><span>${esc(q)}</span><span class="qa__i" aria-hidden="true"></span></summary><div class="qa__a"><p>${a.replace(/\s{2,}/g, " ").trim()}</p></div></details>`)
    .join("")}</div></div></section>`;
}
export const faqLd = (items) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: items.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a.replace(/<[^>]+>/g, "").replace(/\s{2,}/g, " ").trim() } })),
});

function header(path) {
  const own = rubriques().find((r) => (r.pages || []).includes(path));
  const inR = (r) => (own ? r === own : r.match.some((u) => path === u || path.startsWith(u + "/")));
  // Dans la rubrique « 3e et 2de », le bouton orange mène à son questionnaire, pas à celui des étudiants.
  const eleves = rubriques().find((r) => r.id === "eleves");
  const share = eleves && inR(eleves) ? "/stage-3e-seconde/raconter" : "/partager";
  const cur = (u) => (path === u ? ' aria-current="page"' : "");
  return `<a class="skip" href="#contenu">Aller au contenu</a>
<header class="top" data-top>
  <div class="wrap top__in">
    <a class="brand" href="/" aria-label="Stagavis, accueil">${MARK}<span>Stagavis</span></a>
    <nav class="nav" aria-label="Navigation principale">
      <ul class="nav__list">${rubriques().map((r) => `<li class="nav__item${inR(r) ? " is-current" : ""}" data-dd>
        <a class="nav__top" href="${r.href}"${inR(r) ? ' aria-current="true"' : ""}>${r.label}</a>
        <button class="nav__chev" type="button" aria-expanded="false" aria-controls="dd-${r.id}"><span class="sr">Sous-menu ${r.label}</span></button>
        <div class="dd" id="dd-${r.id}"><ul>${r.items.map(([u, l, d, ic]) => `<li><a href="${u}"${cur(u)}${ic ? ' class="dd__ic"' : ""}>${ic ? IC[ic] : ""}<b>${esc(l)}</b><small>${esc(d)}</small></a></li>`).join("")}</ul></div>
      </li>`).join("")}</ul>
    </nav>
    <a class="btn btn--signal btn--s top__cta" href="${share}">Partager mon stage</a>
    <a class="btn btn--signal btn--s top__share" href="${share}">Partager<span class="top__share-x"> mon stage</span></a>
    <div class="me" data-me><a class="me__btn" href="/compte" title="Mon compte" data-me-btn${cur("/compte")}><span class="me__av" data-me-av><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.6" r="3.7"/><path d="M4.9 20a7.1 7.1 0 0 1 14.2 0"/></svg></span><span class="sr" data-me-label>Mon compte : se connecter ou créer un espace</span><b class="top__badge me__badge" data-acc-badge hidden></b></a></div>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu" data-menu><span class="sr">Menu</span><span class="menu-btn__bars" aria-hidden="true"></span></button>
  </div>
</header>
<div class="menu" id="menu" hidden>
    <div class="wrap">
      <nav aria-label="Menu">
      ${rubriques().map((r) => `<details class="menu__r" name="menu"${inR(r) ? " open" : ""}><summary>${IC[MENU_IC[r.id]] || ""}<span>${r.label}</span></summary><ul>${r.items.map(([u, l]) => `<li><a href="${u}"${cur(u)}>${esc(l)}</a></li>`).join("")}</ul></details>`).join("")}
      <a class="menu__acc" href="/compte"${cur("/compte")}>${IC.user}<span>Mon compte</span><b class="top__badge" data-acc-badge hidden></b></a>
      </nav>
      <a class="btn btn--signal btn--block" href="${share}">Partager mon stage</a>
      <ul class="menu__more"><li><a href="/a-propos"${cur("/a-propos")}>Notre histoire</a></li><li><a href="/comment-ca-marche"${cur("/comment-ca-marche")}>Comment ça marche</a></li><li><a href="/contact"${cur("/contact")}>Contact</a></li></ul>
    </div>
</div>`;
}

function footer({ close = true } = {}) {
  const credits = [...new Set(Object.values(PHOTOS).map((p) => p.by))];
  return `${close ? `<section class="close grain" aria-labelledby="close-h"><div class="wrap close__in">
  <h2 class="close__t" id="close-h">Ton stage peut éviter une galère à quelqu'un.</h2>
  <div class="close__side"><p>Cinq minutes, ton prénom si tu veux, et ton récit aide la promo suivante à choisir. Chaque témoignage est relu avant d'être publié.</p>
  <div class="close__btns"><a class="btn btn--signal" href="/partager">Partager mon stage</a><a class="btn btn--ghost" href="/partager-une-offre">Publier une offre</a></div></div>
</div></section>` : ""}
<footer class="foot dust">
  <div class="wrap">
    <div class="foot__grid">
      <div class="foot__brand"><a class="brand brand--light" href="/" aria-label="Stagavis, accueil">${MARK}<span>Stagavis</span></a>
        <p>Les stages racontés par ceux qui y sont passés, pour toutes les écoles.</p></div>
      ${rubriques().map((r) => `<nav aria-label="${r.label}"><p class="foot__h">${r.label}</p><ul>${r.items.map(([u, l]) => `<li><a href="${u}">${esc(l)}</a></li>`).join("")}</ul></nav>`).join("")}
      <nav aria-label="Stagavis"><p class="foot__h">Stagavis</p><ul>
        <li><a href="/partager">Partager mon stage</a></li><li><a href="/a-propos">Notre histoire</a></li><li><a href="/comment-ca-marche">Comment ça marche</a></li><li><a href="/regles-de-publication">Règles de publication</a></li><li><a href="/confidentialite">Confidentialité</a></li><li><a href="/mentions-legales">Mentions légales</a></li><li><a href="/contact">Contact</a></li>${SITE.linkedin ? `<li><a href="${SITE.linkedin}" target="_blank" rel="noopener me">LinkedIn</a></li>` : ""}</ul></nav>
    </div>
    <p class="foot__fine">Stagavis est indépendant des écoles et des entreprises citées. Chaque témoignage est l'avis personnel de son auteur. Photos : <span class="foot__by">${credits.map(esc).join(", ")} sur </span><a href="https://unsplash.com" rel="noopener">Unsplash</a><span class="foot__cred"> (<a href="/mentions-legales">crédits et mentions légales</a>)</span>. Logos : propriété de leurs entreprises.</p>
  </div>
</footer>`;
}

/**
 * Page complète.
 * o : { path, title, description, body, jsonld = [], scripts = [], og, ogImage, type, noindex, close, preload, main = true }
 */
// Google coupe les titres vers 60 caractères et les descriptions vers 160 :
// au-delà, on retire « | Stagavis » du titre et on coupe la description entre deux mots.
export const fitTitle = (t) => (t.length > 60 && t.endsWith(" | Stagavis") ? t.slice(0, -11) : t);
export const fitDesc = (d) => (d && d.length > 160 ? d.slice(0, 158).replace(/[\s,;:.(–-]+\S*$/, "").replace(/[\s,;:(–-]+$/, "") + "…" : d);

export function page(o) {
  o = { ...o, title: fitTitle(o.title), description: fitDesc(o.description) };
  const url = abs(o.path);
  const rub = o.path.split("/")[1];
  const ogImage = abs(o.ogImage || (OG_PAGES[rub] ? `/assets/og/page-${rub}.png` : "/assets/og/default.png"));
  const ld =(o.jsonld || []).filter(Boolean).map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, "\\u003c")}</script>`).join("\n");
  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="msvalidate.01" content="BB603C91813AA2498706AF944A03D507">
<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.description)}">
<link rel="canonical" href="${url}">
<meta name="robots" content="${o.noindex ? "noindex,follow" : "index,follow,max-image-preview:large,max-snippet:-1"}">
<meta property="og:type" content="${o.type || "website"}">
<meta property="og:site_name" content="Stagavis">
<meta property="og:locale" content="fr_FR">
<meta property="og:title" content="${esc(o.ogTitle || o.title)}">
<meta property="og:description" content="${esc(o.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${ogImage}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(o.ogImageAlt || o.ogTitle || o.title)}">
${o.published ? `<meta property="article:published_time" content="${esc(o.published)}">\n` : ""}${o.modified ? `<meta property="article:modified_time" content="${esc(o.modified)}">\n` : ""}<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(o.ogTitle || o.title)}">
<meta name="twitter:description" content="${esc(o.description)}">
<meta name="twitter:image" content="${ogImage}">
<meta name="twitter:image:alt" content="${esc(o.ogImageAlt || o.ogTitle || o.title)}">
<meta name="theme-color" content="#F6F5F1">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-96.png" sizes="96x96" type="image/png">
<link rel="icon" href="/favicon-48.png" sizes="48x48" type="image/png">
<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">
<link rel="icon" href="/icon-192.png" sizes="192x192" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="sitemap" type="application/xml" title="Plan du site" href="/sitemap.xml">
<link rel="alternate" type="text/plain" title="Résumé pour les IA" href="/llms.txt">
<link rel="preload" href="/assets/fonts/schibsted-wght.woff2" as="font" type="font/woff2" crossorigin>
${o.preload || ""}
<link rel="stylesheet" href="${asset("/assets/css/site.css")}">
${SITE.vercelAnalytics ? `<script>window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};</script><script defer src="/_vercel/insights/script.js"></script>` : ""}
${SITE.umamiId ? `<script defer src="https://cloud.umami.is/script.js" data-website-id="${esc(SITE.umamiId)}" data-domains="${new URL(SITE.url).hostname}"></script>` : ""}
${ld}
</head>
<body${o.bodyClass ? ` class="${o.bodyClass}"` : ""}>
${header(o.path)}
<main id="contenu">
${o.body}
</main>
${footer({ close: o.close !== false })}
<div class="toast" role="status" aria-live="polite" data-toast></div>
<script type="module" src="${asset("/assets/js/app.mjs")}"></script>
${(o.scripts || []).map((s) => `<script type="module" src="${asset(s)}"></script>`).join("\n")}
</body>
</html>`;
}
