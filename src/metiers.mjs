// Fiches métiers (/metiers/<slug>) : une fiche complète par métier, toutes sur le même modèle.
// Contenu : un fichier par métier dans src/content/metiers/ (ajouté tout seul). Les titres de partie viennent d'ici,
// pour que chaque information soit toujours au même endroit d'une fiche à l'autre.
// Journée (`etapes`) : une vraie journée, moment par moment [quand, quoi, détail], jamais la liste des gestes d'une seule tâche.
// Règles : un chiffre = une source datée, en lien ; pas de source, pas de chiffre. Salaires : src/data/salaires.mjs.
import fs from "node:fs";
import { esc, frDate } from "../public/assets/js/shared.mjs";
import { METIERS, OIC } from "../public/assets/js/orientation-data.mjs";
import { page, photo, crumbs, crumbsLd, faq, faqLd, abs } from "./lib/html.mjs";
import { SITE, photoUrl } from "./config.mjs";
import { TEST_PATH, testBand } from "./orientation.mjs";

export const METIER_PATH = "/metiers";
const ext = (href, label) => `<a href="${href}" target="_blank" rel="noopener">${label}</a>`;
const table = (cap, head, rows) => `<div class="gtable${head.length > 3 ? " gtable--l" : ""}"><table><caption>${cap}</caption><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map((c, i) => `<td data-l="${esc(head[i + 1])}">${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;

const DIR = new URL("./content/metiers/", import.meta.url);
export const FICHES = await Promise.all(fs.readdirSync(DIR).filter((f) => f.endsWith(".mjs")).sort().map(async (f) => (await import(new URL(f, DIR))).default({ ext, table })));
export const ficheHref = (f) => `${METIER_PATH}/${f.slug}`;
// Fiches d'une entrée du test (ex. « boulange » → boulanger, pâtissier…), pour le test et sa liste de métiers.
export const fichesOf = (id) => FICHES.filter((f) => [].concat(f.quiz).includes(id)).map((f) => ({ h: ficheHref(f), n: f.nom }));

const li = (L) => `<ul>${L.map((t) => `<li>${t}</li>`).join("")}</ul>`;
const pair = (cls, a, b) => `<div class="mduo ${cls}">${[[a, "plus"], [b, "minus"]].map(([[t, html], k]) => `<div class="mduo__c"><h3 class="rv-pc__k rv-pc__k--${k}">${t}</h3>${html}</div>`).join("")}</div>`;
const points = (L) => `<ul class="mpts">${L.map(([t, p]) => `<li><b>${t}</b><span>${p}</span></li>`).join("")}</ul>`;

function sectionsOf(f) {
  const bySlug = new Map(FICHES.map((x) => [x.slug, x]));
  return [
    ["metier", `C'est quoi, le métier ${f.de} ?`, f.metier],
    ["journee", `À quoi ressemble une journée ${f.de} ?`, `${f.journeeIntro}<ol class="mday">${f.etapes.map(([h, t, p]) => `<li><span class="mday__h">${h}</span><div><b>${t}</b><p>${p}</p></div></li>`).join("")}</ol>${f.journeeApres || ""}`],
    ["lieux", `Où travaille ${f.un} ?`, f.lieux],
    ["pour-qui", `${f.nom} : est-ce que c'est pour toi ?`, pair("mduo--card", ["C'est fait pour toi si", li(f.oui)], ["Réfléchis bien si", li(f.non)])],
    ["avantages", `Les avantages et les inconvénients du métier`, pair("", ["Les avantages", points(f.plus)], ["Les inconvénients", points(f.moins)])],
    ["apprendre", `Ce que le métier t'apprend`, f.apprend],
    ["devenir", `Comment devenir ${f.nom.toLowerCase()} ?`, f.devenir],
    ["salaire", `Quel est le salaire d'${f.un} ?`, f.salaire],
    ["debouches", `Quels débouchés et quelle évolution ?`, f.debouches],
    ["tester", `Tester le métier avant de te lancer`, `${f.tester}<div class="mtest"><div><h3>Où demander</h3>${li(f.ou)}</div><div><h3>Cinq questions à poser sur place</h3><ol>${f.questions.map((q) => `<li>« ${q} »</li>`).join("")}</ol></div></div>${f.testerApres || ""}`],
    ["proches", `Les métiers proches`, `<ul class="mnear">${f.proches.map(([s, n, p]) => { const x = bySlug.get(s); return `<li>${x ? `<a href="${ficheHref(x)}">${n}</a>` : `<b>${n}</b>`}<span>${p}</span></li>`; }).join("")}</ul>${testBand(TEST_PATH, "Tu hésites encore ?", `Fais le test : il compare ${METIERS.length} pistes de métiers selon ce que tu aimes.`)}`],
  ];
}

export function metierPages() {
  return FICHES.map((f) => {
    const path = ficheHref(f), S = sectionsOf(f);
    const q = METIERS.find((m) => m.id === [].concat(f.quiz)[0]);
    const min = Math.max(1, Math.round([f.lead, f.brief, ...S.map((s) => `${s[1]} ${s[2]}`)].join(" ").replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length / 220));
    const cr = [["/", "Accueil"], [TEST_PATH, "Quel stage choisir ?"], [path, f.nom]];
    const toc = `<ol>${S.map(([id, t]) => `<li><a href="#${id}">${t}</a></li>`).join("")}</ol>`;
    const org = { "@type": "Organization", "@id": abs("/") + "#org", name: "Stagavis", url: abs("/") };
    return {
      path,
      html: page({
        path, title: f.title, description: f.description, type: "article",
        ogImage: `/assets/og/metier-${f.slug}.png`, ogImageAlt: f.h1, published: f.published, modified: f.modified,
        jsonld: [crumbsLd(cr), { "@context": "https://schema.org", "@type": "Article", headline: f.h1, description: f.description, inLanguage: "fr-FR", datePublished: f.published, dateModified: f.modified, author: org, publisher: org, image: abs(photoUrl(f.photo, 1200, 630)), mainEntityOfPage: abs(path) }, faqLd(f.faq)],
        body: `
<article class="guide metier">
  <header class="ghead"><div class="wrap">
    <div class="ghead__grid"><div>${crumbs(cr)}
      <p class="kicker gkicker mkick">${q ? OIC[q.ic] : ""}Fiche métier</p>
      <h1 class="h1">${esc(f.h1)}</h1>
      <p class="gby">Par l'équipe Stagavis · mis à jour le ${frDate(f.modified)} · ${min} min de lecture</p>
      <p class="lead">${f.lead}</p></div>
    <div class="ghead__img">${photo(f.photo, { eager: true, sizes: "(min-width: 900px) 420px, 100vw" })}</div></div>
    <dl class="rv-facts mfacts">${f.faits.map(([k, v, n]) => `<div><dt>${k}</dt><dd>${v}${n ? `<small>${n}</small>` : ""}</dd></div>`).join("")}</dl>
  </div></header>
  <div class="wrap gbody">
    <nav class="toc" aria-label="Sommaire"><p class="lbl">Sommaire</p>${toc}</nav>
    <div class="prose">
      <div class="brief"><p class="lbl">En bref</p><p>${f.brief}</p></div>
      <details class="tocm"><summary>Sommaire <small class="mono">${S.length} parties</small></summary>${toc}</details>
      ${S.map(([id, t, html]) => `<section id="${id}"><h2>${t}</h2>${html}</section>`).join("\n")}
      <p class="srcline">Une erreur, une règle qui a changé ? <a href="/contact">Écris-nous</a>, on corrige.</p>
    </div>
  </div>
</article>
${faq(f.faq)}`,
      }),
    };
  });
}
