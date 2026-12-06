// Gabarit commun : <head>, en-tête, pied de page, petits composants.
import { esc } from "../../public/assets/js/shared.mjs";
import { SITE, PHOTOS } from "../config.mjs";

export const abs = (p) => SITE.url + (p === "/" ? "" : p);
const VERSION = Date.now().toString(36);

export const NAV = [
  ["/experiences", "Témoignages"],
  ["/entreprises", "Entreprises"],
  ["/destinations", "Destinations"],
  ["/offres", "Offres"],
  ["/guides", "Guides"],
];

export const MARK = `<svg class="mark" viewBox="0 0 40 28" width="34" height="24" aria-hidden="true"><path d="M4 2h32a2 2 0 0 1 2 2v6.2a3.8 3.8 0 0 0 0 7.6V24a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6.2a3.8 3.8 0 0 0 0-7.6V4a2 2 0 0 1 2-2z" fill="var(--signal)"/><path d="M27 6.5v15" stroke="var(--ink)" stroke-width="1.6" stroke-dasharray="2 2.4"/><path d="M9 18.5l5-9 5 9" fill="none" stroke="var(--ink)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/></svg>`;

export function photo(key, { sizes = "100vw", eager = false, cls = "", alt } = {}) {
  const p = PHOTOS[key];
  if (!p) return "";
  const h = Math.round((1200 * p.h) / p.w);
  return `<img class="${cls}" src="/assets/img/photos/${key}-1200.webp" srcset="/assets/img/photos/${key}-640.webp 640w, /assets/img/photos/${key}-1200.webp 1200w, /assets/img/photos/${key}-1800.webp 1800w" sizes="${sizes}" width="1200" height="${h}" alt="${esc(alt ?? p.alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;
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

export function faq(items, { h = 2, title = "Questions fréquentes", id = "faq" } = {}) {
  if (!items.length) return "";
  return `<section class="section faq" id="${id}" aria-labelledby="${id}-h"><div class="wrap faq__grid">
  <div><h${h} class="h2" id="${id}-h">${title}</h${h}></div>
  <div class="faq__list">${items
    .map(([q, a]) => `<details class="qa"><summary><span>${esc(q)}</span><span class="qa__i" aria-hidden="true"></span></summary><div class="qa__a"><p>${a}</p></div></details>`)
    .join("")}</div></div></section>`;
}
export const faqLd = (items) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: items.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a.replace(/<[^>]+>/g, "") } })),
});

function header(path) {
  const cur = (u) => (path === u || path.startsWith(u + "/") ? ' aria-current="page"' : "");
  return `<a class="skip" href="#contenu">Aller au contenu</a>
<header class="top" data-top>
  <div class="wrap top__in">
    <a class="brand" href="/" aria-label="Internport, accueil">${MARK}<span>internport</span></a>
    <nav class="nav" aria-label="Navigation principale">
      <ul class="nav__list">${NAV.map(([u, l]) => `<li><a href="${u}"${cur(u)}>${l}</a></li>`).join("")}</ul>
    </nav>
    <a class="btn btn--signal btn--s top__cta" href="/partager">Partager mon stage</a>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu" data-menu><span class="sr">Menu</span><span class="menu-btn__bars" aria-hidden="true"></span></button>
  </div>
  <div class="menu" id="menu" hidden>
    <div class="wrap">
      <ul>${NAV.map(([u, l]) => `<li><a href="${u}"${cur(u)}>${l}</a></li>`).join("")}<li><a href="/a-propos"${cur("/a-propos")}>Notre histoire</a></li></ul>
      <a class="btn btn--signal btn--block" href="/partager">Partager mon stage</a>
    </div>
  </div>
</header>`;
}

function footer({ close = true } = {}) {
  const credits = [...new Set(Object.values(PHOTOS).map((p) => p.by))];
  return `${close ? `<section class="close" aria-labelledby="close-h"><div class="wrap close__in">
  <h2 class="close__t" id="close-h">Ton stage peut éviter une galère à quelqu'un.</h2>
  <div class="close__side"><p>Trois minutes, ton prénom si tu veux, et ton récit aide la promo suivante à choisir. Chaque témoignage est relu avant d'être publié.</p>
  <a class="btn btn--signal" href="/partager">Partager mon stage</a></div>
</div></section>` : ""}
<footer class="foot">
  <div class="wrap">
    <div class="foot__grid">
      <div class="foot__brand"><a class="brand brand--light" href="/" aria-label="Internport, accueil">${MARK}<span>internport</span></a>
        <p>Les stages racontés par ceux qui y sont passés. Gratuit, sans compte, pour toutes les écoles.</p></div>
      <nav aria-label="Explorer"><p class="foot__h">Explorer</p><ul>
        <li><a href="/experiences">Tous les témoignages</a></li><li><a href="/entreprises">Annuaire des entreprises</a></li><li><a href="/destinations">Destinations</a></li><li><a href="/ecoles">Écoles</a></li><li><a href="/offres">Offres de stage</a></li></ul></nav>
      <nav aria-label="Guides"><p class="foot__h">Guides</p><ul>
        <li><a href="/guides/stage-a-l-etranger">Stage à l'étranger</a></li><li><a href="/guides/gratification-de-stage">Gratification de stage</a></li><li><a href="/guides/candidature-spontanee">Candidature spontanée</a></li></ul></nav>
      <nav aria-label="Internport"><p class="foot__h">Internport</p><ul>
        <li><a href="/partager">Partager mon stage</a></li><li><a href="/a-propos">Notre histoire</a></li><li><a href="/confidentialite">Confidentialité</a></li><li><a href="/mentions-legales">Mentions légales</a></li>${SITE.contactEmail ? `<li><a href="mailto:${esc(SITE.contactEmail)}">Nous écrire</a></li>` : ""}</ul></nav>
    </div>
    <p class="foot__fine">Internport est indépendant des écoles et des entreprises citées. Chaque témoignage est l'avis personnel de son auteur. Photos : ${credits.map(esc).join(", ")} sur <a href="https://unsplash.com" rel="noopener">Unsplash</a>. Logos : propriété de leurs entreprises.</p>
  </div>
</footer>`;
}

/**
 * Page complète.
 * o : { path, title, description, body, jsonld = [], scripts = [], og, ogImage, type, noindex, close, preload, main = true }
 */
export function page(o) {
  const url = abs(o.path);
  const ogImage = abs(o.ogImage || "/assets/og/default.png");
  const ld = (o.jsonld || []).filter(Boolean).map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, "\\u003c")}</script>`).join("\n");
  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.description)}">
