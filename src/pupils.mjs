// Rubrique « 3e et 2de » : page d'accueil (/stage-3e-seconde) et questionnaire court (/stage-3e-seconde/raconter).
// Volontairement une seule page d'avis (pas de page par avis ni par entreprise) : des dizaines de pages presque vides
// pèseraient sur tout le site dans Google. Aucun compte, prénom, photo ni message : beaucoup d'auteurs sont mineurs.
import { esc, pupilTicket, plural, COUNTRY_NAMES, stamp } from "../public/assets/js/shared.mjs";
import { page, crumbs, crumbsLd, faq, faqLd, photo, abs, IC } from "./lib/html.mjs";
import { IDEAS, SECONDE, SRC } from "./data/pupils.mjs";

export const PUPIL_PATH = "/stage-3e-seconde";
export const PUPIL_FORM = "/stage-3e-seconde/raconter";
const CAT = "3e-et-2de";

// Bandeau de l'accueil : une entrée claire, sans toucher au message principal (étudiants).
export const pupilStrip = () => `<section class="pstrip" aria-label="Stages de 3e et de 2de"><div class="wrap"><a class="pstrip__in" href="${PUPIL_PATH}">
  <span class="pstrip__lv" aria-hidden="true"><b class="lv lv--3e">3e</b><b class="lv lv--2de">2de</b></span>
  <span class="pstrip__t"><b>Tu es en 3e ou en 2de ?</b><small>Des idées de lieux, les dates et des modèles de lettre pour ton stage d'observation.</small></span>
  <span class="pstrip__go" aria-hidden="true">→</span></a></div></section>`;

// Avis d'élèves sur une fiche entreprise (seulement s'il y en a).
export const pupilBlock = (c) => (c.pupils && c.pupils.length ? `<section class="section section--tight section--white" aria-labelledby="eleves-h"><div class="wrap">
  <div class="shead"><h2 class="h2 h2--s" id="eleves-h">En stage de 3e ou de 2de chez ${esc(c.name)}</h2><a class="tlink" href="${PUPIL_PATH}#avis">Tous les avis de 3e et de 2de</a></div>
  <div class="tickets">${c.pupils.map((x) => pupilTicket(x)).join("")}</div></div></section>` : "");

const reportSheet = `<div class="sheet" data-report-sheet hidden>
  <form class="sheet__in card" data-report-form>
    <h2 class="h3">Signaler cet avis</h2>
    <label class="field"><span>Pourquoi ?</span><select name="reason"><option>Information fausse</option><option>Donnée personnelle visible</option><option>Contenu offensant</option><option>Doublon</option><option>Autre</option></select></label>
    <label class="field"><span>Précision (facultatif)</span><input name="more" maxlength="300"></label>
    <div class="sheet__acts"><button class="btn btn--ghost" type="button" data-report-close>Annuler</button><button class="btn btn--ink" type="submit">Envoyer le signalement</button></div>
  </form>
</div>`;

