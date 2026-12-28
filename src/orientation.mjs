// Test « Quel stage choisir ? » (/quel-stage-choisir) : page, bandeau de renvoi et données calculées au build.
// Questions, métiers, destinations et calcul : public/assets/js/orientation-data.mjs. Navigateur : orientation.mjs.
import { norm, reviewPath, clean, plural } from "../public/assets/js/shared.mjs";
import { METIERS, FAMILLES, DESTS, QUESTIONS, questionHTML, OIC } from "../public/assets/js/orientation-data.mjs";
import { page, crumbs, crumbsLd, faq, faqLd, abs } from "./lib/html.mjs";

export const TEST_PATH = "/quel-stage-choisir";
// Zones de la page /offres pour chaque région de /france.
const ZONE = { "pays-basque": "Pays basque & Landes", landes: "Pays basque & Landes", "bearn-bigorre": "Béarn & Bigorre", gironde: "Bordeaux & Nouvelle-Aquitaine" };

export const testBand = (href = TEST_PATH, title = "Tu ne sais pas quoi chercher ?", text = "Réponds en quelques clics : on te propose des métiers et une destination.") =>
  `<a class="toolband toolband--test" href="${href}">${OIC.boussole}<span><b>${title}</b><small>${text}</small></span><span class="toolband__go" aria-hidden="true">→</span></a>`;
export const testStrip = () => `<section class="pstrip" aria-label="Test : quel stage choisir"><div class="wrap"><a class="pstrip__in pstrip__in--test" href="${TEST_PATH}">
  <span class="pstrip__ic" aria-hidden="true">${OIC.boussole}</span>
  <span class="pstrip__t"><b>Tu ne sais pas quel stage chercher ?</b><small>Fais le test : France ou étranger, ce que tu aimes, et tu repars avec des métiers et une destination.</small></span>
  <span class="pstrip__go" aria-hidden="true">→</span></a></div></section>`;