<link rel="canonical" href="${url}">
<meta name="robots" content="${o.noindex ? "noindex,follow" : "index,follow,max-image-preview:large,max-snippet:-1"}">
<meta property="og:type" content="${o.type || "website"}">
<meta property="og:site_name" content="Internport">
<meta property="og:locale" content="fr_FR">
<meta property="og:title" content="${esc(o.ogTitle || o.title)}">
<meta property="og:description" content="${esc(o.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${ogImage}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#F6F5F1">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="alternate" type="text/plain" title="Résumé pour les IA" href="/llms.txt">
<link rel="preload" href="/assets/fonts/newsreader-wght.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/schibsted-wght.woff2" as="font" type="font/woff2" crossorigin>
${o.preload || ""}
<link rel="stylesheet" href="/assets/css/site.css?v=${VERSION}">
${ld}
</head>
<body${o.bodyClass ? ` class="${o.bodyClass}"` : ""}>
${header(o.path)}
<main id="contenu">
${o.body}
</main>
${footer({ close: o.close !== false })}
<div class="toast" role="status" aria-live="polite" data-toast></div>
<script type="module" src="/assets/js/app.mjs?v=${VERSION}"></script>
${(o.scripts || []).map((s) => `<script type="module" src="${s}?v=${VERSION}"></script>`).join("\n")}
</body>
</html>`;
}