// guides : tous les guides ; guideCard : carte de guide de src/pages.mjs.
export function pupilsPage(D, { guides, guideCard }) {
  const P = D.pupils || [];
  const G = guides.filter((g) => g.cat === CAT);
  const nOf = (lv) => P.filter((x) => x.details.pupil === lv).length;
  const has = new Set(D.companies.map((c) => c.slug));
  const cr = [["/", "Accueil"], [PUPIL_PATH, "Stage de 3e et de 2de"]];
  const FAQ = [
    ["Quelle est la différence entre le stage de 3e et le stage de seconde ?", `Le stage de 3e dure cinq jours, aux dates choisies par le collège. Le stage de seconde dure deux semaines, en juin, aux mêmes dates pour tout le monde : ${SECONDE.dates}. Dans les deux cas, tu observes, tu n'es pas payé et il faut une convention signée.`],
    ["Où trouver des offres de stage de 3e et de 2de ?", `Sur ${SRC.un}, le site gratuit du ministère de l'Éducation nationale, avec ton compte ÉduConnect. Stagavis ne publie pas d'offres pour les élèves : ici, tu trouves des idées, des méthodes et des avis. Beaucoup de places s'obtiennent aussi en demandant directement près de chez toi.`],
    ["Qui écrit les avis de cette page ?", "Des élèves, et des personnes plus âgées qui racontent leur ancien stage de 3e ou de 2de. L'équipe relit chaque avis avant de le publier, mais ne demande pas de justificatif. Tous sont anonymes : pas de prénom, pas de nom d'établissement."],
    ["Faut-il un compte pour raconter son stage ?", "Non. Le questionnaire ne demande ni nom, ni adresse e-mail, ni numéro de téléphone. Si tu as moins de 15 ans, il te demande de le remplir avec l'accord d'un parent."],
  ];
  const level = (lv, name, facts, href, label) => `<article class="lvcard lvcard--${lv}"><p class="lvcard__k"><b class="lv lv--${lv}">${lv}</b>${name}</p>
    <dl>${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
    <a class="btn btn--ink btn--s" href="${href}">${label}</a></article>`;
  const body = `
<section class="pagehead phead"><div class="wrap">
  ${crumbs(cr)}
  <div class="phead__grid">
    <div><h1 class="h1">Stage de 3e et de 2de : <br>trouve où aller</h1>
      <p class="lead">Cinq jours ou deux semaines pour voir un métier de près. Pas de contact, pas d'idée ? Pars de ce que tu aimes : voici des lieux où demander, quoi leur dire, et les règles à connaître.</p>
      <p class="phead__acts"><a class="btn btn--signal" href="/quel-stage-choisir#p=eleve">Faire le test</a><a class="btn btn--ghost" href="#idees">Voir les idées</a><a class="btn btn--ghost" href="${PUPIL_FORM}">Raconter mon stage</a></p></div>
    <div class="phead__img">${photo("eleves-atelier", { eager: true, sizes: "(min-width: 900px) 440px, 100vw" })}</div>
  </div>
  <div class="lvcards">
    ${level("3e", "Stage de 3e", [["Durée", "5 jours"], ["Quand", "Dates de ton collège"], ["Payé", "Non"], ["À signer", "Une convention"]], "/guides/stage-de-3e", "Le guide du stage de 3e")}
    ${level("2de", "Stage de seconde", [["Durée", "2 semaines"], ["Quand", SECONDE.short], ["Payé", "Non"], ["À signer", "Une convention"]], "/guides/stage-de-seconde", "Le guide du stage de seconde")}
  </div>
  <p class="srcline">Sources : ${SRC.edu3} ; ${SRC.edu2}.</p>
</div></section>

<section class="section section--white" id="idees" aria-labelledby="idees-h"><div class="wrap" data-ideas>
  <div class="shead"><h2 class="h2" id="idees-h">Qu'est-ce que tu aimes ?</h2>
    <p>Choisis un thème : des lieux où demander près de chez toi, et une bonne question à poser sur place.</p></div>
  <div class="ideas__chips" role="group" aria-label="Choisir un thème" data-ideas-chips hidden>${IDEAS.map(([id, l], i) => `<button class="gchip gchip--p" type="button" data-idea="${id}" aria-pressed="${i === 0}">${l}</button>`).join("")}</div>
  <div class="ideas" aria-live="polite">${IDEAS.map(([id, l, places, ask]) => `<article class="idea" data-idea-card="${id}"><h3 class="h3">${l}</h3><ul>${places.map((p) => `<li>${p}</li>`).join("")}</ul><p class="idea__q"><span class="lbl">À demander sur place</span>« ${ask} »</p></article>`).join("")}</div>
  <p class="ideas__note">Certains lieux fixent un âge minimum, surtout dans la santé, la sécurité et les ateliers. Demande-le dès le premier contact.</p>
</div></section>

<section class="section" aria-labelledby="ou-h"><div class="wrap">
  <div class="shead"><h2 class="h2" id="ou-h">Trois façons de trouver ta place</h2><p>Lance les trois en même temps, et garde une liste de dix lieux avec la date de chaque demande.</p></div>
  <ol class="steps psteps">
    <li><span class="steps__n mono">01</span><div><h3 class="h3">Demande en direct</h3><p>Commerces, artisans, mairie, associations : passe à une heure calme, avec tes dates sur un papier. <a href="/guides/stage-de-3e#s5">Quoi dire, mot pour mot</a>.</p></div></li>
    <li><span class="steps__n mono">02</span><div><h3 class="h3">Regarde les offres officielles</h3><p>${SRC.un} est le site gratuit du ministère, avec des offres de 3e et de 2de. Tu postules avec ton compte ÉduConnect.</p></div></li>
    <li><span class="steps__n mono">03</span><div><h3 class="h3">Fais-toi aider</h3><p>Ton professeur principal peut contacter le réseau de stages local. Des associations comme « Viens voir mon taf » aident les élèves sans contact (${SRC.cidj}).</p></div></li>
  </ol>
</div></section>

<section class="section section--white" id="avis" aria-labelledby="avis-h"><div class="wrap" data-pupils>
  <div class="shead"><h2 class="h2" id="avis-h">${P.length ? "Ils racontent leur stage" : "Les premiers avis, c'est maintenant"}</h2>
    <p>${P.length ? `${plural(P.length, "avis", "avis")} de stages de 3e et de 2de, anonymes et relus avant publication.` : "Cette partie vient d'ouvrir. Pour l'instant, personne n'a encore raconté son stage de 3e ou de 2de ici."}</p>
    ${P.length ? `<a class="tlink" href="${PUPIL_FORM}">Raconter le mien</a>` : ""}</div>
  ${P.length ? `${nOf("3e") && nOf("2de") ? `<div class="ideas__chips" role="group" aria-label="Filtrer par niveau" data-lv-chips hidden><button class="chip chip--btn" type="button" data-lv="" aria-pressed="true">Tous <b>${P.length}</b></button><button class="chip chip--btn" type="button" data-lv="3e" aria-pressed="false">3e <b>${nOf("3e")}</b></button><button class="chip chip--btn" type="button" data-lv="2de" aria-pressed="false">2de <b>${nOf("2de")}</b></button></div>` : ""}
  <div class="tickets">${P.map((x) => pupilTicket(x, { href: has.has(x.cslug) ? `/entreprises/${x.cslug}` : "" })).join("")}</div>`
    : `<div class="pempty"><p><b>Tu es étudiant, tu travailles, tu es parent ?</b> Tu as sûrement fait un stage de 3e. Où étais-tu, qu'as-tu vu, qu'aurais-tu aimé savoir avant ? Ton souvenir aide un élève qui cherche cette année.</p><p><b>Tu viens de finir le tien ?</b> C'est encore mieux : raconte-le tant que c'est frais.</p><a class="btn btn--signal" href="${PUPIL_FORM}">Raconter mon stage</a><small>Anonyme, sans compte, relu avant d'être publié.</small></div>`}
</div></section>

<section class="section" aria-labelledby="pg-h"><div class="wrap">
  <div class="shead"><h2 class="h2" id="pg-h">Les guides pour les élèves</h2><p>De la première demande jusqu'à l'oral du brevet.</p></div>
  <div class="gdx__grid">${G.map((g) => guideCard(g)).join("")}</div>
</div></section>
${faq(FAQ, { cls: "section--white" })}
${reportSheet}`;
  return {
    path: PUPIL_PATH,
    html: page({
      path: PUPIL_PATH,
      title: "Stage de 3e et de seconde : idées, dates et avis | Stagavis",
      description: `Trouve ton stage de 3e ou de 2de : des lieux où demander selon ce que tu aimes, les dates ${SECONDE.year}, quoi dire, la convention et les avis d'anciens élèves.`,
      body,
      jsonld: [crumbsLd(cr), { "@context": "https://schema.org", "@type": "CollectionPage", name: "Stage de 3e et de 2de", url: abs(PUPIL_PATH), inLanguage: "fr-FR", isPartOf: { "@type": "WebSite", "@id": abs("/") + "#site", name: "Stagavis", url: abs("/") }, mainEntity: { "@type": "ItemList", numberOfItems: G.length, itemListElement: G.map((g, i) => ({ "@type": "ListItem", position: i + 1, url: abs(`/guides/${g.slug}`), name: g.h1 })) } }, faqLd(FAQ)],
      scripts: ["/assets/js/pupils.mjs", "/assets/js/company.mjs"],
      close: false,
    }),
  };
}