// fichesOf(id) : fiches métiers d'une entrée du test (src/metiers.mjs, passé en paramètre pour éviter un import en boucle).
export function orientationPage(D, fichesOf = () => []) {
  const cr = [["/", "Accueil"], [TEST_PATH, "Quel stage choisir ?"]];
  const data = {
    pays: D.countries.filter((c) => c.slug !== "france").map((c) => ({ slug: c.slug, nom: c.name, iso: c.meta.iso, photo: c.meta.photo, n: c.items.length })).sort((a, b) => a.nom.localeCompare(b.nom, "fr")),
    france: { n: D.france.items.length },
    regions: Object.fromEntries(D.france.regions.map((r) => [r.slug, { nom: r.name, dans: r.in, path: r.path, n: r.items.length, zone: ZONE[r.slug] || "" }])),
    // Témoignages dont l'intitulé de poste correspond vraiment au métier (jamais un simple « même domaine »).
    avis: Object.fromEntries(METIERS.filter((m) => m.re).map((m) => [m.id, D.X.filter((x) => m.re.test(norm(x.role))).map((x) => ({ h: reviewPath(x), e: x.company, r: x.role, v: clean(x.city) || x.meta.name, p: x.meta.slug, n: x.meta.name }))]).filter((e) => e[1].length)),
    fiches: Object.fromEntries(METIERS.map((m) => [m.id, fichesOf(m.id)]).filter((e) => e[1].length)),
    offres: D.offers.reduce((m, o) => { if (o.domain) { const z = (m[o.domain] ||= {}); z[o.zone] = (z[o.zone] || 0) + 1; } return m; }, {}),
  };
  const nd = data.pays.filter((c) => DESTS[c.slug]).length;
  const nEtu = METIERS.filter((m) => m.pour !== "eleve").length, nEl = METIERS.filter((m) => m.pour !== "etu").length;
  const FAQ = [
    ["Comment choisir son stage quand on ne sait pas quoi faire ?", `Pars de ce que tu aimes faire, pas d'un nom de métier. Demande-toi à quoi ressemblerait une bonne journée : avec des clients, au calme, dehors, de tes mains, en équipe. Et note ce que tu refuses vraiment. Le test de cette page pose ces questions une par une, puis propose des métiers. Ensuite, lis deux ou trois <a href="/experiences">témoignages</a> pour voir à quoi ressemblent les journées.`],
    ["Quel stage de 3e choisir ?", `Un lieu qui te rend curieux, même si tu ne veux pas en faire ton métier : le stage sert à observer. Choisis « Un stage de 3e ou de 2de » dans le test : il part de tes matières préférées, ou de ta filière si tu es en prépa-métiers ou en lycée pro, puis de ce que tu aimes, et te donne des lieux où demander près de chez toi. Les règles et les dates sont sur la page <a href="/stage-3e-seconde">Stage de 3e et de 2de</a>.`],
    ["Dans quel pays faire son stage ?", `Cela dépend de ce qui compte pour toi : la langue, le budget, la distance et les démarches. Dans l'Union européenne, pas de visa. Hors d'Europe, il en faut presque toujours un, à demander longtemps avant. Le test compare ${nd} pays qui ont chacun <a href="/destinations">leur page sur Stagavis</a>, avec au moins un témoignage.`],
    ["Vaut-il mieux faire son stage en France ou à l'étranger ?", "En France, tu restes proche de chez toi et la gratification est obligatoire au-delà de deux mois. À l'étranger, tu progresses dans une langue et tu découvres une autre façon de travailler, mais il faut prévoir le logement, l'assurance et parfois un visa. Si tu hésites, choisis « J'hésite » dans le test : la France est alors comparée aux autres pays."],
    ["Comment le résultat est-il calculé ?", "Chaque réponse ajoute ou retire des points à chaque métier et à chaque pays, et ton premier choix compte plus que le troisième. Sous chaque résultat, tu vois les réponses qui l'ont fait monter. L'équipe de Stagavis a écrit ces règles à la main : ce n'est ni un test psychologique ni un avis de conseiller d'orientation."],
    ["Mes réponses sont-elles enregistrées ?", "Non. Le calcul se fait dans ton navigateur et rien n'est envoyé au site. Tes réponses sont seulement écrites à la fin de l'adresse de la page, pour que tu puisses garder ou partager ton résultat."],
  ];
  const li = (m) => `<li>${OIC[m.ic]}<span><b>${m.nom}</b>${m.pour === "eleve" ? ` <i class="oq-only">3e et 2de</i>` : ""}<small>${m.quoi}</small>${fichesOf(m.id).length ? `<small class="oq-fiches">Lire la fiche : ${fichesOf(m.id).map((f) => `<a href="${f.h}">${f.n}</a>`).join(", ")}</small>` : ""}</span></li>`;
  const body = `
<section class="oq" data-oq><div class="wrap">
  <div class="oq-intro">${crumbs(cr)}
    <h1 class="h1">Quel stage choisir ?</h1>
    <p class="lead">Réponds en cliquant, sans rien écrire. À la fin, tu as des métiers qui te ressemblent et, si tu veux partir, une destination.</p></div>
  <div class="oq-bar" data-bar hidden><button class="linkbtn" type="button" data-back>← Retour</button><div class="oq-prog" role="progressbar" aria-label="Avancement du test" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div><button class="linkbtn" type="button" data-restart>Recommencer</button></div>
  <div class="oq-stage" data-stage>${questionHTML(QUESTIONS[0], {})}</div>
  <noscript><p class="oq-aide">Le test a besoin de JavaScript. Sans lui, parcours la liste des métiers plus bas, <a href="/destinations">les destinations</a> ou <a href="/stage-3e-seconde">les idées pour la 3e et la 2de</a>.</p></noscript>
  <p class="oq-priv" data-priv>Sans compte. Tes réponses restent dans ton navigateur.</p>
</div></section>
<script type="application/json" id="oq-data">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>

<section class="section section--white" aria-labelledby="met-h" data-more><div class="wrap">
  <div class="shead"><h2 class="h2" id="met-h">Les métiers du test</h2><p>${plural(nEtu, "piste", "pistes")} pour les étudiants, ${nEl} pour les élèves de 3e et de 2de. Ce sont des points de départ, pas une liste complète.</p></div>
  <div class="oq-famlist">${Object.entries(FAMILLES).map(([f, nom]) => { const L = METIERS.filter((m) => m.fam === f); return `<details><summary><b>${nom}</b><small>${L.length} métiers</small></summary><ul class="oq-list">${L.map(li).join("")}</ul></details>`; }).join("")}</div>
</div></section>
${faq(FAQ)}`;
  return {
    path: TEST_PATH,
    html: page({
      path: TEST_PATH,
      title: "Quel stage choisir ? Le test métier et destination | Stagavis",
      description: "Tu ne sais pas quel stage faire ? Réponds en quelques clics : le test propose des métiers et un pays selon tes envies. Pour étudiants, 3e et 2de, sans compte.",
      body,
      scripts: ["/assets/js/orientation.mjs"],
      jsonld: [crumbsLd(cr), { "@context": "https://schema.org", "@type": "WebApplication", name: "Quel stage choisir ?", url: abs(TEST_PATH), applicationCategory: "EducationalApplication", operatingSystem: "Tous", inLanguage: "fr-FR", isAccessibleForFree: true, offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" } }, faqLd(FAQ)],
    }),
  };
}