const radios = (name, items) => `<div class="pf__opts">${items.map(([v, l]) => `<label class="acc-chip"><input type="radio" name="${name}" value="${esc(v)}"><span>${l}</span></label>`).join("")}</div>`;
const checks = (name, items) => `<div class="pf__opts">${items.map((v) => `<label class="acc-chip"><input type="checkbox" name="${name}" value="${esc(v)}"><span>${esc(v)}</span></label>`).join("")}</div>`;
export const DID = ["Suivre une personne toute la journée", "Aider sur de petites tâches", "Voir des clients ou du public", "Assister à une réunion", "Visiter plusieurs services", "Essayer un outil ou un logiciel", "Préparer ou ranger du matériel"];

export function pupilFormPage() {
  const cr = [["/", "Accueil"], [PUPIL_PATH, "Stage de 3e et de 2de"], [PUPIL_FORM, "Raconter mon stage"]];
  const now = new Date().getUTCFullYear();
  const years = Array.from({ length: now - 1999 }, (_, i) => now - i);
  const q = (n, title, inner, hint = "") => `<fieldset class="pf__q" data-q="${n}"><legend>${title}</legend>${hint ? `<p class="pf__hint">${hint}</p>` : ""}${inner}</fieldset>`;
  const body = `
<section class="pagehead pagehead--tight"><div class="wrap">
  ${crumbs(cr)}
  <h1 class="h1">Raconte ton stage de 3e ou de 2de</h1>
  <p class="lead">Même s'il date d'il y a dix ans. C'est anonyme : pas de compte, pas de prénom, pas de nom d'établissement. L'équipe relit ton avis avant de le publier.</p>
</div></section>
<section class="section section--flush"><div class="wrap">
  <form class="pf card" data-pform novalidate>
    ${q("pupil", "C'était en quelle classe ?", radios("pupil", [["3e", "3e"], ["2de", "2de (seconde)"]]))}
    <div class="pf__row">
      ${q("year", "En quelle année ?", `<label class="field"><span class="sr">Année du stage</span><select name="year"><option value="">Choisis</option>${years.map((y) => `<option>${y}</option>`).join("")}</select></label>`)}
      ${q("duration", "Combien de temps ?", radios("duration", [["1 semaine ou moins", "1 semaine ou moins"], ["2 semaines", "2 semaines"]]))}
    </div>
    <div class="pf__row">
      ${q("company", "Où étais-tu ?", `<label class="field"><span class="sr">Nom du lieu</span><input name="company" maxlength="120" placeholder="Nom de l'entreprise, de la mairie…" autocomplete="off"></label>`)}
      ${q("city", "Dans quelle ville ?", `<label class="field"><span class="sr">Ville</span><input name="city" maxlength="80" autocomplete="off"></label>`)}
    </div>
    <details class="pf__abroad"><summary>C'était à l'étranger</summary><label class="field"><span>Pays</span><select name="country">${COUNTRY_NAMES.map((n) => `<option${n === "France" ? " selected" : ""}>${esc(n)}</option>`).join("")}</select></label></details>
    ${q("role", "Quel métier as-tu découvert ?", `<label class="field"><span class="sr">Métier</span><input name="role" maxlength="100" placeholder="Fleuriste, comptable, vétérinaire…" autocomplete="off"></label>`)}
    ${q("channel", "Comment as-tu trouvé la place ?", radios("channel", [["Un proche", "Par un proche"], ["Une demande sur place", "En demandant sur place"], ["Un appel ou un mail", "Par téléphone ou par mail"], ["Le collège ou le lycée", "Par le collège ou le lycée"], ["1élève1stage", "Sur 1élève1stage"], ["Autrement", "Autrement"]]))}
    ${q("did", "Qu'as-tu fait là-bas ?", checks("did", DID), "Plusieurs réponses possibles.")}
    ${q("missions", "Raconte un moment ou une journée", `<label class="field"><span class="sr">Ton récit</span><textarea name="missions" rows="5" maxlength="800"></textarea></label><p class="pf__starts" data-starts>Pour commencer : ${["Le matin, ", "Ce qui m'a surpris, c'est ", "On m'a laissé essayer "].map((t) => `<button class="linkbtn" type="button" data-start="${t}">${t.trim().replace(/,$/, "")}…</button>`).join(" ")}</p>`, "Deux ou trois phrases suffisent. Qu'as-tu vu, avec qui, à quel moment ?")}
    <div class="pf__row">
      ${q("pros", "Ce qui t'a plu <i>facultatif</i>", `<label class="field"><span class="sr">Ce qui t'a plu</span><textarea name="pros" rows="2" maxlength="300"></textarea></label>`)}
      ${q("cons", "Ce qui t'a moins plu <i>facultatif</i>", `<label class="field"><span class="sr">Ce qui t'a moins plu</span><textarea name="cons" rows="2" maxlength="300"></textarea></label>`)}
    </div>
    ${q("advice", "Ton conseil à l'élève qui y va après toi", `<label class="field"><span class="sr">Ton conseil</span><textarea name="advice" rows="2" maxlength="400" placeholder="Prépare des questions, mets de bonnes chaussures, arrive tôt le lundi…"></textarea></label>`)}
    ${q("recommend", "Tu le conseillerais à un autre élève ?", radios("recommend", [["Oui, sans hésiter", "Oui, sans hésiter"], ["Oui, avec des réserves", "Oui, avec des réserves"], ["Non", "Non"]]), "Vu seulement par l'équipe, jamais publié.")}
    ${q("age", "Aujourd'hui, tu as :", radios("age", [["15", "15 ans ou plus"], ["moins", "Moins de 15 ans"]]), "On te le demande pour savoir s'il faut l'accord d'un parent. On ne garde pas ta réponse.")}
    <label class="check check--req pf__parent" data-parent hidden><input type="checkbox" name="parent"><span><b>Pour ton père, ta mère ou ton responsable légal :</b> j'ai lu ce que mon enfant a écrit et j'accepte que Stagavis le publie de façon anonyme.</span></label>
    <label class="check check--req"><input type="checkbox" name="consent"><span>J'ai fait ce stage, je n'ai cité le nom de personne, et j'accepte que mon avis soit relu puis publié selon les <a href="/regles-de-publication#eleves" target="_blank">règles de publication</a> et la <a href="/confidentialite#eleves" target="_blank">confidentialité</a>.</span></label>
    <p class="pf__warn">Dans une petite équipe, on peut deviner que c'est toi, même sans prénom. Écris seulement ce que tu dirais en face.</p>
    <label class="aform__hp" aria-hidden="true">Ne pas remplir <input name="hp_check" tabindex="-1" autocomplete="off"></label>
    <p class="err" data-perr role="alert" hidden></p>
    <button class="btn btn--signal" type="submit" data-psend>Envoyer mon avis</button>
    <noscript><p>Ce questionnaire a besoin de JavaScript pour fonctionner.</p></noscript>
  </form>
  <div class="done card" data-pdone hidden tabindex="-1">
    <div class="done__stamp">${stamp(5, "merci", "l", "Merci")}</div>
    <h2 class="h2 h2--s">C'est envoyé, merci !</h2>
    <p>On relit ton avis, puis il rejoint les autres sur la page des stages de 3e et de 2de. Pour le faire corriger ou retirer, écris-nous depuis la page <a href="/contact">Contact</a> avec le nom du lieu et l'année.</p>
    <a class="btn btn--ink" href="${PUPIL_PATH}">Voir la rubrique 3e et 2de</a>
  </div>
</div></section>`;
  // Formulaire : utile aux élèves, pas à Google (aucun contenu à lire).
  return { path: PUPIL_FORM, noindex: true, html: page({ path: PUPIL_FORM, noindex: true, title: "Raconte ton stage de 3e ou de 2de | Stagavis", description: "Raconte ton stage de 3e ou de seconde en quelques questions : anonyme, sans compte, relu avant publication.", body, jsonld: [crumbsLd(cr)], scripts: ["/assets/js/pupils.mjs"], close: false }) };
}
