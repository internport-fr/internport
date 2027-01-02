// Toutes les pages du site. Chaque fonction renvoie { path, html } ou une liste.
import {
  esc, norm, slug, plural, clean, frDate, verdict, VERDICTS, PAY, DURATIONS, TYPES, CHANNELS, COUNTRY_NAMES, scoreOf, fmtScore, labelFor, meter, reviewPath, keyFacts, shortPay, shortDur, SCORE_LABELS, ICON, countryMeta, place, host as hostOf,
  ticket, logo, stamp, offerRow, SITES, host, isPaid, abroad, schoolOf, author, ZONES, LOGOS, SUPA, webUrl, hash, feedTicket, safeUrl, highlightsOf, highlightChips, stayed, richness, reviewLikeButton,
} from "../public/assets/js/shared.mjs";
import { page, photo, crumbs, crumbsLd, faq, faqLd, abs, GUIDE_CATS, IC } from "./lib/html.mjs";
import { SITE, PHOTOS, photoUrl, photoSrcset } from "./config.mjs";
import { guides } from "./content/guides.mjs";
import { pupilsPage as pupilsHub, pupilFormPage, pupilStrip, pupilBlock, PUPIL_PATH, PUPIL_FORM } from "./pupils.mjs";
import { testBand, testStrip } from "./orientation.mjs";
import { REPORTS, COMPANIES, PLACES, CITY_SCORES } from "./data/context.mjs";
import { VISAS, VISA_CHECKED, ACCIDENT_NOTE } from "./data/visas.mjs";
// Vidéos de présentation des pays (public/assets/img/video), nom daté pour le cache long.
const DEST_VIDEOS = { irlande: "20261217", "pays-bas": "20261217", canada: "20261217" };
const VISA_BY = Object.fromEntries(Object.entries(VISAS).map(([k, v]) => [norm(k), v]));


/* ---------- petits outils ---------- */
// Les pages qui relisent les données en direct ouvrent tôt la connexion à Supabase.
const PRECONNECT = `<link rel="preconnect" href="${SUPA.url}" crossorigin>`;
const ORG = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": abs("/") + "#org",
  name: "Stagavis",
  url: abs("/"),
  logo: abs("/icon-512.png"),
  description: "Plateforme gratuite de témoignages de stage écrits par des étudiants de toutes les écoles : missions, gratification, recrutement, conseils.",
  ...(SITE.contactEmail ? { email: SITE.contactEmail } : {}),
  sameAs: [SITE.instagram, SITE.linkedin].filter(Boolean),
  foundingDate: "2026-12",
  publishingPrinciples: abs("/regles-de-publication"),
  areaServed: "FR",
};
// Référence à l'organisation, complète (nom, adresse, logo) : Google ne relie pas un simple « @id » défini sur une autre page.
const ORG_REF = { "@type": "Organization", "@id": abs("/") + "#org", name: "Stagavis", url: abs("/"), logo: abs("/icon-512.png") };
// Fondateurs (src/config.mjs) : photo, LinkedIn, et fiche « Person » pour Google.
const FOUNDERS = SITE.founders || [];
const founderOf = (name) => FOUNDERS.find((f) => norm(f.name) === norm(name || "") || f.id === name) || null;
const teamImg = (f, w) => `/assets/img/team/${f.id}-${w}.webp`;
const personLd = (f) => ({ "@type": "Person", "@id": abs("/a-propos") + "#" + f.id, name: f.name, jobTitle: f.role, url: abs("/a-propos") + "#" + f.id, image: abs(teamImg(f, 640)), sameAs: [f.linkedin].filter(Boolean), worksFor: ORG_REF });
const LI = '<svg class="li" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><rect x="1.5" y="1.5" width="21" height="21" rx="4.5"/><path d="M7 10v7M7 7v.01M11 17v-7m0 3.2c0-1.9 1.2-3.2 2.9-3.2S17 11.2 17 13v4"/></svg>';
// Signature d'un article : photo, nom (lien LinkedIn), rôle, date, temps de lecture.
function byline(a, meta) {
  const f = founderOf(a && a.name);
  if (!f) return a ? `<p class="gby">Par ${esc(a.name)}${a.role ? `, ${esc(a.role)}` : ""}</p>` : "";
  const name = f.linkedin ? `<a class="byline__name" href="${esc(f.linkedin)}" target="_blank" rel="noopener author" aria-label="${esc(f.name)} sur LinkedIn (nouvel onglet)">${esc(f.name)}${LI}</a>` : esc(f.name);
  return `<div class="byline"><img class="byline__img" src="${teamImg(f, 192)}" alt="" width="48" height="48" decoding="async"><div><p class="byline__by">Rédigé par ${name}</p><p class="byline__m">${esc(f.role)}${meta ? ` · ${meta}` : ""}</p></div></div>`;
}
const BRANDS = /^(LinkedIn|JobTeaser|Indeed|Welcome to the Jungle|KEDGE)/;
const lower1 = (s) => (!s || BRANDS.test(s) ? s : s[0].toLowerCase() + s.slice(1));
// Intitulé de poste dans une phrase : minuscule au début, sauf titre anglais (« Marketing & Admin Intern ») ou sigle.
const roleText = (s) => {
  if (!s) return s;
  const w = String(s).split(/\s+/).filter((x) => /[A-Za-zÀ-ÿ]{3,}/.test(x) && !/^[A-Z0-9]+$/.test(x));
  const title = w.length > 1 && w.every((x) => /^[A-ZÀ-Ý]/.test(x));
  return title || /^[A-Z0-9]{2,}\b/.test(s) ? s : lower1(s);
};
const vowel = (s) => /^[aeiouyhéèêàâîôû]/i.test(s || "");
const theNoun = (n) => (vowel(n) ? `l'${n}` : `le ${n}`);
const TheNoun = (n) => (vowel(n) ? `L'${n}` : `Le ${n}`);
const nounFor = (types) => (types.includes("Stage") ? "stage" : types.length === 1 && types[0] !== "Autre" ? lower1(types[0]) : "expérience");
const storyNoun = (types) => (types.length === 1 && types[0] !== "Autre" ? lower1(types[0]) : "expérience");
const aNoun = (n) => (fem(n) ? `une ${n}` : `un ${n}`);
// « Conseil d'Idoia », « Conseil d'un étudiant » (anonyme).
const adviceBy = (x) => { const a = author(x); return a === "Anonyme" ? "Conseil d'un étudiant" : `Conseil ${vowel(a) ? "d'" : "de "}${esc(a)}`; };
const payDetail = (items) => { const p = [...countBy(items.filter((x) => clean(x.pay)), (x) => x.pay)]; return p.length ? `Détail : ${esc(list(p.map(([k, v]) => `${lower1(k)} (${v})`)))}.` : ""; };
const deNoun = (n) => (vowel(n) ? `d'${n}` : `de ${n}`);
const fem = (n) => /alternance|expérience/.test(n);
const up1 = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const typeNoun = (t) => (t === "Alternance" ? "alternance" : t === "Job étudiant" ? "job étudiant" : t === "Autre" ? "expérience" : "stage");
// Coupe un intitulé entre deux mots, sans laisser « et », « de », une virgule… en fin.
function cutWords(s, max) {
  if (s.length <= max) return s;
  if (max < 4 || !/\s/.test(s.slice(0, max + 1))) return "";
  let t = s.slice(0, max + 1).replace(/\s+\S*$/, "");
  if ((t.match(/\(/g) || []).length > (t.match(/\)/g) || []).length) t = t.slice(0, t.lastIndexOf("("));
  for (let i = 0; i < 3; i++) t = t.replace(/[\s,;:&/(–-]+$/, "").replace(/\s+(et|de|du|des|en|à|au|aux|la|le|les|pour|avec|d'|l')$/i, "");
  return t;
}
// Titre d'onglet d'un avis : l'entreprise d'abord (ce que les étudiants cherchent), puis le poste, en 65 caractères au plus.
function reviewTitle(x, tn) {
  const head = `Avis ${deNoun(tn)} chez ${x.company}`;
  const role = clean(x.role) ? cutWords(up1(clean(x.role)), 65 - head.length - 3) : "";
  return `${head}${role.length >= 6 ? ` : ${role}` : ""} | Stagavis`;
}
// Début du titre d'une fiche selon le contrat : « Stage », « Alternance », « Job étudiant », « Alternance et job
// étudiant » ; « Expérience » si le seul type connu est « Autre ». Google suggère « avis alternance sncf ».
const typeTitle = (types) => {
  const t = types.filter((k) => k && k !== "Autre");
  if (t.includes("Stage")) return "Stage";
  return t.length ? t.map((k, i) => (i ? lower1(k) : k)).join(" et ") : types.length ? "Expérience" : "Stage";
};
const GRATIF = `<a href="/guides/gratification-de-stage">notre guide de la gratification</a>`;

export function inCountry(name) {
  const n = norm(name);
  if (n === "norvege / groenland") return "en Norvège et au Groenland";
  if (["pays-bas", "etats-unis", "emirats arabes unis"].includes(n)) return `aux ${name}`;
  if (["malte", "singapour", "hong kong", "cuba", "chypre"].includes(n)) return `à ${name}`;
  if (["canada", "luxembourg", "japon", "maroc", "bresil", "chili", "mexique", "costa rica", "portugal", "danemark", "senegal", "vietnam", "royaume-uni", "perou", "quebec"].includes(n)) return `au ${name}`;
  return `en ${name}`;
}
const list = (arr) => (arr.length <= 1 ? arr.join("") : arr.slice(0, -1).join(", ") + " et " + arr[arr.length - 1]);
const countBy = (arr, f) => arr.reduce((m, x) => { const k = f(x); if (k) m.set(k, (m.get(k) || 0) + 1); return m; }, new Map());

function bars(entries, total) {
  const max = Math.max(1, ...entries.map((e) => e[1]));
  return `<div class="bars">${entries
    .map(([k, v]) => `<div class="bar"><span class="bar__k">${esc(k)}</span><span class="bar__t"><i style="--w:${((v / max) * 100).toFixed(1)}%"></i></span><span class="bar__v">${v}${total ? `<small> / ${total}</small>` : ""}</span></div>`)
    .join("")}</div>`;
}
const tickets = (items, opts = {}) => `<div class="tickets">${items.map((x) => ticket(x, opts)).join("")}</div>`;

function companyRow(c, { h = 3 } = {}) {
  return `<li class="corow"><a class="corow__a" href="/entreprises/${c.slug}">${logo(c.name, "s")}<span class="corow__t"><span class="corow__n">${esc(c.name)}</span><span class="corow__p">${esc(c.places.slice(0, 2).join(" · "))}${c.places.length > 2 ? " …" : ""}</span></span><span class="corow__c mono">${c.items.length} avis</span></a></li>`;
}

// La France a sa rubrique (/france, par région et par ville) ; les autres pays restent sous /destinations.
const destHref = (s) => (s === "france" ? "/france" : `/destinations/${s}`);

function destCard(ct, { big = false } = {}) {
  const key = ct.meta.photo;
  return `<a class="dest${big ? " dest--big" : ""}" href="${destHref(ct.slug)}">
    <span class="dest__img">${key ? photo(key, { sizes: big ? "(min-width: 900px) 40vw, 90vw" : "(min-width: 1100px) 240px, (min-width: 700px) 30vw, 46vw", alt: "" }) : `<span class="dest__ph" aria-hidden="true">${esc(ct.meta.iso)}</span>`}</span>
    <span class="dest__txt"><span class="dest__iso mono">${esc(ct.meta.iso)}</span><span class="dest__n">${esc(ct.name)}</span><span class="dest__c">${plural(ct.items.length, "témoignage", "témoignages")}</span></span>
  </a>`;
}

const share = (path, text) => `<div class="sharebar"><button class="btn btn--ghost btn--s" type="button" data-copy="${abs(path)}">Copier le lien</button><a class="btn btn--ghost btn--s" href="https://wa.me/?text=${encodeURIComponent(text + " " + abs(path))}" target="_blank" rel="noopener">Envoyer sur WhatsApp</a></div>`;

/* ============================================================
   ACCUEIL
   ============================================================ */
const MONTHS_S = ["janv.", "févr.", "mars", "avril", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
const shortMonth = (iso) => { const d = new Date(iso); return isNaN(d) ? "" : `${MONTHS_S[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
// Le dernier avis publié, en billet de train : talon orange « avis relu », numéro tiré de l'adresse de l'avis.
function heroTicket(x) {
  const meta = countryMeta(x.country);
  const no = String(x.id).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
  const where = clean(x.city) ? `${x.city}${norm(x.city) !== norm(meta.name) ? ` · ${meta.iso}` : ""}` : meta.name;
  const fields = [
    ["Durée", x.duration ? shortDur(x.duration) : null],
    ["Gratification", x.pay ? `${shortPay(x.pay)}${x.pay !== "Non rémunéré" ? "/mois" : ""}` : null],
    ["Destination", where],
    ["Publié", x.created_at ? shortMonth(x.created_at) : null],
  ].filter((f) => f[1]).slice(0, 4);
  const foot = [x.type || "Stage", author(x), schoolOf(x)].filter(Boolean).join(" · ");
  return `<a class="hticket" href="${reviewPath(x)}">
      <span class="hticket__paper">
        <span class="hticket__main">
          <span class="hticket__k">Dernier avis publié</span>
          <span class="hticket__id">${logo(x.company, "m")}<span><b>${esc(x.company)}</b><small>${esc(x.role || x.type || "")}</small></span></span>
          <span class="hticket__row hticket__row--solo">
            <span class="hticket__f">${fields.map(([k, val]) => `<span><small>${k}</small><b>${esc(val)}</b></span>`).join("")}</span>
          </span>
          ${clean(x.advice) ? `<span class="hticket__q">« ${esc(x.advice)} »</span>` : ""}
          <span class="hticket__foot"><span>${esc(foot)}</span><span class="hticket__go">Lire l'avis</span></span>
        </span>
        <span class="hticket__stub" aria-hidden="true"><span class="hticket__band">Avis relu · Avis relu · Avis relu · Avis relu · Avis relu</span><span class="hticket__no">N° ${no}</span></span>
      </span>
    </a>`;
}

export function home(D) {
  const { X, countries, offers, stats } = D;
  const latest = X.slice().sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
  const abroadC = countries.filter((c) => c.slug !== "france");
  const fr = countries.find((c) => c.slug === "france");
  const destList = [...abroadC, ...(fr ? [fr] : [])];
  const zoneCount = (z) => offers.filter((o) => o.zone === z).length;
  const sp = stats.pct(stats.spontaneous);
  const heroPick = latest.find((x) => clean(x.advice) && clean(x.advice).length > 25) || latest[0];
  const topCities = [...countBy(X, (x) => clean(x.city))].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([c]) => c);
  const quick = [["Marketing", "q=marketing"], ["Alternance", "q=alternance"], ...topCities.map((c) => [c, `ou=${encodeURIComponent(c)}`])];
  const G = guides(D, { tickets, bars, photo, inCountry });

  const FAQ = [
    ["Qu'est-ce que Stagavis ?", `Stagavis rassemble des témoignages de stage écrits par des étudiants : entreprise, missions, gratification, recrutement, conseils et, pour l'étranger, logement et visa. Ensemble, ils forment un annuaire des entreprises qui prennent des stagiaires, en France et à l'étranger. Aujourd'hui : ${stats.n} témoignages, ${stats.companies} entreprises, ${stats.countries} pays.`],
    ["C'est gratuit ? Faut-il créer un compte ?", "C'est gratuit, et aucun compte n'est nécessaire pour lire ou partager. Le compte alertes est facultatif : juste ton email et tes pays, pour recevoir les nouveaux témoignages et offres par mail. Tu lis tout librement, et tu partages ton stage avec un questionnaire de quelques minutes."],
    ["Qui peut partager son stage ?", "Tous les étudiants, quelle que soit leur école : stage, alternance, VIE ou job étudiant, en France ou à l'étranger."],
    ["Les témoignages sont-ils vérifiés ?", "Ils sont relus, pas contrôlés sur justificatif. Avant publication, l'équipe retire les noms et coordonnées de personnes et écarte les contenus visiblement faux ou offensants, mais elle ne demande pas de convention de stage. Un bouton « Signaler » permet d'alerter sur un témoignage déjà en ligne."],
    ["Mon nom apparaît-il sur le site ?", "Seulement le prénom que tu choisis d'afficher. Laisse le champ vide et ton témoignage est publié de façon anonyme."],
    ["Comment trouver un stage à l'étranger ?", `Dans les témoignages publiés, ${sp} % des places ont été obtenues par candidature spontanée, sans offre publiée. Les étudiants conseillent d'écrire directement aux entreprises qui les intéressent, puis de relancer par téléphone quelques jours après. <a href="/guides/stage-a-l-etranger">Lire le guide du stage à l'étranger</a>.`],
  ];

  const body = `
<section class="hero" aria-labelledby="h1">
  <div class="hero__media grain dust">${photo("hero-ville", { eager: true, sizes: "100vw" })}</div>
  <div class="wrap hero__in">
    <div class="hero__text">
      <h1 class="display" id="h1">Trouve ton stage grâce à ceux qui <em>y sont passés</em></h1>
      <p class="lead" data-stats><b>${stats.n}</b> témoignages d'étudiants, dans <b>${stats.companies}</b> entreprises et <b>${stats.countries}</b> pays : missions, salaire, recrutement et vie sur place. Lis leurs avis avant de postuler.</p>
      <form class="search" action="/experiences" method="get" role="search" aria-label="Chercher un témoignage">
        <label class="search__f"><span class="lbl">Quoi</span><input name="q" placeholder="Stage, entreprise…" autocomplete="off" enterkeyhint="search"></label>
        <label class="search__f"><span class="lbl">Où</span><input name="ou" placeholder="Pays ou ville" autocomplete="off" enterkeyhint="search"></label>
        <button class="btn btn--signal" type="submit">Rechercher</button>
      </form>
      <p class="hero__quick"><span>Populaires</span>${quick.map(([l, q]) => `<a href="/experiences?${q}">${esc(l)}</a>`).join("")}</p>
      <a class="hero__tell" href="/partager">Tu as fait un stage ? Raconte-le en cinq minutes</a>
    </div>
    ${heroPick ? heroTicket(heroPick) : ""}
  </div>
</section>

<section class="section latest feed" aria-labelledby="last-h" data-feed>
  <div class="wrap">
    <div class="feed__head">
      <div><h2 class="h2" id="last-h">Les derniers témoignages</h2>
        <p class="feed__sub">Ce qu'ils faisaient, combien ils étaient payés et leur conseil. Filtre pour trouver ce qui te ressemble.</p></div>
      <a class="tlink" href="/experiences">Tous, sur une carte</a>
    </div>
    <div class="feed__bar" data-fbar hidden>
      <div class="feed__chips" role="group" aria-label="Filtrer les témoignages">
        <button class="chip chip--btn" type="button" data-g="all" aria-pressed="true">${IC.all}Tous <b>${X.length}</b></button>
        <button class="chip chip--btn" type="button" data-g="zone" data-v="fr" aria-pressed="false">${IC.map}En France <b>${X.filter((x) => !abroad(x)).length}</b></button>
        <button class="chip chip--btn" type="button" data-g="zone" data-v="etr" aria-pressed="false">${IC.plane}À l'étranger <b>${X.filter(abroad).length}</b></button>
        ${["Stage", "Alternance", "Job étudiant"].map((t) => [t, X.filter((x) => x.type === t).length]).filter((e) => e[1]).map(([t, k]) => `<button class="chip chip--btn" type="button" data-g="type" data-v="${slug(t)}" aria-pressed="false">${t} <b>${k}</b></button>`).join("")}
        <button class="chip chip--btn" type="button" data-g="paid" data-v="1" aria-pressed="false">${IC.coins}Payés <b>${X.filter(isPaid).length}</b></button>
      </div>
      <div class="feed__sels">
        <label class="sortsel"><span class="lbl">Domaine</span><select data-f="dom"><option value="">Tous</option>${[...countBy(X, (x) => x.dom)].sort((a, b) => b[1] - a[1]).map(([d, k]) => `<option value="${slug(d)}">${esc(d)} (${k})</option>`).join("")}</select></label>
        <label class="sortsel"><span class="lbl">Trier</span><select data-f="sort"><option value="date" data-desc="Les derniers publiés d'abord">Plus récents</option><option value="likes" data-desc="Ceux qui ont reçu le plus de cœurs">Les plus aimés</option><option value="unliked" data-desc="Ceux qui ont reçu le moins de cœurs">Les moins aimés</option><option value="score" data-desc="Les récits les plus complets">Les plus détaillés</option><option value="pay" data-desc="La gratification la plus haute d'abord">Mieux payés</option></select></label>
      </div>
    </div>
    <p class="feed__count" data-count aria-live="polite">${Math.min(6, X.length)} sur ${X.length} témoignages</p>
    <div class="tickets" data-list>${latest.map((x, i) => feedTicket(x, i >= 6)).join("")}</div>
    <p class="feed__empty" data-empty hidden>Aucun témoignage ne correspond à ces filtres pour l'instant. <button class="linkbtn" type="button" data-reset>Voir tous les témoignages</button></p>
    <div class="feed__foot"><button class="btn btn--ink feed__more" type="button" data-more hidden>Afficher plus de témoignages</button><a class="tlink" href="/experiences">Voir les ${stats.n} témoignages</a></div>
  </div>
</section>

${testStrip()}
${pupilStrip()}

<section class="board" aria-labelledby="board-h">
  <div class="wrap">
    <div class="board__head"><p class="lbl board__k">Tableau des départs</p><h2 class="h2" id="board-h">Par où tu continues ?</h2><p class="board__sub">Une entreprise précise, un pays, une offre ou un conseil pour candidater : choisis ta direction.</p></div>
    <div class="board__table">
      <p class="board__cols lbl" aria-hidden="true"><span></span><span>Je veux…</span><span>Tu y trouves</span></p>
      <ul class="board__rows">${[
        ["compass", "Savoir quel stage chercher", "Un test à cliquer : des métiers et une destination", "/quel-stage-choisir", "1", "test"],
        ["building", "Lire les avis sur une entreprise", "L'annuaire des entreprises qui prennent des stagiaires", "/entreprises", String(stats.companies), "entreprises"],
        ["plane", "Partir en stage à l'étranger", "Les pays, avec visa, convention et logement", "/destinations", String(abroadC.length), "pays"],
        ["map", "Trouver un stage en France", "Par région et par ville", "/france", fr ? String(fr.items.length) : "", "avis"],
        ["case", "Voir les offres du moment", "Avec les conseils des anciens sous chaque offre", "/offres", String(offers.length), "offres"],
        ["book", "Préparer ma candidature", "Les guides tirés des témoignages", "/guides", String(G.length), "guides"],
        ["pen", "Raconter mon stage", "Anonyme si tu veux, relu avant d'être publié", "/partager", "5", "min"],
      ].filter((r) => r[4] !== "").map(([ic, l, d, u, n, unit]) => `<li><a class="board__row" href="${u}"><span class="board__ic">${IC[ic]}</span><span class="board__l">${l}</span><span class="board__d">${d}</span><span class="board__n"><b>${n}</b> ${unit}</span><span class="board__go" aria-hidden="true">→</span></a></li>`).join("")}</ul>
    </div>
  </div>
</section>

<section class="band band--inset grain dust" aria-labelledby="why-h">
  <div class="wrap band__grid">
    <h2 class="h2" id="why-h">Une offre LinkedIn ne te dit jamais ce qui se passe derrière.</h2>
    <div class="band__txt">
      <p>On est deux étudiants. Pour nos stages à l'étranger, les sites d'offres ne nous disaient ni s'il y avait quelqu'un derrière l'annonce, ni comment les autres avaient été pris : Stagavis, c'est le carnet qu'on aurait voulu avoir.</p>
      <p class="band__links"><a class="tlink tlink--light" href="/a-propos">Lire notre histoire</a></p>
    </div>
  </div>
  <div class="wrap figures">
    <div class="figure"><p class="figure__n">${sp}<span class="u">&#8239;%</span></p><p>des places décrochées en candidature spontanée, sans offre publiée.</p></div>
    <div class="figure"><p class="figure__n">${stats.paid}<small> sur ${stats.n}</small></p><p>étudiants payés pendant leur stage, leur alternance ou leur job.</p></div>
    <div class="figure"><p class="figure__n">${stats.abroad}<small> à l'étranger</small></p><p>témoignages hors de France, de Bangkok à San Francisco.</p></div>
  </div>
  <div class="wrap band__dest">
    <div class="shead"><h2 class="h2" id="dest-h">Où ils sont partis</h2>
      <p>${stats.countries} pays pour l'instant. Chaque destination réunit les témoignages, les entreprises et l'essentiel pour partir : visa, convention, logement.</p>
      <a class="tlink tlink--light" href="/destinations">Les ${stats.countries} destinations</a></div>
    <div class="dests dests--row">${destList.slice(0, 6).map((c) => destCard(c)).join("")}</div>
    <div class="alertcta"><div><b>Un pays te fait envie ?</b><p>Crée ton compte alertes : tu reçois par mail chaque nouveau témoignage publié dans les pays que tu as cochés.</p></div><a class="btn btn--signal" href="/alertes">Créer mon compte</a></div>
  </div>
</section>

<section class="section section--white" aria-labelledby="off-h">
  <div class="wrap offers-teaser">
    <div class="shead shead--col"><h2 class="h2" id="off-h">${offers.length} offres de stage du moment</h2>
      <p>Repérées sur Indeed, LinkedIn et les sites carrières, au Pays basque, en Nouvelle-Aquitaine et à l'étranger. Sous chaque offre, les conseils des étudiants qui sont passés par la même entreprise ou le même métier.</p>
      <ul class="zonecount">${ZONES.map((z) => `<li><a href="/offres?zone=${encodeURIComponent(z)}"><span>${esc(z)}</span><b class="mono">${zoneCount(z)}</b></a></li>`).join("")}</ul>
      <a class="btn btn--ink" href="/offres">Voir les offres</a></div>
    <div class="offers offers--teaser">${offers.slice(0, 3).map((o) => offerRow(o, X)).join("")}</div>
  </div>
</section>

<section class="section" aria-labelledby="guides-h">
  <div class="wrap">
    <div class="shead"><h2 class="h2" id="guides-h">Les guides, écrits à partir des témoignages</h2>
      <p>Des méthodes concrètes pour décrocher ta place et préparer ton départ. Chaque conseil s'appuie sur ce que racontent les étudiants.</p>
      <a class="tlink" href="/guides">Tous les guides</a></div>
    <div class="gdx__grid gdx__grid--row">${G.map((g) => guideCard(g)).join("")}</div>
  </div>
</section>

<section class="section section--white home-share" aria-labelledby="share-h">
  <div class="wrap sharesplit">
    <div class="sharesplit__img">${photo("cafe-recit", { sizes: "(min-width: 900px) 46vw, 100vw" })}</div>
    <div class="sharesplit__txt">
      <h2 class="h2" id="share-h">Tu as fait un stage&nbsp;? Raconte-le en cinq minutes.</h2>
      <ol class="steps">
        <li><span class="steps__n mono">01</span><div><h3 class="h3">L'essentiel</h3><p>L'entreprise, ton poste, la gratification et ce que le stage t'a apporté. Une minute.</p></div></li>
        <li><span class="steps__n mono">02</span><div><h3 class="h3">Ton récit</h3><p>Missions, recrutement, conseils et, si tu étais à l'étranger, logement et visa. Tout est facultatif.</p></div></li>
        <li><span class="steps__n mono">03</span><div><h3 class="h3">Relu, puis publié</h3><p>On vérifie qu'aucune donnée personnelle ne traîne, puis ton témoignage rejoint l'annuaire. Toutes les écoles sont les bienvenues.</p></div></li>
      </ol>
      <div class="sharesplit__acts"><a class="btn btn--signal" href="/partager">Partager mon stage</a>${share("/partager", "Raconte ton stage sur Stagavis, ça aide la promo suivante :").replace('<div class="sharebar">', '<div class="sharebar sharebar--inline">')}</div>
    </div>
  </div>
</section>

${faq(FAQ, { cls: "section--white" })}
`;
  return {
    path: "/",
    html: page({
      path: "/",
      title: "Avis de stage et témoignages d'étudiants | Stagavis",
      description: `${stats.n} témoignages de stage écrits par des étudiants : missions, gratification, recrutement, conseils, dans ${stats.companies} entreprises. Lecture gratuite sans compte ; espace facultatif pour les alertes et les avis aimés.`,
      body,
      preload: PRECONNECT + `<link rel="preload" as="image" href="/assets/img/photos/hero-ville-1800.webp" imagesrcset="/assets/img/photos/hero-ville-640.webp 640w, /assets/img/photos/hero-ville-1200.webp 1200w, /assets/img/photos/hero-ville-1800.webp 1800w" imagesizes="100vw">`,
      jsonld: [
        ORG,
        { "@context": "https://schema.org", "@type": "WebSite", "@id": abs("/") + "#site", name: "Stagavis", url: abs("/"), inLanguage: "fr-FR", publisher: ORG_REF, potentialAction: { "@type": "SearchAction", target: { "@type": "EntryPoint", urlTemplate: abs("/experiences") + "?q={search_term_string}" }, "query-input": "required name=search_term_string" } },
        faqLd(FAQ),
      ],
      ogImage: "/assets/og/default.png",
      scripts: ["/assets/js/home.mjs"],
      bodyClass: "is-home has-dhero",
    }),
  };
}

/* ============================================================
   EXPLORATEUR
   ============================================================ */
export function experiences(D) {
  const { X, stats, offers } = D;
  const items = X.slice().sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
  const latestOffers = offers.slice().sort((a, b) => String(b.posted_at || "").localeCompare(String(a.posted_at || ""))).slice(0, 6);
  // Mêmes filtres, mêmes mots et mêmes icônes que le fil de l'accueil.
  const C = [
    ["zone", "France", "En France", "map", X.filter((x) => !abroad(x)).length],
    ["zone", "Étranger", "À l'étranger", "plane", X.filter(abroad).length],
    ...["Stage", "Alternance", "Job étudiant"].map((t) => ["type", t, t, "", X.filter((x) => x.type === t).length]),
    ["paid", "Rémunéré", "Payés", "coins", X.filter(isPaid).length],
  ].filter((c) => c[4]);
  const cr = [["/", "Accueil"], ["/experiences", "Témoignages"]];
  const body = `
<section class="pagehead pagehead--tight"><div class="wrap">
  ${crumbs(cr)}
  <h1 class="h1">Les témoignages de stage</h1>
  <p class="lead">${stats.n} stages, alternances et jobs racontés par des étudiants : ce qu'ils faisaient vraiment, combien ils étaient payés, comment ils ont été recrutés et ce qu'ils conseillent.</p>
</div></section>
<section class="explorer" data-explorer aria-label="Explorer les témoignages">
  <div class="wrap">
    <form class="filters" role="search" data-filters>
      <div class="filters__search">
        <label class="search__f"><span class="lbl">Quoi</span><input name="q" placeholder="Stage, entreprise, secteur" autocomplete="off" enterkeyhint="search"></label>
        <label class="search__f"><span class="lbl">Où</span><input name="ou" placeholder="Pays ou ville" autocomplete="off" enterkeyhint="search"></label>
      </div>
      <div class="filters__row">
        <div class="chips" role="group" aria-label="Filtres">${C.map(([k, v, label, ic, n]) => `<button class="chip chip--btn" type="button" data-k="${k}" data-v="${v}" aria-pressed="false">${ic ? IC[ic] : ""}${label} <b>${n}</b></button>`).join("")}</div>
        <label class="sortsel"><span class="lbl">Trier</span><select name="sort"><option value="new" data-desc="Les derniers publiés d'abord">Plus récents</option><option value="likes" data-desc="Ceux qui ont reçu le plus de cœurs">Les plus aimés</option><option value="unliked" data-desc="Ceux qui ont reçu le moins de cœurs">Les moins aimés</option><option value="top" data-desc="Les récits les plus complets">Les plus détaillés</option><option value="pay" data-desc="La gratification la plus haute d'abord">Mieux payés</option><option value="az" data-desc="Par nom d'entreprise">De A à Z</option></select></label>
      </div>
    </form>
    <div class="explorer__bar"><h2 class="count" data-count aria-live="polite">${stats.n} témoignages</h2>
      <div class="viewtoggle" role="group" aria-label="Affichage"><button type="button" data-view="list" aria-pressed="true">Liste</button><button type="button" data-view="map" aria-pressed="false">Carte</button></div></div>
    <div class="explorer__grid" data-view-root="list">
      <div class="explorer__list"><div data-list><div class="tickets tickets--ssr">${items.map((x, i) => ticket(x).replace('<article class="ticket"', i >= 10 ? '<article hidden class="ticket"' : '<article class="ticket"')).join("")}</div></div>
      <noscript><style>.tickets--ssr > .ticket { display: grid !important; }</style></noscript>
    ${latestOffers.length ? `<section class="xoffers" data-xoffers aria-labelledby="xoff-h">
        <div class="shead"><h2 class="h2 h2--s" id="xoff-h" data-xoff-h>Les offres de stage du moment</h2>
          <p data-xoff-note>Les dernières offres en ligne. Cherche un pays ou une ville pour voir les offres sur place.</p>
          <a class="tlink" href="/offres" data-xoff-all>Toutes les offres</a></div>
        <div class="offers" data-xoff-list>${latestOffers.map((o) => offerRow(o, X)).join("")}</div>
      </section>` : ""}
      </div>
      <div class="explorer__map"><div class="map" data-map role="region" aria-label="Carte des témoignages"><p class="map__fb">La carte se charge…</p></div>
        <label class="follow"><input type="checkbox" data-follow> Limiter la liste à la zone visible</label></div>
    </div>

  </div>
</section>`;
  return {
    path: "/experiences",
    html: page({
      path: "/experiences",
      title: `Témoignages de stage : ${stats.n} retours d'étudiants | Stagavis`,
      description: `Lis ${stats.n} témoignages de stage, d'alternance et de job étudiant : missions, gratification, recrutement, conseils, sur une carte. ${stats.countries} pays, ${stats.companies} entreprises.`,
      body,
      jsonld: [crumbsLd(cr), { "@context": "https://schema.org", "@type": "CollectionPage", name: "Témoignages de stage", url: abs("/experiences"), isPartOf: { "@id": abs("/") + "#site" }, mainEntity: { "@type": "ItemList", numberOfItems: items.length, itemListElement: items.map((x, i) => ({ "@type": "ListItem", position: i + 1, url: abs(reviewPath(x)), name: `${x.role || x.type || "Stage"} chez ${x.company}` })) } }],
      preload: PRECONNECT + `<link rel="stylesheet" href="/assets/vendor/leaflet.css" media="print" data-late-css>`,
      scripts: ["/assets/js/explorer.mjs"],
      close: false,
      bodyClass: "is-explorer",
    }),
  };
}

/* ============================================================
   ANNUAIRE DES ENTREPRISES
   ============================================================ */
export function companiesIndex(D) {
  const { companies, stats } = D;
  const byLetter = new Map();
  for (const c of companies) {
    const L = norm(c.name)[0].toUpperCase();
    if (!byLetter.has(L)) byLetter.set(L, []);
    byLetter.get(L).push(c);
  }
  const cr = [["/", "Accueil"], ["/entreprises", "Entreprises"]];
  const body = `
<section class="pagehead"><div class="wrap">
  ${crumbs(cr)}
  <h1 class="h1">Annuaire des entreprises qui prennent des stagiaires</h1>
  <p class="lead">${stats.companies} entreprises racontées par ${stats.n} étudiants, en France et dans ${stats.countries - 1} autres pays. Pour chacune : missions, gratification, recrutement et où postuler.</p>
  <label class="search__f search__f--solo"><span class="lbl">Filtrer</span><input type="search" placeholder="Nom, ville ou pays" data-cofilter autocomplete="off" aria-label="Filtrer l'annuaire"></label>
</div></section>
<section class="section section--tight"><div class="wrap">
  <nav class="az" aria-label="Lettres">${[...byLetter.keys()].map((L) => `<a href="#lettre-${L}">${L}</a>`).join("")}</nav>
  ${[...byLetter].map(([L, cs]) => `<div class="azgroup" id="lettre-${L}"><h2 class="azgroup__l mono">${L}</h2><ul class="corows corows--wide">${cs.map((c) => companyRow(c)).join("")}</ul></div>`).join("")}
  <p class="empty" data-coempty hidden>Aucune entreprise ne correspond. <a href="/partager">Ajoute la tienne</a>.</p>
  <p class="disclaimer">Ton entreprise cherche un stagiaire ? <a href="/partager-une-offre">Publie une offre de stage gratuitement</a> : elle s'affiche à côté des avis d'étudiants.</p>
</div></section>`;
  return {
    path: "/entreprises",
    html: page({
      path: "/entreprises",
      title: "Entreprises qui prennent des stagiaires : l'annuaire | Stagavis",
      description: `${stats.companies} entreprises qui accueillent des stagiaires, avec l'avis des étudiants qui y sont passés : gratification, missions, recrutement. France et étranger.`,
      body,
      scripts: ["/assets/js/directory.mjs"],
      jsonld: [crumbsLd(cr), { "@context": "https://schema.org", "@type": "CollectionPage", name: "Annuaire des entreprises", url: abs("/entreprises"), mainEntity: { "@type": "ItemList", itemListElement: companies.map((c, i) => ({ "@type": "ListItem", position: i + 1, url: abs(`/entreprises/${c.slug}`), name: c.name })) } }],
    }),
  };
}

/* ============================================================
   FICHE ENTREPRISE
   ============================================================ */
function companySummary(c) {
  const n = c.items.length;
  const noun = storyNoun(c.types);
  const pays = [...countBy(c.items, (x) => x.pay)].map(([k, v]) => (n > 1 ? `${lower1(k)} (${v})` : lower1(k)));
  const ch = [...countBy(c.items, (x) => x.channel)].map(([k]) => lower1(k));
  const off = c.items.filter((x) => x.offer === "Oui").length;
  return `${n > 1 ? `${n} étudiants ont raconté leur ${noun}` : `Un étudiant a raconté ${fem(noun) ? "son" : "son"} ${noun}`} chez ${esc(c.name)} (${esc(c.places.join(" ; "))}).${pays.length ? ` Gratification déclarée : ${esc(list(pays))}.` : ""}${ch.length ? ` Place trouvée via : ${esc(list(ch))}.` : ""}${off ? ` ${off > 1 ? `${off} se sont vu` : "Un s'est vu"} proposer une embauche ou une prolongation.` : ""}`;
}

function companyFaq(c) {
  const noun = nounFor(c.types);
  const Q = [];
  const pays = [...countBy(c.items, (x) => x.pay)];
  if (pays.length) Q.push([`${TheNoun(noun)} chez ${c.name} est-${fem(noun) ? "elle" : "il"} payé${fem(noun) ? "e" : ""} ?`, `D'après ${plural(c.items.length, "témoignage", "témoignages")} : ${esc(list(pays.map(([k, v]) => (c.items.length > 1 ? `${lower1(k)} par mois (${v})` : `${lower1(k)}${k === "Non rémunéré" ? "" : " par mois"}`))))}.${noun === "stage" && c.countries.includes("France") ? ` Le minimum légal en France est détaillé dans ${GRATIF}.` : ""}`]);
  const rec = c.items.filter((x) => clean(x.recruitment));
  const ch = [...new Set(c.items.map((x) => x.channel).filter(Boolean))];
  const adv = c.items.filter((x) => clean(x.advice));
  if (rec.length || ch.length) Q.push([`Comment décrocher ${aNoun(noun)} chez ${c.name} ?`, `${ch.length ? `Les étudiants ont trouvé leur place via : ${esc(list(ch.map((k) => lower1(k).replace(/^via\s+/i, ""))))}. ` : ""}${rec.map((x) => `Recrutement décrit : ${esc(x.recruitment)}`).join(" ")}${adv.length ? ` ${adviceBy(adv[0])} : « ${esc(adv[0].advice)} »` : ""}`]);
  const mis = c.items.filter((x) => clean(x.missions));
  if (mis.length) Q.push([`Que fait-on en ${noun} chez ${c.name} ?`, mis.map((x) => `${esc(x.role)} : ${esc(x.missions)}`).join(" ")]);
  Q.push([`Où se trouvent les postes chez ${c.name} ?`, `Les témoignages concernent : ${esc(c.places.join(" ; "))}.`]);
  // Recherches « rapport de stage <entreprise> » (Search Console) : comment présenter l'entreprise, à partir de sources fiables.
  const info = companyInfo(c.name, c.items);
  if (info.source && !REPORTS[norm(c.name)]) Q.push([`Comment présenter ${c.name} dans un rapport de stage ?`, `Commence par présenter l'entreprise en une ou deux phrases, par exemple : « ${esc(info.about.replace(/\.$/, ""))}. » Décris ensuite ton service, tes missions et ce que tu as appris, avec des exemples précis. Pour les chiffres de l'entreprise (effectif, chiffre d'affaires, implantations), appuie-toi sur son site officiel ou son rapport annuel, et cite tes sources.${mis.length ? ` Les missions racontées par ${mis.length > 1 ? "les étudiants passés" : "l'étudiant passé"} chez ${esc(c.name)}, plus haut, donnent des exemples de ce qu'on y fait.` : ""} Le plan complet est dans <a href="/guides/rapport-de-stage">le guide du rapport de stage</a>.`]);
  return Q;
}

// Fiches qui ressortent sur « rapport de stage <entreprise> » : présentation sourcée et idées de sujets.
function reportBlock(c) {
  const r = REPORTS[norm(c.name)];
  if (!r) return "";
  const n = c.items.length;
  return `<section class="section section--tight" id="rapport-de-stage"><div class="wrap prose simu__how">
  <h2>Rapport de stage ${esc(c.name)} : présenter l'entreprise</h2>
  <p>${esc(r.intro)}</p>
  <div class="gtable"><table><caption>${esc(c.name)} en quelques repères</caption><thead><tr><th scope="col">Repère</th><th scope="col">À retenir</th></tr></thead><tbody>${r.facts.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join("")}</tbody></table></div>
  <p>Sources : ${r.sources.map(([u, t]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`).join(" ; ")} (pages consultées le ${esc(r.date)}). ${esc(r.figures)}</p>
  <h3>Idées de sujets pour ton rapport de stage chez ${esc(c.name)}</h3>
  <ul>${r.topics.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
  <p>Choisis un sujet que tu as vraiment observé, puis décris une situation précise. Pour t'inspirer des missions, lis <a href="#temoignages">${n > 1 ? `les ${n} témoignages` : "le témoignage"} plus haut</a>. Le plan, l'introduction et la conclusion sont expliqués dans <a href="/guides/rapport-de-stage">le guide du rapport de stage</a>.</p>
</div></section>`;
}

export function companyPage(D, c) {
  const { companies } = D;
  const n = c.items.length;
  const noun = nounFor(c.types);
  const s = SITES[norm(c.name)] || {};
  const sharedUrl = c.items.map((x) => webUrl(x.contact)).find(Boolean) || null;
  const links = [];
  if (s.site) links.push([s.site, /linkedin\.com/.test(s.site) ? "Page LinkedIn de l'entreprise" : "Site de l'entreprise"]);
  if (s.careers) links.push([s.careers, "Offres et candidatures"]);
  if (sharedUrl && ![s.site, s.careers].some((u) => u && host(u) === host(sharedUrl))) links.push([sharedUrl, "Page carrières partagée par un étudiant"]);
  const ch = [...new Set(c.items.map((x) => x.channel).filter(Boolean))];
  const how = ch.includes("Candidature spontanée")
    ? "Les étudiants y sont entrés par candidature spontanée : écris directement à l'entreprise, puis relance quelques jours après."
    : ch.length ? `Les étudiants ont trouvé leur place via : ${esc(list(ch.map((k) => lower1(k).replace(/^via\s+/i, ""))))}.` : "Les étudiants conseillent souvent la candidature spontanée, avec une relance quelques jours après.";
  const best = c.items.slice().sort((a, b) => richness(b) - richness(a) || String(b.created_at).localeCompare(String(a.created_at)));
  // Entreprises proches : même ville d'abord, puis même pays, même domaine, même type de contrat.
  // À score égal, un ordre propre à chaque fiche (et stable d'un build à l'autre) remplace l'ordre
  // alphabétique, qui renvoyait toujours vers les mêmes entreprises en A.
  const cities = new Set(c.items.map((x) => norm(x.city)).filter(Boolean));
  const near = (o) =>
    (o.items.some((x) => cities.has(norm(x.city))) ? 4 : 0) +
    (o.countries.some((k) => c.countries.includes(k)) ? 2 : 0) +
    (o.domains.some((d) => c.domains.includes(d)) ? 1 : 0) +
    (o.types.some((t) => c.types.includes(t)) ? 0.5 : 0);
  const related = companies
    .filter((o) => o.slug !== c.slug && near(o) >= 1)
    .map((o) => ({ o, s: near(o), r: hash(c.slug + "|" + o.slug) }))
    .sort((a, b) => b.s - a.s || a.r - b.r)
    .slice(0, 6)
    .map((e) => e.o);
  const FAQ = companyFaq(c);
  const cr = [["/", "Accueil"], ["/entreprises", "Entreprises"], [`/entreprises/${c.slug}`, c.name]];
  const facts = [
    ["Gratification", [...new Set(c.items.map((x) => x.pay).filter(Boolean))].join(" · ") || "Non précisée"],
    ["Durée", [...new Set(c.items.map((x) => x.duration).filter(Boolean))].join(" · ") || "Non précisée"],
    ["Type", c.types.join(" · ")],
    ...(c.items.some(stayed) ? [["Après le stage", c.items.filter(stayed).length > 1 ? `${c.items.filter(stayed).length} se sont vu proposer de rester` : "Une proposition pour rester"]] : []),
  ];
  const body = `
<section class="pagehead"><div class="wrap cohead">
  ${crumbs(cr)}
  <div class="cohead__grid">
    <div class="cohead__id">${logo(c.name, "l")}
      <div><h1 class="h1"><span class="h1__pre">${noun === "expérience" ? "Avis d'étudiants sur" : `Avis ${deNoun(noun)} chez`}</span> ${esc(c.name)}</h1>
      <p class="cohead__sub">${n > 1 ? `${n} témoignages d'étudiants` : "1 témoignage d'étudiant"} · ${esc(c.places.join(" ; "))}</p></div></div>
    <div class="cohead__stamp">${stamp(4, c.slug, "l", n > 1 ? `${n} avis relus` : "1 avis relu")}</div>
  </div>
  <dl class="facts">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
  <div class="coacts">
    ${links.length ? (() => { const go = links.find((l) => /candidatures|carrières/i.test(l[1])) || links[0]; return `<a class="btn btn--ink" href="${esc(go[0])}" target="_blank" rel="noopener nofollow">${/candidatures|carrières/i.test(go[1]) ? "Postuler sur" : "Contacter via"} ${esc(host(go[0]))} ↗</a>`; })() : ""}
    <a class="btn btn--ghost" href="#temoignages">${n > 1 ? `Lire les ${n} avis` : "Lire l'avis"}</a>
    ${c.offers.length ? `<a class="tlink" href="#offres">${plural(c.offers.length, "offre en cours", "offres en cours")}</a>` : ""}
  </div>
  <div class="cobrief">
    <div class="brief brief--plain"><p class="lbl">Ce que fait l'entreprise${companyInfo(c.name, c.items).sector ? ` · ${esc(companyInfo(c.name, c.items).sector)}` : ""}</p><p>${esc(companyInfo(c.name, c.items).about)}</p></div>
    <div class="brief"><p class="lbl">En bref</p><p>${companySummary(c)}</p></div>
  </div>
</div></section>

<section class="section section--tight"><div class="wrap cobody">
  <div class="cobody__main" id="temoignages">
    <h2 class="h2 h2--s">${n > 1 ? `Les ${n} témoignages` : "Le témoignage"}</h2>
    <div class="tickets tickets--one">${best.map((x) => ticket(x, { full: true, link: false, h: 3 })).join("")}</div>
  </div>
  <aside class="cobody__side" aria-label="Postuler chez ${esc(c.name)}">
    <div class="card">
      <h2 class="h3">Postuler chez ${esc(c.name)}</h2>
      ${links.length ? `<ul class="golinks">${links.map(([u, t]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener nofollow"><span><b>${t}</b><small>${esc(host(u))}</small></span><span aria-hidden="true">↗</span></a></li>`).join("")}</ul>` : ""}
      <p>${how}</p>
    </div>
    ${c.offers.length ? `<div class="card" id="offres"><h2 class="h3">Offres en cours</h2><ul class="golinks">${c.offers.map((o) => `<li><a href="${esc(safeUrl(o.url) || "/offres")}" target="_blank" rel="noopener nofollow"><span><b>${esc(o.title)}</b><small>${esc([o.city, o.country].filter(Boolean).join(", "))} · ${frDate(o.posted_at)}</small></span><span aria-hidden="true">↗</span></a></li>`).join("")}</ul></div>` : ""}
    <div class="card card--signal">
      <h2 class="h3">Tu es passé par ${esc(c.name)} ?</h2>
      <p>Ajoute ton témoignage : chaque avis rend la fiche plus juste.</p>
      <a class="btn btn--ink btn--block" href="/partager?entreprise=${encodeURIComponent(c.name)}">Ajouter mon témoignage</a>
    </div>
    ${share(`/entreprises/${c.slug}`, `Les avis de stage chez ${c.name} :`)}
  </aside>
</div></section>

${reportBlock(c)}
${faq(FAQ, { title: `Questions sur ${theNoun(noun)} chez ${esc(c.name)}` })}

${pupilBlock(c)}
${related.length ? `<section class="section section--white" aria-labelledby="rel-h"><div class="wrap">
  <div class="shead"><h2 class="h2 h2--s" id="rel-h">Entreprises proches</h2><a class="tlink" href="/entreprises">Tout l'annuaire</a></div>
  <ul class="corows">${related.map((o) => companyRow(o)).join("")}</ul></div></section>` : ""}

<div class="sheet" data-report-sheet hidden>
  <form class="sheet__in card" data-report-form>
    <h2 class="h3">Signaler ce témoignage</h2>
    <label class="field"><span>Pourquoi ?</span><select name="reason"><option>Information fausse</option><option>Donnée personnelle visible</option><option>Contenu offensant</option><option>Doublon</option><option>Autre</option></select></label>
    <label class="field"><span>Précision (facultatif)</span><input name="more" maxlength="300"></label>
    <div class="sheet__acts"><button class="btn btn--ghost" type="button" data-report-close>Annuler</button><button class="btn btn--ink" type="submit">Envoyer le signalement</button></div>
  </form>
</div>`;

  return {
    path: `/entreprises/${c.slug}`,
    html: page({
      path: `/entreprises/${c.slug}`,
      title: `${typeTitle(c.types)} chez ${c.name} : avis ${REPORTS[norm(c.name)] ? "et rapport de stage" : "d'étudiants"} | Stagavis`,
      description: `Avis ${deNoun(noun)} chez ${c.name} : ${n > 1 ? `${n} témoignages d'étudiants` : "1 témoignage d'étudiant"} (${c.places.map((p) => p.split(",")[0]).join(", ")}). ${REPORTS[norm(c.name)] ? "Missions, gratification, et les repères pour ton rapport de stage." : "Missions, gratification, recrutement et conseils pour postuler."}`,
      body,
      jsonld: [crumbsLd(cr), faqLd(FAQ)],
      ogImage: `/assets/og/entreprise-${c.slug}.png`,
      scripts: ["/assets/js/company.mjs"],
      type: "article",
    }),
  };
}

/* ============================================================
   DESTINATIONS
   ============================================================ */
const ZONE_NOTES = {
  fr: [
    ["Convention de stage", "Obligatoire pour tout stage : elle est signée par ton école, l'entreprise et toi avant le début du stage."],
    ["Gratification", "Obligatoire au-delà de deux mois de stage (plus de 308 heures). En 2026, le minimum légal est de 4,50 € par heure, soit environ 680 € pour un mois complet à 35 heures par semaine. <a href=\"/guides/gratification-de-stage\">Tout comprendre sur la gratification</a>."],
  ],
  ue: [
    ["Visa", "Aucun visa ni permis de travail pour un citoyen de l'Union européenne. Au-delà de trois mois, certains pays demandent de t'enregistrer auprès de la commune."],
    ["Santé", "Demande ta carte européenne d'assurance maladie (CEAM) à ta caisse avant de partir, et vérifie que ta convention couvre ta responsabilité civile à l'étranger."],
    ["Gratification", "Le minimum français ne s'applique pas : elle dépend du pays et de l'entreprise. Regarde ce que déclarent les étudiants ci-dessus."],
  ],
  uk: [
    ["Visa", "Depuis le Brexit, un stage au Royaume-Uni demande en général un visa (Temporary Worker, Government Authorised Exchange) obtenu via un organisme sponsor agréé. Anticipe plusieurs semaines."],
  ],
  us: [
    ["Visa", "Un stage aux États-Unis passe en général par un visa J-1 « Intern », délivré via un organisme sponsor agréé par le Département d'État, avec des frais et un entretien au consulat. Compte plusieurs semaines de démarches."],
    ["Gratification", "Pas de minimum français : elle dépend de l'entreprise. Prévois le coût de la vie, souvent élevé dans les grandes villes."],
  ],
  ca: [
    ["Visa", "Pour un stage obligatoire dans ton cursus, le programme Expérience internationale Canada propose la catégorie « Stage coop (international) », avec un permis de travail dédié. Les places sont limitées : anticipe."],
  ],
  th: [
    ["Visa", "Un stage en Thaïlande demande un visa adapté (non-immigrant) et, selon les cas, un permis de travail. Les règles évoluent : vérifie auprès de l'ambassade de Thaïlande avant de signer ta convention."],
    ["Gratification", "Pas de minimum français : de nombreux stages y sont peu ou pas payés. Calcule ton budget logement et vie courante avant de dire oui."],
  ],
  monde: [
    ["Visa", "Renseigne-toi auprès de l'ambassade du pays sur le visa adapté à un stage avant de signer ta convention : un visa touriste ne suffit généralement pas pour travailler."],
  ],
};
const ALWAYS_ABROAD = [
  ["Convention de stage", "Elle reste obligatoire à l'étranger : signée par ton école, l'entreprise et toi. Fais-la valider tôt, certaines écoles demandent plusieurs semaines."],
  ["Avant de partir", "Inscris-toi sur Ariane, le service du ministère des Affaires étrangères qui permet d'être contacté en cas de crise, et lis la fiche pays de France Diplomatie."],
];

export function destinationsIndex(D) {
  const { countries, france } = D;
  const cr = [["/", "Accueil"], ["/destinations", "Stage à l'étranger"]];
  const ab = countries.filter((c) => c.slug !== "france");
  const nAb = ab.reduce((a, c) => a + c.items.length, 0);
  const regs = france ? france.regions.filter((r) => r.items.length || r.offers.length) : [];
  const body = `
<section class="pagehead"><div class="wrap">
  ${crumbs(cr)}
  <h1 class="h1">Stage à l'étranger, pays par pays</h1>
  <p class="lead">${plural(ab.length, "pays raconté", "pays racontés")} par ${plural(nAb, "étudiant", "étudiants")}. Choisis une destination pour lire les témoignages, voir les entreprises et préparer ton départ : visa, convention, logement.</p>
  ${testBand("/quel-stage-choisir#p=etranger", "Tu ne sais pas où partir ?", "Langue, budget, soleil, visa : le test te propose trois pays.")}
</div></section>
<section class="section section--tight"><div class="wrap">
  <div class="dests dests--index">${ab.map((c) => destCard(c)).join("")}</div>
  ${france ? `<div class="alertcta" style="margin-top:var(--s-7)"><div><b>Tu cherches plutôt en France ?</b><p>${plural(france.items.length, "témoignage", "témoignages")} et ${plural(france.offers.length, "offre", "offres")}, classés par région et par ville${regs.length ? ` : ${esc(list(regs.map((r) => r.name)))}` : ""}.</p></div><a class="btn btn--ink" href="/france">Stage en France</a></div>` : ""}
</div></section>`;
  return {
    path: "/destinations",
    html: page({
      path: "/destinations",
      title: `Stage à l'étranger : avis et conseils par pays | Stagavis`,
      description: `${ab.length} pays racontés par des étudiants : Thaïlande, Pays-Bas, Malte, Irlande… Les témoignages de stage à l'étranger par pays et l'essentiel pour partir : visa, convention, logement.`,
      body,
      jsonld: [crumbsLd(cr)],
    }),
  };
}

export function destinationPage(D, ct) {
  const { companies, countries } = D;
  const n = ct.items.length;
  const inC = inCountry(ct.name);
  const paid = ct.items.filter(isPaid).length;
  const chans = [...countBy(ct.items, (x) => x.channel)].sort((a, b) => b[1] - a[1]);
  const cos = companies.filter((c) => ct.companies.includes(c.slug));
  const isFr = ct.slug === "france";
  const P0 = destHref(ct.slug);
  const cr = isFr ? [["/", "Accueil"], ["/france", "Stage en France"]] : [["/", "Accueil"], ["/destinations", "Stage à l'étranger"], [P0, ct.name]];
  const fr = isFr ? D.france : null;
  const fiche = isFr ? null : VISA_BY[norm(ct.name)] || null;
  const notes = isFr ? ZONE_NOTES.fr : fiche ? [["Visa", fiche.visa], ...fiche.notes, ...(fiche.french ? [] : [ACCIDENT_NOTE, ...ALWAYS_ABROAD])] : [...(ZONE_NOTES[ct.meta.zone] || ZONE_NOTES.monde), ...ALWAYS_ABROAD];
  const lifeTips = ct.items.filter((x) => x.details && (x.details.housing || x.details.visa || x.details.settle_tip));
  const payList = [...countBy(ct.items, (x) => x.pay)].sort((a, b) => b[1] - a[1]).map(([k, v]) => (n > 1 ? `${lower1(k)} (${v})` : lower1(k)));
  const summary = `${plural(n, "étudiant raconte", "étudiants racontent")} ${n > 1 ? "leur" : "son"} expérience ${esc(inC)} sur Stagavis, chez ${plural(cos.length, "entreprise", "entreprises")}${ct.cities.length ? ` (${esc(list(ct.cities))})` : ""}.${payList.length ? ` Gratification déclarée : ${esc(list(payList))}.` : ""}${chans.length ? ` Canal le plus cité pour trouver sa place : ${esc(lower1(chans[0][0]))}.` : ""}`;
  const FAQ = [
    [`Comment trouver un stage ${inC} ?`, `${chans.length ? `D'après ${plural(n, "témoignage", "témoignages")} : ${esc(list(chans.map(([k, v]) => `${lower1(k)} (${v})`)))}.` : ""} ${ct.items.filter((x) => clean(x.advice)).slice(0, 2).map((x) => `${adviceBy(x)} : « ${esc(x.advice)} »`).join(" ")}`.trim()],
    [`Un stage ${inC} est-il payé ?`, `Sur ${plural(n, "témoignage", "témoignages")}, ${paid ? `${paid} ${paid > 1 ? "déclarent" : "déclare"} une gratification` : "aucun ne déclare de gratification"}. ${payDetail(ct.items)}`],
    [`Dans quelles entreprises faire un stage ${inC} ?`, `Les étudiants de Stagavis ont fait leur stage ${esc(inC)} chez ${esc(list(cos.map((c) => `${c.name}${c.places.length ? ` (${c.places.slice(0, 2).join(", ")})` : ""}`)))}. Chaque fiche entreprise détaille leurs missions, la gratification et la façon dont ils ont été recrutés.`],
    ...(ct.slug !== "france" ? [[`Faut-il un visa pour un stage ${inC} ?`, fiche ? `${esc(fiche.visa)} Règles vérifiées le ${frDate(VISA_CHECKED)} sur les sites officiels.` : (ZONE_NOTES[ct.meta.zone] || ZONE_NOTES.monde).find((z) => z[0] === "Visa")?.[1] || ""]] : []),
  ].filter((q) => q[1]);
  const heroKey = ct.meta.photo;
  const place = PLACES[norm(ct.name)];
  const cityCount = countBy(ct.items, (x) => clean(x.city));
  const cityCards = [...cityCount].sort((a, b) => b[1] - a[1]).map(([c, k]) => ({ k, p: PLACES[norm(c)] })).filter((e) => e.p && e.p.intro && norm(e.p.name) !== norm(ct.name)).slice(0, 6);
  const kpis = [
    ["Témoignages", String(n), n > 1 ? "relus avant publication" : "relu avant publication"],
    ["Payés", `${paid}<small>/${n}</small>`, paid ? (paid === n ? "tous déclarent une gratification" : `${paid > 1 ? "déclarent" : "déclare"} une gratification`) : n > 1 ? "aucun ne déclare de gratification" : "stage non rémunéré"],
    ["Entreprises", String(cos.length), ct.cities.length ? esc(ct.cities.slice(0, 3).join(", ")) + (ct.cities.length > 3 ? "…" : "") : ""],
    ...(chans.length ? [["Canal n° 1", esc(chans[0][0]), `cité ${chans[0][1] > 1 ? `${chans[0][1]} fois` : "une fois"}`]] : []),
  ];
  const nav = [...(fr ? [["regions", "Régions et villes"]] : []), ["temoignages", "Témoignages"], fr ? null : cityCards.length ? ["villes", cityCards.length > 1 ? "Les villes" : "La ville"] : null, ["essentiel", "L'essentiel"], ct.offers.length ? ["offres", "Offres"] : null, ["questions", "Questions"]].filter(Boolean);
  const sameZone = countries.filter((c) => c.slug !== ct.slug && c.meta.zone === ct.meta.zone);
  const others = [...sameZone, ...countries.filter((c) => c.slug !== ct.slug && c.meta.zone !== ct.meta.zone)].slice(0, 4);
  const guide = ct.slug === "france" ? ["/guides/gratification-de-stage", "Gratification de stage : combien touchent vraiment les étudiants"] : ["/guides/stage-a-l-etranger", "Trouver un stage à l'étranger : la méthode de ceux qui l'ont fait"];
  const body = `
<section class="dhero${heroKey ? "" : " dhero--plain"}">
  ${heroKey ? `<div class="dhero__img grain dust">${photo(heroKey, { eager: true, sizes: "100vw" })}</div>` : ""}
  <div class="wrap dhero__in">
    ${crumbs(cr)}
    <p class="dhero__iso mono">${esc(ct.meta.iso)}</p>
    <h1 class="display display--s">Stage ${esc(inC)}</h1>
    <p class="dhero__sub">${n > 1 ? `${n} témoignages d'étudiants` : "1 témoignage d'étudiant"} · ${plural(cos.length, "entreprise", "entreprises")}${ct.cities.length ? ` · ${esc(ct.cities.slice(0, 4).join(", "))}` : ""}</p>
  </div>
</section>

<nav class="rv-nav dnav" aria-label="Sections de la page"><div class="wrap"><ul>${nav.map(([id, l]) => `<li><a href="#${id}">${l}</a></li>`).join("")}</ul></div></nav>

<section class="dlead"><div class="wrap dlead__grid">
  <div class="dlead__txt">
    <p class="lbl">${esc(ct.name.split(" / ")[0])} en bref</p>
    ${place && place.intro ? `<p class="dlead__intro">${esc(place.intro)}</p>` : ""}
    <p class="dlead__sum">${summary}</p>
  </div>
  <dl class="dkpis">${kpis.map(([k, v, s]) => `<div class="dkpi${/^\d/.test(v) ? "" : " dkpi--txt"}"><dt>${k}</dt><dd><b>${v}</b>${s ? `<span>${s}</span>` : ""}</dd></div>`).join("")}</dl>
</div></section>

${fr ? frRegionsSection(fr) : ""}
${DEST_VIDEOS[ct.slug] ? `<section class="section section--tight dvid-sec" aria-labelledby="vid-h"><div class="wrap dvid">
  <video class="dvid__v" controls muted playsinline preload="none" poster="/assets/img/video/destination-${ct.slug}-${DEST_VIDEOS[ct.slug]}.jpg" aria-describedby="vid-d"><source src="/assets/img/video/destination-${ct.slug}-${DEST_VIDEOS[ct.slug]}.mp4" type="video/mp4"></video>
  <div class="dvid__t">
    <p class="lbl">La vidéo</p>
    <h2 class="h2 h2--s" id="vid-h">Le stage ${esc(inC)} en vidéo</h2>
    <p id="vid-d">Les entreprises où sont allés les étudiants, le visa, leurs conseils et quelques idées pour le week-end. Les chiffres viennent des témoignages publiés, le visa de la fiche vérifiée plus bas.</p>
  </div>
</div></section>` : ""}
<section class="section section--tight dsec" id="temoignages" aria-labelledby="tem-h"><div class="wrap">
  <div class="dgrid">
    <div>
      <h2 class="h2 h2--s" id="tem-h">${n > 1 ? `Les ${n} témoignages de stage ${esc(inC)}` : `Le témoignage de stage ${esc(inC)}`}</h2>
      ${tickets(ct.items.slice(0, 6))}
      ${n > 6 ? `<details class="dmore"><summary class="btn btn--ghost">${n - 6 > 1 ? `Voir les ${n - 6} autres témoignages` : "Voir l'autre témoignage"}</summary>${tickets(ct.items.slice(6))}</details>` : ""}
    </div>
    <aside class="dside">
      <div class="card"><h2 class="h3">Les entreprises</h2><ul class="corows corows--side">${cos.slice().sort((a, b) => b.items.length - a.items.length || a.name.localeCompare(b.name, "fr")).slice(0, 6).map((c) => companyRow(c)).join("")}</ul>${cos.length > 6 ? `<a class="tlink dside__more" href="/entreprises">L'annuaire des entreprises</a>` : ""}</div>
      <div class="card"><h2 class="h3">Gratification déclarée</h2>${bars(PAY.map((p) => [p, ct.items.filter((x) => x.pay === p).length]).filter((e) => e[1]), n)}</div>
      <div class="card"><h2 class="h3">Être prévenu ${esc(inC)}</h2><p class="dside__p">Reçois par mail les prochains témoignages publiés ${esc(inC)}.</p><a class="btn btn--ink btn--s" href="/alertes?pays=${encodeURIComponent(ct.name)}">Créer mon alerte</a></div>
      <div class="card card--signal"><h2 class="h3">Tu as fait un stage ${esc(inC)} ?</h2><p>Cinq minutes pour raconter ton stage et aider ceux qui partent après toi.</p><a class="btn btn--signal btn--s" href="/partager">Raconter mon stage</a></div>
    </aside>
  </div>
</div></section>

${!fr && cityCards.length ? `<section class="section section--tight dsec dcities-sec" id="villes" aria-labelledby="villes-h"><div class="wrap">
  <h2 class="h2 h2--s" id="villes-h">${cityCards.length > 1 ? `Les villes où ils ont fait leur stage` : `La ville où ${n > 1 ? "ils ont" : "il a"} fait ${n > 1 ? "leur" : "son"} stage`}</h2>
  <div class="dcities">${cityCards.map(({ k, p }) => `<article class="dcity"><p class="dcity__c mono">${plural(k, "témoignage", "témoignages")}</p><h3 class="dcity__n">${esc(p.name)}</h3><p class="dcity__i">${esc(p.intro)}</p>${p.tips.length ? `<dl class="dcity__tips">${p.tips.map(([t, d]) => `<div><dt>${t}</dt><dd>${esc(d)}</dd></div>`).join("")}</dl>` : ""}</article>`).join("")}</div>
</div></section>` : ""}

<section class="section section--white dsec" id="essentiel" aria-labelledby="go-h"><div class="wrap dess">
  <div class="dess__head">
    <h2 class="h2" id="go-h">${ct.slug === "france" ? "Le cadre d'un stage en France" : `Partir en stage ${esc(inC)} : l'essentiel`}</h2>
    <p>${fiche ? `Visa, démarches et santé ${esc(inC)}, vérifiés le ${frDate(VISA_CHECKED)} sur les sites officiels. Les règles évoluent : relis les sources avant de signer.` : "Les règles générales à connaître avant de signer. Elles évoluent : vérifie toujours sur les sites officiels."}</p>
    ${ct.meta.diplo ? `<p class="official">Sources officielles : <a href="https://www.diplomatie.gouv.fr/fr/information-par-pays/${ct.meta.diplo}/" target="_blank" rel="noopener">fiche ${esc(ct.name.split(" / ")[0])} de France Diplomatie</a> · <a href="https://pastel.diplomatie.gouv.fr/fildariane/" target="_blank" rel="noopener">inscription Ariane</a></p>` : ct.slug === "france" ? `<p class="official">Source officielle : <a href="https://entreprendre.service-public.gouv.fr/vosdroits/F32131" target="_blank" rel="noopener">gratification minimale d'un stagiaire, Service-Public</a></p>` : ""}
    ${fiche ? `<details class="dsrc"><summary>Les ${fiche.sources.length} sources de cette fiche</summary><ul>${fiche.sources.map(([l, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(l)}</a></li>`).join("")}</ul></details>` : ""}
    <a class="dess__guide" href="${guide[0]}"><span class="lbl">Le guide</span><b>${guide[1]}</b><span aria-hidden="true">→</span></a>
  </div>
  <dl class="dess__list">${notes.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join("")}</dl>
  ${lifeTips.length ? `<div class="life">${lifeTips.map((x) => `<blockquote class="lifeq"><p>${esc([x.details.housing && `Logement : ${x.details.housing}${x.details.rent ? ` (${x.details.rent})` : ""}.`, x.details.visa && `Démarches : ${x.details.visa}`, x.details.settle_tip].filter(Boolean).join(" "))}</p><footer>${esc(author(x))}, ${esc(x.company)}</footer></blockquote>`).join("")}</div>` : ""}
</div></section>
${ct.offers.length ? `<section class="section section--tight dsec" id="offres" aria-labelledby="doff-h"><div class="wrap">
  <div class="shead"><h2 class="h2 h2--s" id="doff-h">Offres de stage ${esc(inC)}</h2><a class="tlink" href="/offres">Toutes les offres</a></div>
  <div class="offers">${ct.offers.slice(0, 6).map((o) => offerRow(o, D.X)).join("")}</div></div></section>` : ""}
<div id="questions" class="dsec">${faq(FAQ, { title: `Questions sur le stage ${esc(inC)}` })}</div>
<section class="section section--tight section--white" aria-labelledby="other-h"><div class="wrap">
  <div class="shead"><h2 class="h2 h2--s" id="other-h">${isFr ? "Et à l'étranger" : sameZone.length ? "Destinations proches" : "Autres destinations"}</h2><a class="tlink" href="/destinations">${isFr ? "Tous les pays" : "Toutes les destinations"}</a></div>
  <div class="dests dests--4">${others.map((c) => destCard(c)).join("")}</div>
</div></section>`;
  return {
    path: P0,
    html: page({
      path: P0,
      title: isFr ? `Stage en France : avis d'étudiants par région et par ville | Stagavis` : `Stage ${inC} : avis, salaire et visa | Stagavis`,
      description: `${n > 1 ? `${n} témoignages d'étudiants sur leur` : "Le témoignage d'un étudiant sur son"} stage ${inC}${ct.cities.length ? ` (${ct.cities.slice(0, 3).join(", ")})` : ""} : entreprises, gratification, recrutement${ct.slug === "france" ? ", convention" : ", visa, logement"}. Relus avant publication.`,
      body,
      jsonld: [crumbsLd(cr), faqLd(FAQ), { "@context": "https://schema.org", "@type": "CollectionPage", name: `Stage ${inC} : avis d'étudiants`, url: abs(P0), inLanguage: "fr-FR", isPartOf: { "@id": abs("/") + "#site" }, ...(heroKey ? { primaryImageOfPage: { "@type": "ImageObject", url: PHOTOS[heroKey].remote ? photoUrl(heroKey, 1200) : abs(photoUrl(heroKey, 1200)) } } : {}), about: { "@type": "Country", name: ct.name.split(" / ")[0] }, mainEntity: { "@type": "ItemList", numberOfItems: n, itemListElement: ct.items.map((x, i) => ({ "@type": "ListItem", position: i + 1, url: abs(reviewPath(x)), name: `${x.role || "Stage"} chez ${x.company}` })) } }],
      ogImage: `/assets/og/destination-${ct.slug}.png`,
      preload: heroKey ? `<link rel="preload" as="image" href="${photoUrl(heroKey, 1800)}" imagesrcset="${photoSrcset(heroKey)}" imagesizes="100vw">` : "",
      bodyClass: heroKey ? "has-dhero" : "",
    }),
  };
}

/* ============================================================
   STAGE EN FRANCE : RÉGIONS ET VILLES
   ============================================================ */
const counts = (a) => [a.items.length ? plural(a.items.length, "témoignage", "témoignages") : "", a.offers.length ? plural(a.offers.length, "offre", "offres") : ""].filter(Boolean).join(" · ") || "Aucun témoignage pour l'instant";

function regionCard(r) {
  const key = PHOTOS[`fr-${r.slug}`] ? `fr-${r.slug}` : null;
  return `<a class="dest" href="${r.path}">
    <span class="dest__img">${key ? photo(key, { sizes: "(min-width: 1100px) 240px, (min-width: 700px) 30vw, 46vw", alt: "" }) : `<span class="dest__ph" aria-hidden="true">FR</span>`}</span>
    <span class="dest__txt"><span class="dest__iso mono">${esc(r.cities.filter((c) => c.items.length || c.offers.length).length)} villes</span><span class="dest__n">${esc(r.name)}</span><span class="dest__c">${counts(r)}</span></span>
  </a>`;
}

const cityChip = (c, here = "") => (c.path && c.path !== here ? `<a class="chip chip--btn" href="${c.path}">${esc(c.name)}${c.items.length ? ` <b>${c.items.length}</b>` : ""}</a>` : `<span class="chip">${esc(c.name)}${c.items.length ? ` <b class="mono">${c.items.length}</b>` : ""}</span>`);

function frRegionsSection(fr) {
  const withPage = fr.cities.filter((c) => c.path);
  return `<section class="section section--tight dsec" id="regions" aria-labelledby="reg-h"><div class="wrap">
  <h2 class="h2 h2--s" id="reg-h">Stage en France, par région</h2>
  <div class="dests dests--4">${fr.regions.map(regionCard).join("")}</div>
  ${withPage.length ? `<h3 class="h3" style="margin-top:var(--s-6)">Par ville</h3><p class="chips">${withPage.map((c) => cityChip(c)).join("")}</p>` : ""}
  ${fr.elsewhere.length ? `<p class="dside__p" style="margin-top:var(--s-4)">Ailleurs en France : ${esc(list(fr.elsewhere.map((c) => c.name)))}.</p>` : ""}
</div></section>`;
}

// Page d'une région (kind = "region") ou d'une ville (kind = "city") de France.
// Libellé « dans la zone » des offres, pour les liens des pages France.
const ZONE_IN = { "Pays basque & Landes": "au Pays basque et dans les Landes", "Béarn & Bigorre": "en Béarn et Bigorre", "Bordeaux & Nouvelle-Aquitaine": "à Bordeaux et en Nouvelle-Aquitaine", "Étranger": "à l'étranger" };
export function franceAreaPage(D, a, kind) {
  const { companies, france } = D;
  const isCity = kind === "city";
  const region = isCity ? france.regions.find((r) => r.slug === a.region) || null : a;
  const inA = isCity ? `à ${a.name}` : a.in;
  const path = a.path;
  const n = a.items.length;
  const no = a.offers.length;
  const items = a.items;
  const cos = companies.filter((c) => items.some((x) => x.cslug === c.slug));
  const paid = items.filter(isPaid).length;
  const chans = [...countBy(items, (x) => x.channel)].sort((p, q) => q[1] - p[1]);
  const place = PLACES[isCity ? norm(a.name) : a.main] || null;
  const intro = isCity ? (place && place.intro) || "" : a.intro;
  const heroKey = region && PHOTOS[`fr-${region.slug}`] ? `fr-${region.slug}` : null;
  const cr = [["/", "Accueil"], ["/france", "Stage en France"], ...(isCity && region ? [[region.path, region.name]] : []), [path, a.name]];
  const payList = [...countBy(items, (x) => x.pay)].sort((p, q) => q[1] - p[1]).map(([k, v]) => (n > 1 ? `${lower1(k)} (${v})` : lower1(k)));
  const summary = n
    ? `${plural(n, "étudiant raconte", "étudiants racontent")} ${n > 1 ? "leur" : "son"} expérience ${esc(inA)} sur Stagavis, chez ${plural(cos.length, "entreprise", "entreprises")}.${payList.length ? ` Gratification déclarée : ${esc(list(payList))}.` : ""}${chans.length ? ` Canal le plus cité pour trouver sa place : ${esc(lower1(chans[0][0]))}.` : ""}`
    : `Personne n'a encore raconté son stage ${esc(inA)} sur Stagavis.${no ? ` En attendant, voici ${no > 1 ? `les ${no} offres` : "l'offre"} du moment.` : ""}`;
  const kpis = [
    ...(n ? [["Témoignages", String(n), n > 1 ? "relus avant publication" : "relu avant publication"], ["Payés", `${paid}<small>/${n}</small>`, paid ? `${paid > 1 ? "déclarent" : "déclare"} une gratification` : n > 1 ? "aucun ne déclare de gratification" : "stage non rémunéré"], ["Entreprises", String(cos.length), ""]] : [["Témoignages", "0", "sois le premier"]]),
    ["Offres", String(no), no ? "en ce moment" : "aucune pour l'instant"],
  ];
  // Zone des offres la plus représentée (les offres sont classées par zone sur /offres).
  const zone = [...countBy(a.offers, (o) => o.zone)].sort((p, q) => q[1] - p[1])[0]?.[0] || "";
  const zoneHref = zone ? `/offres?zone=${encodeURIComponent(zone)}` : "/offres";
  const subCities = isCity ? [] : a.cities.filter((c) => c.items.length || c.offers.length);
  const siblings = isCity && region ? region.cities.filter((c) => c.path && c.slug !== a.slug) : france.regions.filter((r) => r.slug !== a.slug);
  const FAQ = n ? [
    [`Comment trouver un stage ${inA} ?`, `${chans.length ? `D'après ${plural(n, "témoignage", "témoignages")} : ${esc(list(chans.map(([k, v]) => `${lower1(k)} (${v})`)))}.` : ""} ${items.filter((x) => clean(x.advice)).slice(0, 2).map((x) => `${adviceBy(x)} : « ${esc(x.advice)} »`).join(" ")}`.trim()],
    [`Un stage ${inA} est-il payé ?`, `Sur ${plural(n, "témoignage", "témoignages")}, ${paid ? `${paid} ${paid > 1 ? "déclarent" : "déclare"} une gratification` : "aucun ne déclare de gratification"}. ${payDetail(items)} En France, la gratification est obligatoire au-delà de deux mois de stage.`],
    [`Dans quelles entreprises faire un stage ${inA} ?`, `Les étudiants de Stagavis ont fait leur stage ${inA} chez ${esc(list(cos.map((c) => c.name)))}. Chaque fiche entreprise détaille leurs missions, la gratification et la façon dont ils ont été recrutés.`],
  ].filter((q) => q[1]) : [];
  const nav = [["temoignages", "Témoignages"], subCities.length ? ["villes", "Les villes"] : null, no ? ["offres", "Offres"] : null, FAQ.length ? ["questions", "Questions"] : null].filter(Boolean);
  const body = `
<section class="dhero${heroKey ? "" : " dhero--plain"}">
  ${heroKey ? `<div class="dhero__img grain dust">${photo(heroKey, { eager: true, sizes: "100vw" })}</div>` : ""}
  <div class="wrap dhero__in">
    ${crumbs(cr)}
    <p class="dhero__iso mono">${isCity && region ? esc(region.name) : "France"}</p>
    <h1 class="display display--s">Stage ${esc(inA)}</h1>
    <p class="dhero__sub">${counts(a)}${subCities.length ? ` · ${esc(subCities.slice(0, 4).map((c) => c.name).join(", "))}${subCities.length > 4 ? "…" : ""}` : ""}</p>
  </div>
</section>

<nav class="rv-nav dnav" aria-label="Sections de la page"><div class="wrap"><ul>${nav.map(([id, l]) => `<li><a href="#${id}">${l}</a></li>`).join("")}</ul></div></nav>

<section class="dlead"><div class="wrap dlead__grid">
  <div class="dlead__txt">
    <p class="lbl">${esc(a.name)} en bref</p>
    ${intro ? `<p class="dlead__intro">${esc(intro)}</p>` : ""}
    <p class="dlead__sum">${summary}</p>
  </div>
  <dl class="dkpis">${kpis.map(([k, v, t]) => `<div class="dkpi"><dt>${k}</dt><dd><b>${v}</b>${t ? `<span>${t}</span>` : ""}</dd></div>`).join("")}</dl>
</div></section>

<section class="section section--tight dsec" id="temoignages" aria-labelledby="tem-h"><div class="wrap">
  <div class="dgrid">
    <div>
      <h2 class="h2 h2--s" id="tem-h">${n > 1 ? `Les ${n} témoignages de stage ${esc(inA)}` : n ? `Le témoignage de stage ${esc(inA)}` : `Sois le premier à raconter ton stage ${esc(inA)}`}</h2>
      ${n ? tickets(items.slice(0, 6)) : `<div class="card card--signal"><p>Tu as fait un stage, une alternance ou un job ${esc(inA)} ? Raconte-le en cinq minutes : ton témoignage aidera les prochains à choisir.</p><a class="btn btn--signal" href="/partager">Raconter mon stage</a></div>`}
      ${n > 6 ? `<details class="dmore"><summary class="btn btn--ghost">${n - 6 > 1 ? `Voir les ${n - 6} autres témoignages` : "Voir l'autre témoignage"}</summary>${tickets(items.slice(6))}</details>` : ""}
    </div>
    <aside class="dside">
      ${cos.length ? `<div class="card"><h2 class="h3">Les entreprises</h2><ul class="corows corows--side">${cos.slice().sort((p, q) => q.items.length - p.items.length || p.name.localeCompare(q.name, "fr")).slice(0, 6).map((c) => companyRow(c)).join("")}</ul></div>` : ""}
      ${n ? `<div class="card"><h2 class="h3">Gratification déclarée</h2>${bars(PAY.map((p) => [p, items.filter((x) => x.pay === p).length]).filter((e) => e[1]), n)}</div>` : ""}
      ${place && place.tips.length ? `<div class="card"><h2 class="h3">Vivre à ${esc(isCity ? a.name : place.name)}</h2><dl class="dcity__tips">${place.tips.map(([t, d]) => `<div><dt>${t}</dt><dd>${esc(d)}</dd></div>`).join("")}</dl></div>` : ""}
      ${n ? `<div class="card card--signal"><h2 class="h3">Tu as fait un stage ${esc(inA)} ?</h2><p>Cinq minutes pour raconter ton stage et aider ceux qui viennent après toi.</p><a class="btn btn--signal btn--s" href="/partager">Raconter mon stage</a></div>` : ""}
      <div class="card"><h2 class="h3">Être prévenu</h2><p class="dside__p">Reçois par mail les prochains témoignages et offres en France.</p><a class="btn btn--ink btn--s" href="/alertes?pays=France">Créer mon alerte</a></div>
    </aside>
  </div>
</div></section>

${subCities.length ? `<section class="section section--tight dsec" id="villes" aria-labelledby="villes-h"><div class="wrap">
  <h2 class="h2 h2--s" id="villes-h">Les villes ${esc(a.main ? "du secteur" : a.in)}</h2>
  <p class="chips">${subCities.map((c) => cityChip(c, path)).join("")}</p>
</div></section>` : ""}

${no ? `<section class="section section--tight dsec" id="offres" aria-labelledby="aoff-h"><div class="wrap">
  <div class="shead"><h2 class="h2 h2--s" id="aoff-h">Offres de stage ${esc(inA)}</h2><a class="tlink" href="${zoneHref}">${zone ? `Toutes les offres ${esc(ZONE_IN[zone] || "")}`.trim() : "Toutes les offres"}</a></div>
  <div class="offers">${a.offers.slice(0, 12).map((o) => offerRow(o, D.X)).join("")}</div>
  ${no > 12 ? `<details class="dmore"><summary class="btn btn--ghost">${no - 12 > 1 ? `Voir les ${no - 12} autres offres` : "Voir l'autre offre"}</summary><div class="offers">${a.offers.slice(12).map((o) => offerRow(o, D.X)).join("")}</div></details>` : ""}
</div></section>` : ""}
${FAQ.length ? `<div id="questions" class="dsec">${faq(FAQ, { title: `Questions sur le stage ${esc(inA)}` })}</div>` : ""}
<section class="section section--tight section--white" aria-labelledby="near-h"><div class="wrap">
  <div class="shead"><h2 class="h2 h2--s" id="near-h">${isCity ? (siblings.length ? `Ailleurs ${esc(region.in)}` : "Les régions") : "Les autres régions"}</h2><a class="tlink" href="/france">Stage en France</a></div>
  ${isCity ? (siblings.length ? `<p class="chips">${siblings.map((c) => cityChip(c)).join("")}</p>` : `<div class="dests dests--4">${france.regions.map(regionCard).join("")}</div>`) : `<div class="dests dests--4">${siblings.map(regionCard).join("")}</div>`}
</div></section>`;
  const desc = n
    ? `${n > 1 ? `${n} témoignages d'étudiants sur leur` : "Le témoignage d'un étudiant sur son"} stage ${inA} : entreprises, gratification, recrutement${no ? `, et ${plural(no, "offre", "offres")} du moment` : ""}.`
    : `${no ? `${plural(no, "offre", "offres")} de stage ${inA} en ce moment, ` : ""}et les témoignages d'étudiants sur leur stage ${inA} : entreprises, gratification, recrutement.`;
  return {
    path,
    html: page({
      path,
      title: `Stage ${inA} : avis d'étudiants et offres | Stagavis`,
      description: desc[0].toUpperCase() + desc.slice(1),
      body,
      jsonld: [crumbsLd(cr), ...(FAQ.length ? [faqLd(FAQ)] : []), { "@context": "https://schema.org", "@type": "CollectionPage", name: `Stage ${inA} : avis d'étudiants`, url: abs(path), inLanguage: "fr-FR", isPartOf: { "@id": abs("/") + "#site" }, about: { "@type": isCity ? "City" : "AdministrativeArea", name: a.name, containedInPlace: { "@type": "Country", name: "France" } }, mainEntity: { "@type": "ItemList", numberOfItems: n, itemListElement: items.map((x, i) => ({ "@type": "ListItem", position: i + 1, url: abs(reviewPath(x)), name: `${x.role || "Stage"} chez ${x.company}` })) } }],
      ogImage: "/assets/og/destination-france.png",
      preload: heroKey ? `<link rel="preload" as="image" href="${photoUrl(heroKey, 1800)}" imagesrcset="${photoSrcset(heroKey)}" imagesizes="100vw">` : "",
      bodyClass: heroKey ? "has-dhero" : "",
    }),
  };
}

/* ============================================================
   ÉCOLES
   ============================================================ */
export function schoolsIndex(D) {
  const { schools, X } = D;
  const cr = [["/", "Accueil"], ["/ecoles", "Écoles"]];
  const others = X.filter((x) => !schoolOf(x)).length;
  const body = `
<section class="pagehead"><div class="wrap">
  ${crumbs(cr)}
  <h1 class="h1">Les stages des étudiants, école par école</h1>
  <p class="lead">Où partent les étudiants de ton école, dans quelles entreprises, et ce qu'ils en pensent. Stagavis est indépendant des écoles citées.</p>
</div></section>
<section class="section section--tight"><div class="wrap">
  <ul class="schoollist schoollist--big">${schools.map((s) => `<li><a href="/ecoles/${s.slug}"><span>${esc(s.name)}<small>${esc(list(s.countries))}</small></span><b class="mono">${s.items.length}</b></a></li>`).join("")}${others ? `<li class="schoollist__other"><span>Autres écoles<small>Écoles non précisées par les étudiants</small></span><b class="mono">${others}</b></li>` : ""}</ul>
  <div class="card card--signal invite"><div><h2 class="h3">Ton école n'est pas dans la liste ?</h2><p>Il suffit d'un premier témoignage pour qu'elle apparaisse. Partage le tien, puis fais tourner le lien à ta promo.</p></div>
  <a class="btn btn--ink" href="/partager">Partager mon stage</a></div>
  <p class="disclaimer">Tu représentes une entreprise et tu veux proposer un stage aux étudiants ? Tu peux <a href="/partager-une-offre">publier une offre de stage gratuitement</a>, sans compte.</p>
</div></section>`;
  return { path: "/ecoles", html: page({ path: "/ecoles", title: "Stages par école : où partent les étudiants | Stagavis", description: "Les stages des étudiants classés par école : destinations, entreprises, gratification et avis. Toutes écoles, indépendant des établissements.", body, jsonld: [crumbsLd(cr)] }) };
}

export function schoolPage(D, s) {
  const { companies } = D;
  const n = s.items.length;
  const cr = [["/", "Accueil"], ["/ecoles", "Écoles"], [`/ecoles/${s.slug}`, s.name]];
  const ab = s.items.filter(abroad).length;
  const cos = companies.filter((c) => s.companies.includes(c.slug));
  // « étudiant KEDGE Bayonne », sans article : évite « de ISA BTP » ou « de IUT ».
  const summary = `${plural(n, "étudiant", "étudiants")} ${esc(s.name)} ${n > 1 ? "ont" : "a"} raconté ${n > 1 ? "leur" : "son"} stage sur Stagavis, dans ${plural(cos.length, "entreprise", "entreprises")} et ${plural(s.countries.length, "pays", "pays")} (${esc(list(s.countries))}). ${ab} ${ab > 1 ? "se sont passés" : "s'est passé"} à l'étranger.`;
  // Moins de 3 témoignages : page trop mince pour Google (noindex, hors sitemap), mais toujours visible et liée.
  const thin = n < 3;
  const t = `Stages des étudiants ${s.name}`;
  const body = `
<section class="pagehead"><div class="wrap">
  ${crumbs(cr)}
  <h1 class="h1">Les stages des étudiants ${esc(s.name)}</h1>
  <div class="brief"><p class="lbl">En bref</p><p>${summary}</p></div>
</div></section>
<section class="section section--tight"><div class="wrap">
  <h2 class="h2 h2--s">Leurs témoignages</h2>
  ${tickets(s.items.slice(0, 8))}
  ${s.items.length > 8 ? `<details class="dmore"><summary class="btn btn--ghost">${s.items.length - 8 > 1 ? `Voir les ${s.items.length - 8} autres témoignages` : "Voir l'autre témoignage"}</summary>${tickets(s.items.slice(8))}</details>` : ""}
  <p class="disclaimer">Stagavis est indépendant de l'établissement ${esc(s.name)}. Les témoignages sont les avis personnels de leurs auteurs.</p>
</div></section>`;
  return {
    path: `/ecoles/${s.slug}`,
    noindex: thin,
    html: page({ path: `/ecoles/${s.slug}`, title: `${t.length <= 34 ? `${t} : entreprises et avis` : t} | Stagavis`, description: summary.replace(/&#39;/g, "'"), body, jsonld: [crumbsLd(cr)], noindex: thin }),
  };
}

/* ============================================================
   OFFRES
   ============================================================ */
export function offersPage(D) {
  const { offers, X, stats } = D;
  const cr = [["/", "Accueil"], ["/offres", "Offres de stage"]];
  const doms = [...new Set(offers.map((o) => o.domain).filter(Boolean))].sort((a, b) => a.localeCompare(b, "fr"));
  const last = offers.reduce((m, o) => (o.checked_at && o.checked_at > m ? o.checked_at : m), "");
  const srcNames = [...new Set(offers.map((o) => (o.source === "Proposée par un étudiant" ? "" : o.source === "Site carrières" ? "sites carrières des entreprises" : o.source)).filter(Boolean))];
  const relance = X.filter((x) => /relanc|rappel|appel|telephon/.test(norm([x.advice, x.recruitment].join(" ")))).length;
  const body = `
<section class="pagehead pagehead--tight"><div class="wrap">
  ${crumbs(cr)}
  <h1 class="h1">Offres de stage du moment</h1>
  <p class="lead">${offers.length} offres repérées au Pays basque, en Nouvelle-Aquitaine et à l'étranger${last ? `, vérifiées le ${frDate(last)}` : ""}. Sous chaque offre, les conseils des étudiants qui sont passés par la même entreprise ou le même métier.</p>
  <p class="pagehead__act"><a class="btn btn--signal" href="/partager-une-offre">Publier une offre de stage</a></p>
</div></section>
<section class="section section--tight" data-offers><div class="wrap ogrid">
  <div>
    <div class="ofilters">
      <div class="zones" role="group" aria-label="Zone"><button class="chip chip--btn" type="button" data-zone="" aria-pressed="true">Toutes <b>${offers.length}</b></button>${ZONES.map((z) => `<button class="chip chip--btn" type="button" data-zone="${esc(z)}" aria-pressed="false">${esc(z)} <b>${offers.filter((o) => o.zone === z).length}</b></button>`).join("")}</div>
      <div class="ofilters__row">
        <label class="search__f"><span class="lbl">Chercher</span><input type="search" data-oq placeholder="Poste, entreprise, ville" autocomplete="off"></label>
        <label class="sortsel"><span class="lbl">Domaine</span><select data-odom><option value="">Tous les domaines</option>${doms.map((d) => `<option>${esc(d)}</option>`).join("")}</select></label>
      </div>
    </div>
    <h2 class="count" data-ocount aria-live="polite">${offers.length} offres</h2>
    <div class="offers" data-olist>${offers.map((o) => offerRow(o, X)).join("")}</div>
    <button class="btn btn--ghost btn--block" type="button" data-omore hidden>Voir plus d'offres</button>
  </div>
  <aside class="oside">
    <div class="card"><p class="lbl">Avant de postuler</p>
      <h2 class="h3">${stats.pct(stats.spontaneous)} % des places décrochées sans offre</h2>
      <p>Sur ${stats.n} témoignages, ${stats.spontaneous} sont passés par une candidature spontanée. Postule aux offres, mais écris aussi aux entreprises qui te plaisent. <a href="/guides/candidature-spontanee">La méthode</a>.</p></div>
    <div class="card"><h2 class="h3">La relance paie</h2><p>${plural(relance, "étudiant parle", "étudiants parlent")} de relance ou d'appel dans leur témoignage. Sans réponse après une semaine, relance par mail ou par téléphone.</p></div>
    <div class="card card--signal"><h2 class="h3">Tu connais une offre ?</h2><p>Une annonce dans ton entreprise ou passée par ta promo : partage-la en une minute, on la vérifie avant de la publier.</p><a class="btn btn--signal btn--s" href="/partager-une-offre">Publier une offre</a></div>
    <div class="card"><h2 class="h3">Reçois les nouvelles offres</h2><p>Un mail quand de nouvelles offres arrivent dans les pays qui t'intéressent.</p><a class="btn btn--signal btn--s" href="/alertes">Créer mon compte alertes</a></div>
    <div class="card card--quiet"><p class="lbl">Les offres viennent de</p><p>${srcNames.length ? `${esc(up1(list(srcNames)))}. ` : ""}Des étudiants en partagent aussi. Stagavis ne gère pas les candidatures : le bouton « Voir l'offre » t'emmène sur le site d'origine.</p></div>
  </aside>
</div></section>`;
  return {
    path: "/offres",
    html: page({
      path: "/offres",
      title: `Offres de stage : ${offers.length} offres, Sud-Ouest et étranger | Stagavis`,
      description: `${offers.length} offres de stage au Pays basque, en Nouvelle-Aquitaine et à l'étranger, avec les conseils des étudiants passés par la même entreprise ou le même métier.`,
      body,
      jsonld: [crumbsLd(cr)],
      preload: PRECONNECT,
      scripts: ["/assets/js/offers.mjs"],
    }),
  };
}

/* ============================================================
   PARTAGER (questionnaire)
   ============================================================ */
export function sharePage(D) {
  const { companies, schools, X } = D;
  const cr = [["/", "Accueil"], ["/partager", "Partager mon avis"]];
  // Données du questionnaire : entreprises connues (avec logo), villes par pays, écoles.
  const cities = {};
  for (const x of X) { const k = countryMeta(x.country).name; if (clean(x.city)) (cities[k] ||= new Set()).add(x.city.trim()); }
  const data = {
    companies: companies.map((c) => ({ n: c.name, s: c.slug, l: LOGOS.has(c.slug) ? `/assets/img/logos/${c.slug}.png` : null, p: c.places.slice(0, 2).join(" · "), k: c.items.length })),
    countries: [...new Set(["France", ...D.countries.map((c) => c.name).filter((n) => n !== "France"), "Espagne", "Royaume-Uni", "Allemagne"])].slice(0, 11),
    allCountries: COUNTRY_NAMES,
    cities: Object.fromEntries(Object.entries(cities).map(([k, v]) => [k, [...v].sort((a, b) => a.localeCompare(b, "fr"))])),
    schools: [...new Set(["KEDGE Bayonne", "KEDGE Bordeaux", "KEDGE Marseille", "KEDGE Paris", "KEDGE Toulon", ...schools.map((s) => s.name)])],
  };
  const body = `
<section class="pagehead pagehead--tight share-head"><div class="wrap">
  ${crumbs(cr)}
  <h1 class="h1">Partage ton avis de stage</h1>
  <p class="lead">De petites questions, à l'écrit ou à voix haute. À la fin, tes réponses forment un vrai récit, que tu relis et corriges avant de l'envoyer. Compte environ 5 minutes.</p>
  <p class="share-alt">C'était un stage de 3e ou de 2de ? <a href="${PUPIL_FORM}">Prends plutôt le questionnaire court</a>.</p>
</div></section>
<section class="section section--flush"><div class="wrap">
  <div class="qz" data-quiz>
    <div class="qz__bar">
      <button class="qz__back" type="button" data-back aria-label="Question précédente" hidden><span aria-hidden="true">←</span></button>
      <div class="qz__prog" aria-hidden="true"><i data-progress></i></div>
      <p class="qz__count mono" data-count aria-live="polite"></p>
    </div>
    <div class="qz__stage" data-stage>
      <noscript><p class="card">Le questionnaire a besoin de JavaScript pour fonctionner. Active-le, puis recharge la page.</p></noscript>
    </div>
    <p class="qz__save" data-saved aria-live="polite"></p>
  </div>
  <div class="done card" data-done hidden tabindex="-1">
    <div class="done__stamp">${stamp(5, "merci", "l", "Merci")}</div>
    <h2 class="h2 h2--s">C'est envoyé, merci !</h2>
    <p>Ton avis va être relu puis publié, avec tes photos. Il aidera les prochains à choisir leur stage. Dernier coup de pouce : fais tourner le questionnaire à ta promo.</p>
    <p class="qz__err" data-photo-note hidden></p>
    <div class="done__follow" data-follow></div>
    ${share("/partager", "J'ai partagé mon avis de stage sur Stagavis, partage le tien, ça aide la promo suivante :")}
    <a class="tlink" href="/experiences">Lire les autres avis</a>
  </div>
</div></section>
<script type="application/json" id="quiz-data">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;
  return {
    path: "/partager",
    html: page({
      path: "/partager",
      title: "Partage ton avis de stage en 5 minutes | Stagavis",
      description: "Raconte ton stage, ton alternance ou ton job étudiant en quelques clics : missions, salaire, recrutement, conseils. Anonyme si tu veux, relu avant publication.",
      body,
      jsonld: [crumbsLd(cr)],
      scripts: ["/assets/js/share.mjs"],
      close: false,
      bodyClass: "is-share",
    }),
  };
}

/* ============================================================
   PARTAGER UNE OFFRE (/partager-une-offre)
   ============================================================ */
/* ============================================================
   SIMULATEUR DE GRATIFICATION (/simulateur-gratification-stage)
   ============================================================ */
// Même taux que le guide gratification : 4,50 € par heure de présence en 2026 et en 2027
// (15 % du plafond horaire de la Sécurité sociale, 30 €). Obligatoire à partir de la 309e heure ; 924 heures au plus.
export const GRAT_H = 4.5;
const GRAT_YEAR = 2027;
// Jours fériés français d'une année (Pâques : algorithme de Meeus), pour compter les jours de présence d'un mois.
const holidays = (y) => {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = b >> 2, e = b % 4, g = Math.floor((8 * b + 13) / 25);
  const h = (19 * a + b - d - g + 15) % 30, i = c >> 2, k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 19 * l) / 433);
  const mo = Math.floor((h + l - 7 * m + 90) / 25), day = (h + l - 7 * m + 33 * mo + 19) % 32;
  const rel = (n) => new Date(Date.UTC(y, mo - 1, day + n)).toISOString().slice(0, 10);
  return new Set([...["01-01", "05-01", "05-08", "07-14", "08-15", "11-01", "11-11", "12-25"].map((x) => `${y}-${x}`), rel(1), rel(39), rel(50)]);
};
// Jours du lundi au vendredi, fériés retirés, mois par mois.
const workdays = (y) => {
  const off = holidays(y);
  return Array.from({ length: 12 }, (_, m) => {
    let n = 0;
    for (let d = new Date(Date.UTC(y, m, 1)); d.getUTCMonth() === m; d.setUTCDate(d.getUTCDate() + 1)) if (d.getUTCDay() % 6 && !off.has(d.toISOString().slice(0, 10))) n++;
    return n;
  });
};
const MONTH_NAMES = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
export function simulatorPage(D) {
  const cr = [["/", "Accueil"], ["/guides", "Guides"], ["/simulateur-gratification-stage", "Simulateur de gratification"]];
  const eur = (v) => `${v.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
  const { stats } = D;
  const wd = workdays(GRAT_YEAR);
  const lo = Math.min(...wd), hi = Math.max(...wd);
  const FAQ = [
    ["Comment calculer la gratification d'un stage ?", `Multiplie le nombre d'heures de présence du mois par le taux horaire : au minimum 4,50 € de l'heure en 2026 et en 2027. À 7 heures par jour, 21 jours de présence donnent 147 heures, soit ${eur(147 * GRAT_H)}. Le montant change d'un mois à l'autre, sauf si l'entreprise lisse le total.`],
    ["À partir de quand la gratification est-elle obligatoire ?", "Quand le stage dure plus de deux mois dans le même organisme, au cours d'une même année scolaire ou universitaire : c'est-à-dire à partir de la 309e heure de présence, continue ou non. Elle est alors due dès le premier jour, pas seulement après deux mois."],
    ["Combien touche un stagiaire à temps plein par mois ?", `Au minimum légal, entre ${eur(lo * 7 * GRAT_H)} (${lo} jours de 7 heures) et ${eur(hi * 7 * GRAT_H)} (${hi} jours) selon le mois en ${GRAT_YEAR}, sans cotisations ni impôt à payer. L'entreprise peut verser plus : au-delà de 4,50 € de l'heure, la part en plus est soumise aux cotisations.`],
    [`Quelle est la gratification d'un stage de 6 mois en ${GRAT_YEAR} ?`, `Au minimum légal, un stage de six mois à temps plein, au maximum de 924 heures de présence, donne ${eur(924 * GRAT_H)} au total. Si l'entreprise lisse ce montant sur six mois, cela fait ${eur(154 * GRAT_H)} par mois. Avec des jours fériés ou des congés non payés, le total est un peu plus bas.`],
    ["Le montant change-t-il si je fais moins de 35 heures ?", `Oui, il suit tes heures de présence. À 28 heures par semaine, quatre semaines donnent 112 heures, soit ${eur(112 * GRAT_H)} au minimum. Change le nombre d'heures par jour ou de jours par semaine dans le simulateur pour voir ton montant.`],
    ["Les jours fériés comptent-ils dans la gratification ?", "La gratification se calcule sur les heures de présence réelles. Un jour férié où l'entreprise est fermée n'est pas une heure de présence : retire-le du calcul. Les congés et absences prévus par ta convention suivent les règles de celle-ci."],
    ["Le simulateur de Stagavis remplace-t-il le simulateur officiel ?", "Non : il donne une estimation simple à partir de tes dates et de tes horaires. Pour un cas particulier (temps partiel variable, absences, stage à cheval sur deux années), vérifie avec le simulateur officiel de Service-Public et ta convention de stage."],
  ];
  const body = `
<section class="pagehead pagehead--tight"><div class="wrap">
  ${crumbs(cr)}
  <p class="kicker gkicker"><a href="/guides#gratification-et-budget">${IC.coins}Gratification et budget</a></p>
  <h1 class="h1">Simulateur de gratification de stage ${GRAT_YEAR}</h1>
  <p class="lead">Entre tes dates et tes horaires : tu sais tout de suite si la gratification est obligatoire, combien tu toucheras chaque mois et au total, au minimum légal de 4,50 € de l'heure (2026 et 2027).</p>
</div></section>
<section class="section section--flush"><div class="wrap simu" data-simu>
  <form class="simu__form card" data-simu-form novalidate>
    <p class="lbl">Ton stage</p>
    <div class="simu__row">
      <label class="field"><span>Début</span><input type="date" name="start" required></label>
      <label class="field"><span>Fin</span><input type="date" name="end" required></label>
    </div>
    <div class="simu__row">
      <label class="field"><span>Heures par jour</span><input type="number" name="hours" min="1" max="12" step="0.5" value="7" inputmode="decimal"></label>
      <label class="field"><span>Jours par semaine</span><select name="days"><option value="5" selected>5 jours (lundi à vendredi)</option><option value="4">4 jours</option><option value="3">3 jours</option><option value="2">2 jours</option><option value="6">6 jours</option></select></label>
    </div>
    <label class="field"><span>Taux horaire <small>(4,50 € minimum légal)</small></span><input type="number" name="rate" min="4.5" step="0.05" value="4.50" inputmode="decimal"></label>
    <p class="acc-small">Les jours fériés ne sont pas retirés automatiquement : si ton entreprise ferme ces jours-là, le montant réel sera un peu plus bas.</p>
  </form>
  <div class="simu__out" data-simu-out aria-live="polite">
    <div class="payslip">
      <p class="payslip__k mono">Exemple · temps plein, 6 mois</p>
      <p class="payslip__total"><b>${eur(924 * GRAT_H)}</b><span>au total</span></p>
      <p class="payslip__verdict payslip__verdict--ok">Gratification obligatoire : le stage dépasse 308 heures.</p>
      <p class="acc-small">Active JavaScript pour calculer ton cas, ou multiplie tes heures de présence du mois par 4,50 €.</p>
    </div>
  </div>
</div></section>
<section class="section section--tight"><div class="wrap prose simu__how">
  <h2>Gratification de stage ${GRAT_YEAR} : le minimum mois par mois</h2>
  <p>Pour un temps plein (7 heures par jour, du lundi au vendredi), le minimum va de ${eur(lo * 7 * GRAT_H)} à ${eur(hi * 7 * GRAT_H)} selon le mois. Les jours fériés sont retirés : si ton entreprise ouvre ces jours-là et que tu es présent, tu touches un peu plus.</p>
  <div class="gtable"><table><caption>Minimum légal en ${GRAT_YEAR}, à 7 heures par jour et 4,50 € de l'heure</caption><thead><tr><th scope="col">Mois</th><th scope="col">Jours</th><th scope="col">Heures</th><th scope="col">Minimum</th></tr></thead><tbody>
  ${wd.map((n, m) => `<tr><th scope="row">${MONTH_NAMES[m]}</th><td>${n}</td><td>${n * 7} h</td><td>${eur(n * 7 * GRAT_H)}</td></tr>`).join("\n  ")}
  </tbody></table></div>
  <p>Ton stage commence ou finit au milieu d'un mois ? Le simulateur ci-dessus part de tes dates exactes, mais ne retire pas les jours fériés.</p>
  <h2>Comment le calcul est fait</h2>
  <ol>
    <li><b>Heures de présence</b> : on compte tes jours de présence entre le début et la fin (du lundi au nombre de jours choisi), multipliés par tes heures par jour.</li>
    <li><b>Obligation</b> : au-delà de deux mois de présence dans le même organisme, soit à partir de la 309e heure, la gratification est obligatoire, dès le premier jour.</li>
    <li><b>Montant</b> : heures de présence du mois × taux horaire. Au minimum 4,50 € de l'heure en 2026 et en 2027 (15 % du plafond horaire de la Sécurité sociale, 30 €).</li>
    <li><b>Durée maximale</b> : un stage ne peut pas dépasser six mois par organisme et par année d'enseignement, soit 924 heures de présence.</li>
  </ol>
  <p>Sources : <a href="https://code.travail.gouv.fr/fiche-ministere-travail/les-stages-etudiants-en-milieu-professionnel" target="_blank" rel="noopener">Code du travail numérique, les stages étudiants</a> ; <a href="https://www.service-public.gouv.fr/particuliers/vosdroits/F16734" target="_blank" rel="noopener">Service-Public, stage d'un étudiant</a> ; pour un cas particulier, <a href="https://entreprendre.service-public.gouv.fr/simulateur/calcul/gratification-stagiaire" target="_blank" rel="noopener">le simulateur officiel de Service-Public</a>.</p>
  <p>Tout le détail (brut et net, impôts, stage à l'étranger, ce que déclarent les ${stats.n} étudiants de Stagavis) est dans <a href="/guides/gratification-de-stage">le guide de la gratification de stage</a>. Et pour savoir ce que paient vraiment les entreprises, lis <a href="/experiences">les témoignages</a> : chacun indique la gratification reçue.</p>
</div></section>
${faq(FAQ)}`;
  return {
    path: "/simulateur-gratification-stage",
    html: page({
      path: "/simulateur-gratification-stage",
      title: `Simulateur de gratification de stage ${GRAT_YEAR} : calcul par mois | Stagavis`,
      description: `Calcule ta gratification de stage ${GRAT_YEAR} mois par mois : obligatoire ou non, montant mensuel et total à 4,50 € de l'heure. Gratuit, sans inscription.`,
      body,
      scripts: ["/assets/js/simu.mjs"],
      jsonld: [crumbsLd(cr), { "@context": "https://schema.org", "@type": "WebApplication", name: "Simulateur de gratification de stage", url: abs("/simulateur-gratification-stage"), applicationCategory: "FinanceApplication", operatingSystem: "Tous", inLanguage: "fr-FR", isAccessibleForFree: true, offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" }, publisher: ORG_REF }, faqLd(FAQ)],
    }),
  };
}

// Questions des entreprises et des étudiants qui veulent publier une offre (Search Console : « publier une offre de stage gratuitement »).
const OFFER_FAQ = [
  ["Où trouver un stagiaire rapidement ?", "Écris au service des stages de deux ou trois écoles proches de chez toi : il transmet l'offre aux étudiants qui cherchent à ces dates. Publie-la en même temps sur un ou deux sites gratuits, et relis les candidatures spontanées déjà reçues. Annonce les dates, les missions et la gratification dès le premier message : c'est ce que les étudiants demandent en premier."],
  ["Quel site utiliser pour recruter des stagiaires ?", "Combine un site public (1jeune1solution, CIDJ), une plateforme reliée aux écoles comme JobTeaser et un site où les étudiants se renseignent sur les entreprises, comme Stagavis. Ces trois canaux se complètent, et chacun propose une publication gratuite."],
  ["Où publier gratuitement une offre de stage ?", "Sur Stagavis, la publication est gratuite et prend une minute : indique l'intitulé du poste, l'entreprise et le lien vers l'annonce (site carrières, LinkedIn, Indeed, Welcome to the Jungle…). L'équipe vérifie que le lien fonctionne et que l'offre est ouverte, puis la publie avec les autres offres du moment."],
  ["Faut-il créer un compte pour publier une offre de stage ?", "Non. Aucun compte, aucun nom ni adresse e-mail n'est demandé. L'offre renvoie vers ton annonce d'origine : c'est là que les étudiants postulent, Stagavis ne reçoit pas les candidatures."],
  ["Qui peut publier une offre sur Stagavis ?", "Une entreprise qui recrute un stagiaire, un salarié qui voit passer une offre dans son équipe, ou un étudiant qui en a repéré une. Chaque offre est relue avant publication, et elle s'affiche à côté des témoignages publiés sur la même entreprise ou le même métier."],
  ["Quelles offres sont acceptées ?", "Les offres de stage, d'alternance et de job étudiant encore ouvertes, avec un lien public vers l'annonce. Pour l'instant, Stagavis relaie surtout les offres du Pays basque, des Landes, du Béarn, de Bigorre, de Nouvelle-Aquitaine et de l'étranger."],
  ["Combien coûte un stagiaire à l'entreprise ?", `Pour un stage de plus de deux mois en France, au moins ${GRAT_H.toLocaleString("fr-FR", { minimumFractionDigits: 2 })} € par heure de présence, soit ${(154 * GRAT_H).toLocaleString("fr-FR")} € pour un mois de 22 jours à 7 heures. À ce montant, il n'y a pas de cotisations sociales. S'ajoutent, comme pour les salariés, la moitié de l'abonnement de transport et l'accès aux titres-restaurant s'il y en a. Pour deux mois ou moins, la gratification n'est pas obligatoire.`],
  ["Une petite entreprise peut-elle prendre un stagiaire ?", "Oui. Une entreprise de moins de 20 salariés peut accueillir jusqu'à 3 stagiaires en même temps, et chaque tuteur en suit 3 au maximum. À partir de 20 salariés, la limite est de 15 % de l'effectif. Il faut une convention signée avec l'école avant le premier jour."],
  ["Mon entreprise a des avis sur Stagavis : peut-on y répondre ?", "Oui. Les entreprises citées ont un droit de réponse : écris à l'adresse indiquée sur la page Contact avec le lien de l'avis. Les témoignages sont relus avant publication, et un contenu faux ou illicite peut être signalé avec le bouton « Signaler »."],
];
export function offerSharePage(D) {
  const cr = [["/", "Accueil"], ["/offres", "Offres de stage"], ["/partager-une-offre", "Publier une offre de stage"]];
  const doms = [...new Set(D.offers.map((o) => o.domain).filter(Boolean))].sort((a, b) => a.localeCompare(b, "fr"));
  const FR_ZONES = ZONES.filter((z) => z !== "Étranger");
  const countries = ["France", ...COUNTRY_NAMES.filter((n) => n !== "France").sort((a, b) => a.localeCompare(b, "fr"))];
  const body = `
<section class="ahead"><div class="wrap ahead__grid">
  <div>
    ${crumbs(cr)}
    <p class="lbl ahead__k">Publier ou partager une offre</p>
    <h1 class="h1">Publier une offre de stage gratuitement</h1>
    <p class="lead">Tu recrutes un stagiaire, ou tu as vu passer une offre dans ton entreprise ou ta promo ? Indique-la ici en une minute. On la vérifie, puis elle rejoint les offres de Stagavis, à côté des avis des étudiants passés par la même entreprise.</p>
  </div>
  <ul class="ahead__pts">
    <li><b>Une minute</b><span>Le poste, l'entreprise, le lien vers l'annonce. Le reste est facultatif.</span></li>
    <li><b>Vérifiée avant publication</b><span>L'équipe ouvre le lien et vérifie que l'offre est toujours ouverte.</span></li>
    <li><b>Aucune donnée personnelle</b><span>On ne te demande ni nom ni email. N'indique pas le contact d'un recruteur.</span></li>
  </ul>
</div></section>

<section class="section section--tight"><div class="wrap">
  <div class="anote anote--ok card" data-odone hidden role="status" tabindex="-1">
    <p class="lbl">C'est envoyé</p>
    <h2 class="h3">Merci, ton offre est entre de bonnes mains</h2>
    <p>On la vérifie, puis elle apparaît dans les offres de Stagavis. Tu en connais une autre ?</p>
    <div class="anote__btns"><button class="btn btn--signal btn--s" type="button" data-oagain>Partager une autre offre</button><a class="btn btn--ghost btn--s" href="/offres">Voir les offres</a></div>
  </div>
  <form class="aform" data-oform novalidate>
    <fieldset class="aform__step">
      <legend><span class="mono">01</span> L'offre</legend>
      <div class="aform__ids">
        <label class="field"><span>Intitulé du poste</span><input name="title" maxlength="200" required placeholder="Assistant marketing, business developer…"></label>
        <label class="field"><span>Entreprise</span><input name="company" maxlength="120" required placeholder="Nom de l'entreprise"></label>
      </div>
      <label class="field oform__url"><span>Lien vers l'annonce</span><input name="url" type="url" inputmode="url" maxlength="600" required placeholder="https://…"><small>Le lien de l'offre sur le site de l'entreprise, LinkedIn, Indeed, Welcome to the Jungle…</small></label>
      <label class="aform__hp" aria-hidden="true">Ne pas remplir <input name="hp_check" tabindex="-1" autocomplete="off"></label>
    </fieldset>

    <fieldset class="aform__step">
      <legend><span class="mono">02</span> Où ça se passe</legend>
      <div class="aform__ids">
        <label class="field"><span>Pays</span><select name="country" data-ocountry>${countries.map((n) => `<option${n === "France" ? " selected" : ""}>${esc(n)}</option>`).join("")}</select></label>
        <label class="field"><span>Ville <small>(facultatif)</small></span><input name="city" maxlength="120" placeholder="Bayonne, Bordeaux, Dublin…"></label>
      </div>
      <label class="field oform__zone" data-ozone-row><span>Région</span><select name="zone" data-ozone>${FR_ZONES.map((z) => `<option>${esc(z)}</option>`).join("")}</select><small>Pour l'instant, Stagavis relaie les offres du Pays basque, des Landes, du Béarn, de Bigorre, de Nouvelle-Aquitaine et de l'étranger.</small></label>
    </fieldset>

    <fieldset class="aform__step">
      <legend><span class="mono">03</span> Pour aller plus loin <small>Facultatif</small></legend>
      <div class="aform__ids">
        <label class="field"><span>Domaine</span><select name="domain"><option value="">Je ne sais pas</option>${doms.map((d) => `<option>${esc(d)}</option>`).join("")}</select></label>
        <label class="field"><span>Gratification</span><input name="pay" maxlength="60" placeholder="Ex. 700 € par mois"></label>
      </div>
      <label class="field oform__date"><span>Date de publication de l'annonce</span><input name="posted_at" type="date"></label>
      <label class="field"><span>Un mot pour l'équipe</span><textarea name="note" maxlength="400" rows="3" placeholder="Comment tu as eu l'info, la date limite pour postuler…"></textarea><small>Jamais affiché sur le site.</small></label>
    </fieldset>

    <div class="aform__end">
      <p class="aform__err" data-oerr role="alert" hidden></p>
      <div class="aform__btns"><button class="btn btn--signal" type="submit" data-osubmit>Envoyer l'offre</button></div>
    </div>
  </form>
  <p class="oform__alt">Tu as fait un stage ? <a href="/partager">Raconte-le plutôt</a>, ça aide encore plus.</p>
</div></section>`;
  const x = (href, label) => `<a href="${href}" target="_blank" rel="noopener">${label}</a>`;
  const F20559 = x("https://entreprendre.service-public.gouv.fr/vosdroits/F20559", "Entreprendre Service Public, accueillir un stagiaire (fiche vérifiée le 1er janvier 2026)");
  const eur = (v) => `${v.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
  const { stats } = D;
  // Recherches « trouver un stagiaire », « site pour recruter des stagiaires » (Search Console, 26/12/2026).
  // Recherches « publier / rédiger une offre de stage », « combien coûte un stagiaire » (Search Console, 23/12/2026).
  const more = `
<section class="section section--tight"><div class="wrap prose simu__how">
  <h2>Où publier une offre de stage gratuitement ?</h2>
  <p>Plusieurs sites acceptent les offres de stage sans rien facturer. Le plus efficace est d'en utiliser deux ou trois, puis d'écrire directement aux écoles proches de chez toi.</p>
  <div class="gtable"><table><caption>Sites gratuits pour diffuser une offre de stage (vérifiés le 23 décembre 2026)</caption><thead><tr><th scope="col">Site</th><th scope="col">Comment ça marche</th></tr></thead><tbody>
  <tr><th scope="row">Stagavis</th><td>Un formulaire d'une minute, sans compte. L'offre apparaît à côté des avis de stagiaires.</td></tr>
  <tr><th scope="row">${x("https://www.1jeune1solution.gouv.fr/je-recrute", "1jeune1solution")}</th><td>Le site de l'État pour les jeunes : dépôt d'offres de stage, d'alternance et d'emploi.</td></tr>
  <tr><th scope="row">${x("https://www.cidj.com/nos-services/entreprises-recruteurs-opco/deposer-gratuitement-des-offres-de-stage-emploi-alternance-sur-cidj-com", "CIDJ")}</th><td>Dépôt gratuit, validation sous 48 heures, annonce retirée après 2 mois.</td></tr>
  <tr><th scope="row">${x("https://www.jobteaser.com/fr/corporate/recrutement-stagiaire", "JobTeaser")}</th><td>Gratuit si tu diffuses l'offre école par école. La diffusion à toutes les écoles est payante.</td></tr>
  <tr><th scope="row">Les écoles</th><td>Écris au service des stages, avec l'offre en pièce jointe : il la transmet aux étudiants concernés.</td></tr>
  </tbody></table></div>

  <h2>Où trouver un stagiaire ?</h2>
  <p>Publier une annonce ne suffit pas toujours. Sur Stagavis, ${stats.spontaneous} des ${stats.n} étudiants qui racontent leur expérience ont obtenu leur place par une candidature spontanée, sans annonce (${stats.pct(stats.spontaneous)} %). Voici où chercher, du plus simple au plus long.</p>
  <ol>
    <li><b>Dans ta boîte mail</b> : relis les candidatures spontanées des derniers mois, même celles restées sans réponse. Un message suffit pour savoir si l'étudiant cherche encore.</li>
    <li><b>Auprès des écoles proches</b> : IUT, lycées avec BTS, universités, écoles de commerce ou d'ingénieurs. Demande le service des stages et ses périodes de stage : elles changent d'une formation à l'autre.</li>
    <li><b>Par tes anciens stagiaires</b> : ils connaissent la promo suivante, et ils savent décrire le stage.</li>
    <li><b>Sur les sites gratuits</b> du tableau ci-dessus, avec une annonce précise.</li>
    <li><b>Aux forums des écoles</b> : utiles si tu prends des stagiaires tous les ans.</li>
  </ol>
  <p><b>Quand s'y prendre ?</b> Les étudiants organisés cherchent plusieurs mois avant la date de début. Pour un stage qui commence en avril, publie ton annonce dès décembre ou janvier. Leur méthode est décrite dans <a href="/guides/trouver-un-stage">le guide pour trouver un stage</a> : la lire aide à comprendre où ils regardent.</p>
  <p><b>Et après le stage ?</b> Si tu veux garder ton stagiaire, la durée du stage se déduit de sa période d'essai sous conditions : tout est dans <a href="/guides/embauche-apres-stage#embaucher-un-stagiaire-cdi">embaucher un stagiaire en CDI</a>.</p>

  <h2>Comment rédiger une offre de stage qui attire des candidats</h2>
  <p>Les étudiants cherchent les mêmes informations dans une offre et dans un témoignage : ce qu'on fait vraiment, la durée, la gratification, le lieu et la façon d'être recruté. Donne-les toutes.</p>
  <ul>
    <li><b>Un intitulé clair</b> : « Stage assistant marketing, 6 mois, Bayonne » plutôt que « Stagiaire dynamique et motivé ».</li>
    <li><b>Trois à cinq missions concrètes</b>, avec un exemple de projet et les outils utilisés.</li>
    <li><b>Les dates et la durée</b>, et si elles peuvent bouger : les calendriers changent d'une école à l'autre.</li>
    <li><b>La gratification</b>, en euros par mois, et les avantages (repas, transport, télétravail).</li>
    <li><b>Le tuteur</b> : son métier, et comment il accompagne le stagiaire.</li>
    <li><b>La suite</b> : comment postuler, sous quel délai tu réponds, embauche possible ou non.</li>
  </ul>

  <h2>Exemple d'offre de stage à copier</h2>
  <div class="template"><p><b>Stage [métier], [durée], [ville]</b></p>
  <p>[Entreprise] est [une phrase simple sur l'activité]. Nous sommes [nombre] personnes, à [quartier ou ville].</p>
  <p><b>Tes missions</b><br>1. [Mission principale, avec un exemple]<br>2. [Mission]<br>3. [Mission]<br>Un projet à toi pendant le stage : [projet].</p>
  <p><b>Ton profil</b><br>Étudiant·e en [formation, niveau], à l'aise avec [compétence]. [Outil] est un plus, on t'apprendra le reste.</p>
  <p><b>En pratique</b><br>Du [date] au [date], [heures] par semaine. Gratification : [montant] € par mois. [Repas, transport, télétravail.] Convention de stage obligatoire.</p>
  <p><b>Pour postuler</b><br>Envoie ton CV et quelques lignes à [adresse de l'entreprise] avant le [date]. Tu auras une réponse sous [délai].</p></div>

  <h2>Combien coûte un stagiaire ?</h2>
  <p>Jusqu'à deux mois de stage, la gratification n'est pas obligatoire. Au-delà de deux mois, ou à partir de la 309e heure, elle est due dès le premier jour : au moins ${eur(GRAT_H)} par heure de présence en 2026 et en 2027. À ce montant, elle est exonérée de cotisations sociales (${F20559}).</p>
  <div class="gtable"><table><caption>Gratification minimale à 7 heures par jour</caption><thead><tr><th scope="col">Présence</th><th scope="col">Heures</th><th scope="col">Minimum légal</th></tr></thead><tbody>
  <tr><th scope="row">Un mois de 20 jours</th><td>140 h</td><td>${eur(140 * GRAT_H)}</td></tr>
  <tr><th scope="row">Un mois de 22 jours</th><td>154 h</td><td>${eur(154 * GRAT_H)}</td></tr>
  <tr><th scope="row">Un stage de 6 mois (maximum)</th><td>924 h</td><td>${eur(924 * GRAT_H)}</td></tr>
  </tbody></table></div>
  <p>Certaines branches prévoient un montant plus élevé : vérifie ta convention collective. Pour un calcul avec tes dates, utilise <a href="/simulateur-gratification-stage">le simulateur de gratification</a>.</p>

  <h2>Les règles à connaître avant d'accueillir un stagiaire</h2>
  <ul>
    <li><b>Une convention signée avant le premier jour</b> par le stagiaire, l'entreprise, l'école, l'enseignant référent et le tuteur. Le détail est dans <a href="/guides/convention-de-stage">le guide de la convention de stage</a>.</li>
    <li><b>Pas un emploi déguisé</b> : un stagiaire ne remplace pas un salarié, n'occupe pas un poste permanent ou saisonnier et ne sert pas à absorber un surcroît d'activité.</li>
    <li><b>Six mois au maximum</b> par stagiaire et par année d'enseignement.</li>
    <li><b>3 stagiaires au plus</b> en même temps sous 20 salariés, 15 % de l'effectif au-delà.</li>
    <li><b>Pas de déclaration préalable à l'embauche</b>, mais le nom du stagiaire figure dans le registre du personnel.</li>
    <li><b>Un délai entre deux stages</b> sur le même poste : un tiers de la durée du stage précédent.</li>
    <li><b>Une attestation de stage</b> à remettre à la fin.</li>
  </ul>
  <p>Source : ${F20559}. Le non-respect des règles peut coûter jusqu'à 2 000 € d'amende par stagiaire (${x("https://www.service-public.gouv.fr/particuliers/vosdroits/F16734", "Service-Public")}). Côté étudiant, tout est résumé dans <a href="/guides/droits-du-stagiaire">les droits du stagiaire</a>.</p>
</div></section>`;
  return {
    path: "/partager-une-offre",
    html: page({
      path: "/partager-une-offre",
      title: "Publier une offre de stage gratuitement | Stagavis",
      description: "Publie une offre de stage gratuitement, sans compte. Où trouver un stagiaire, les autres sites gratuits, un exemple d'offre à copier et le coût réel.",
      body: body + more + faq(OFFER_FAQ, { cls: "section--white" }),
      jsonld: [crumbsLd(cr), faqLd(OFFER_FAQ)],
      scripts: ["/assets/js/propose.mjs"],
      close: false,
    }),
  };
}

/* ============================================================
   GUIDES
   ============================================================ */
const catOf = (g) => GUIDE_CATS.find((c) => c.id === g.cat) || { id: "", label: "Guide", icon: "book" };
// Temps de lecture : mots du guide (chapeau, résumé, sections) à 220 mots par minute.
const readMin = (g) => Math.max(1, Math.round([g.lead, g.brief, ...g.sections.map((x) => `${x[0]} ${x[1]}`)].join(" ").replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length / 220));
// Carte de guide : photo, thème avec son icône, temps de lecture, titre, deux lignes de résumé.
// data-text sert à la recherche de /guides (titre, résumé, thème, intertitres, sans accents).
function guideCard(g) {
  const c = catOf(g);
  const text = norm([g.h1, g.short, g.description, c.label, ...g.sections.map((x) => x[0])].join(" "));
  return `<a class="gcard" href="/guides/${g.slug}" data-cat="${c.id}" data-text="${esc(text)}"><span class="gcard__img">${photo(g.photo, { sizes: "(min-width: 1100px) 400px, (min-width: 700px) 45vw, 100vw", alt: "" })}</span><span class="gcard__meta mono">${IC[c.icon] || ""}${esc(c.label)}<span>· ${readMin(g)} min</span></span><span class="gcard__t">${esc(g.h1)}</span><span class="gcard__p">${esc(g.description)}</span></a>`;
}
// Liste courte des guides ({ slug, cat }) pour le menu, calculée avant la génération des pages.
export const guideIndex = (D) => guides(D, { tickets, bars, photo, inCountry }).map((g) => ({ slug: g.slug, cat: g.cat }));

// Rubrique « 3e et 2de » : le contenu est dans src/pupils.mjs.
export const pupilPages = (D) => [pupilsHub(D, { guides: guides(D, { tickets, bars, photo, inCountry }), guideCard }), pupilFormPage()];

export function guidesPages(D) {
  const G = guides(D, { tickets, bars, photo, inCountry });
  const cats = GUIDE_CATS.filter((c) => G.some((g) => g.cat === c.id));
  // « À lire ensuite » en fin de guide : les autres guides du même thème d'abord, en cartes photo qui défilent.
  const moreGuides = (g) => {
    const others = G.filter((o) => o.slug !== g.slug);
    // Élèves de 3e et de 2de : seulement leurs guides (et inversement, ils ne coupent pas la lecture des étudiants).
    const own = others.filter((o) => o.cat === g.cat);
    const L = g.cat === "3e-et-2de" ? own : [...own, ...others.filter((o) => o.cat !== g.cat && o.cat !== "3e-et-2de")].slice(0, 8);
    if (!L.length) return "";
    return `<section class="section gmore" aria-labelledby="gmore-h"><div class="wrap">
  <div class="gmore__head"><div><p class="lbl">À lire ensuite</p><h2 class="h2 h2--s" id="gmore-h">Les autres guides</h2></div>
  <div class="gmore__nav"><button class="gmore__b" type="button" data-rail-prev aria-label="Guides précédents" disabled>←</button><button class="gmore__b" type="button" data-rail-next aria-label="Guides suivants">→</button></div></div>
  <div class="gmore__rail" data-rail tabindex="-1">${L.map(guideCard).join("")}</div>
  <p class="gmore__all">${g.cat === "3e-et-2de" ? `<a class="tlink" href="${PUPIL_PATH}">Tout sur le stage de 3e et de 2de</a>` : `<a class="tlink" href="/guides">Tous les guides</a>`}</p>
</div></section>`;
  };
  const cr0 = [["/", "Accueil"], ["/guides", "Guides"]];
  const index = page({
    path: "/guides",
    title: "Guides pour trouver un stage | Stagavis",
    description: "CV, candidature spontanée, relance, entretien, convention, gratification, stage à l'étranger : des guides pratiques nourris par les témoignages des étudiants.",
    jsonld: [crumbsLd(cr0), { "@context": "https://schema.org", "@type": "CollectionPage", name: "Les guides Stagavis", url: abs("/guides"), inLanguage: "fr-FR", isPartOf: { "@type": "WebSite", "@id": abs("/") + "#site", name: "Stagavis", url: abs("/") }, publisher: ORG_REF, mainEntity: { "@type": "ItemList", numberOfItems: G.length, itemListElement: G.map((g, i) => ({ "@type": "ListItem", position: i + 1, url: abs(`/guides/${g.slug}`), name: g.h1 })) } }],
    body: `
<section class="pagehead pagehead--tight"><div class="wrap">
  ${crumbs(cr0)}
  <h1 class="h1">Les guides</h1>
  <p class="lead">Des méthodes concrètes, appuyées sur ce que racontent les étudiants qui ont décroché leur place. Choisis un thème ou cherche un mot.</p>
  <a class="toolband" href="/simulateur-gratification-stage">${IC.coins}<span><b>Simulateur de gratification</b><small>Tes dates et tes horaires : ton montant mois par mois, au minimum légal.</small></span><span class="toolband__go" aria-hidden="true">→</span></a>
  ${testBand()}
</div></section>
<section class="section section--tight gdx" data-guides><div class="wrap">
  <div class="gdx__bar" data-gbar hidden>
    <label class="gdx__search">${IC.search}<span class="sr">Chercher un guide</span><input type="search" placeholder="CV, entretien, convention, visa…" autocomplete="off" enterkeyhint="search" data-gsearch></label>
    <div class="gdx__themes" role="group" aria-label="Filtrer par thème">
      <button class="gchip" type="button" data-theme="" aria-pressed="true">${IC.all}Tous<b>${G.length}</b></button>
      ${cats.map((c) => `<button class="gchip" type="button" data-theme="${c.id}" aria-pressed="false">${IC[c.icon]}${esc(c.label)}<b>${G.filter((g) => g.cat === c.id).length}</b></button>`).join("")}
    </div>
  </div>
  <p class="gdx__count mono" data-gcount aria-live="polite">${plural(G.length, "guide", "guides")}</p>
  <div class="gdx__grid">${G.map(guideCard).join("")}</div>
  <p class="gdx__empty" data-gempty hidden>Aucun guide ne correspond pour l'instant. <button class="linkbtn" type="button" data-greset>Voir tous les guides</button></p>
  <section class="gdx__countries" id="par-pays" aria-labelledby="par-pays-h">
    <h2 class="h2 h2--s" id="par-pays-h">Guides par pays</h2>
    <p class="gdx__sub">Pour chaque pays : les témoignages, les entreprises et l'essentiel pour partir (visa, convention, logement).</p>
    <ul class="dminis">${D.countries.map((c) => `<li><a class="dmini" href="${destHref(c.slug)}"><span class="dmini__img">${c.meta.photo ? photo(c.meta.photo, { sizes: "(min-width: 900px) 160px, 31vw", alt: "" }) : ""}</span><span class="dmini__t"><span class="dmini__iso">${esc(c.meta.iso)}</span><b>${esc(c.name)}</b><small>${plural(c.items.length, "témoignage", "témoignages")}</small></span></a></li>`).join("")}</ul>
  </section>
</div></section>`,
    scripts: ["/assets/js/guides.mjs"],
  });
  const pages = G.map((g) => {
    const pupil = g.cat === "3e-et-2de";
    const cr = [...(pupil ? [cr0[0], [PUPIL_PATH, "Stage de 3e et de 2de"]] : cr0), [`/guides/${g.slug}`, g.short]];
    return {
      path: `/guides/${g.slug}`,
      html: page({
        path: `/guides/${g.slug}`,
        title: g.title,
        description: g.description,
        type: "article",
        ogImage: photoUrl(g.photo, 1200, 630),
        ogImageAlt: g.h1,
        published: g.published || "2026-12-06",
        modified: g.modified || (D.stats.lastUpdate || "2026-12-06").slice(0, 10),
        jsonld: [crumbsLd(cr), { "@context": "https://schema.org", "@type": "Article", headline: g.h1, description: g.description, inLanguage: "fr-FR", datePublished: g.published || "2026-12-06", dateModified: g.modified || (D.stats.lastUpdate || "2026-12-06").slice(0, 10), author: founderOf(g.author && g.author.name) ? personLd(founderOf(g.author.name)) : g.author ? { "@type": "Person", name: g.author.name, jobTitle: g.author.role, worksFor: ORG_REF, url: abs("/a-propos") } : ORG_REF, publisher: ORG_REF, image: abs(photoUrl(g.photo, 1200, 630)), mainEntityOfPage: abs(`/guides/${g.slug}`) }, g.faq.length ? faqLd(g.faq) : null],
        body: `
<article class="guide">
  <header class="ghead"><div class="wrap ghead__grid">
    <div>${crumbs(cr)}
      <p class="kicker gkicker"><a href="${pupil ? PUPIL_PATH : `/guides#${catOf(g).id}`}">${IC[catOf(g).icon] || ""}${esc(catOf(g).label)}</a></p>
      <h1 class="h1">${esc(g.h1)}</h1>
      ${g.author ? byline(g.author, `mis à jour le ${frDate(g.modified || D.stats.lastUpdate)} · ${readMin(g)} min de lecture`) : `<p class="gby">Mis à jour le ${frDate(g.modified || D.stats.lastUpdate)} · ${readMin(g)} min de lecture</p>`}
      <p class="lead">${g.lead}</p></div>
    <div class="ghead__img">${photo(g.photo, { eager: true, sizes: "(min-width: 900px) 420px, 100vw" })}</div>
  </div></header>
  <div class="wrap gbody">
    <nav class="toc" aria-label="Sommaire"><p class="lbl">Sommaire</p><ol>${g.sections.map((s, i) => `<li><a href="#s${i + 1}">${esc(s[0])}</a></li>`).join("")}</ol></nav>
    <div class="prose">
      <div class="brief"><p class="lbl">En bref</p><p>${g.brief}</p></div>
      <details class="tocm"><summary>Sommaire <small class="mono">${g.sections.length} parties</small></summary><ol>${g.sections.map((s, i) => `<li><a href="#s${i + 1}">${esc(s[0])}</a></li>`).join("")}</ol></details>
      ${g.sections.map((s, i) => `<section id="s${i + 1}"><h2${s[2] ? ` id="${s[2]}"` : ""}>${esc(s[0])}</h2>${s[1]}</section>`).join("")}
    </div>
  </div>
  ${g.after || ""}
</article>
${faq(g.faq)}
${moreGuides(g)}`,
      }),
    };
  });
  return [{ path: "/guides", html: index }, ...pages];
}

/* ============================================================
   À PROPOS, CONFIDENTIALITÉ, MENTIONS, 404
   ============================================================ */
export function aboutPage(D) {
  const { X, stats } = D;
  const cr = [["/", "Accueil"], ["/a-propos", "Notre histoire"]];
  const F = Object.fromEntries(FOUNDERS.map((f) => [f.id, f]));
  // Les avis publiés et signés par les fondateurs servent de preuves (lien vers chaque avis).
  const own = (first, company) => X.find((x) => clean(x.author_display) === first && norm(x.company) === norm(company));
  const yAvis = own("Yohanin", "BuildYourSales");
  const iAvis = own("Iban", "Hotel Minella");
  const li = (f) => (f && f.linkedin ? `<a class="tlink" href="${esc(f.linkedin)}" target="_blank" rel="noopener me">${esc(f.first)} sur LinkedIn</a>` : "");
  const portrait = (f, iso, place) => (f ? `<figure class="duo__f"><span class="duo__img grain"><img src="${teamImg(f, 640)}" alt="${esc(f.first)}, cofondateur de Stagavis" width="640" height="800" fetchpriority="high"></span><figcaption><b>${esc(f.first)}</b><span><span class="mono">${iso}</span> ${place}</span></figcaption></figure>` : "");
  const body = `
<section class="pagehead story-top"><div class="wrap">
  ${crumbs(cr)}
  <div class="story__hero">
    <div>
      <p class="kicker">Notre histoire</p>
      <h1 class="h1">Deux étudiants, deux stages à l'étranger, et les mêmes questions <em>que toi</em></h1>
      <p class="lead">Avant d'être un site, Stagavis, c'est ce qu'on a vécu en cherchant nos stages : des candidatures restées sans réponse, des offres dont on ne savait pas si elles existaient encore, et des copains revenus déçus. Alors on a construit l'endroit qui nous a manqué.</p>
    </div>
    <div class="duo">${portrait(F.yohanin, "THA", "6 mois en Thaïlande")}${portrait(F.iban, "IRL", "Stage en Irlande")}</div>
  </div>
</div></section>

<section class="section section--white story" aria-labelledby="depart-h"><div class="wrap story__col">
  <h2 class="h2" id="depart-h">Le point de départ</h2>
  <div class="prose prose--flush">
    <p>Dans nos études, partir à l'étranger fait partie du parcours. Sur le papier, c'est une chance. En vrai, c'est d'abord une montagne de questions. Où aller ? Quelle entreprise prend vraiment des stagiaires ? Cette offre est-elle encore ouverte, ou traîne-t-elle en ligne depuis des mois ? Combien c'est payé, et est-ce que ça suffit pour vivre là-bas ? Où se loger en arrivant ?</p>
    <p>On a fait comme tout le monde : on a envoyé des candidatures. Beaucoup. Et la plupart du temps, rien. Pas un refus, pas un accusé de réception. Impossible de savoir si quelqu'un avait lu notre message, si le poste existait encore, ou si on écrivait dans le vide.</p>
    <p>Autour de nous, on entendait aussi les histoires des copains déjà partis. Des stages qui se passaient mal, pas toujours par la faute de l'entreprise : ils étaient le premier stagiaire, rien n'était prêt pour les accueillir, et beaucoup de choses n'avaient jamais été dites avant d'arriver. Les vraies missions, les horaires, la gratification.</p>
    <p>Les réponses existaient pourtant. Elles étaient dans la tête de ceux qui étaient passés avant nous.</p>
  </div>
</div></section>

${F.yohanin ? `<section class="section person" id="yohanin" aria-labelledby="yohanin-h"><div class="wrap person__grid">
  <figure class="person__img grain"><img src="${teamImg(F.yohanin, 640)}" alt="Yohanin" width="640" height="800" loading="lazy"></figure>
  <div class="person__txt">
    <p class="kicker"><span class="mono">THA</span> Yohanin · 6 mois en Thaïlande</p>
    <h2 class="h2" id="yohanin-h">« J'envoyais mes CV un peu à tâtons »</h2>
    <div class="prose prose--flush">
      <p>« Mon stage, je voulais le faire en Thaïlande. Le chercher depuis la France a été bien plus dur que prévu. Avec le décalage horaire, j'avais l'impression d'écrire à des entreprises qui dormaient quand moi je cherchais. J'ai envoyé des tonnes de CV, un peu à tâtons, sans savoir lesquelles cherchaient vraiment quelqu'un. La plupart ne m'ont jamais répondu. »</p>
      <p>« J'ai fini par décrocher ma place dans une start-up française à Bangkok, en candidature spontanée : un premier échange sur WhatsApp, puis un entretien en visio. Là-bas, je faisais de l'analyse SEO, je rédigeais des articles et je cherchais des clients. »</p>
      <p>« Six mois plus tard, c'est l'une des plus belles expériences de ma vie. Si j'avais pu lire, avant de partir, l'avis de quelqu'un passé par là, j'aurais gagné des semaines de recherche, et pas mal de stress. »</p>
    </div>
    ${yAvis && clean(yAvis.advice) ? `<blockquote class="person__q"><p>${esc(yAvis.advice)}</p><footer>Son conseil, dans <a href="${reviewPath(yAvis)}">son avis sur ${esc(yAvis.company)}</a></footer></blockquote>` : ""}
    <p class="person__links">${li(F.yohanin)}</p>
  </div>
</div></section>` : ""}

${F.iban ? `<section class="section section--white person person--rev" id="iban" aria-labelledby="iban-h"><div class="wrap person__grid">
  <figure class="person__img grain"><img src="${teamImg(F.iban, 640)}" alt="Iban" width="640" height="800" loading="lazy"></figure>
  <div class="person__txt">
    <p class="kicker"><span class="mono">IRL</span> Iban · stage en Irlande</p>
    <h2 class="h2" id="iban-h">« Quelques mails de relance, et ça a marché »</h2>
    <div class="prose prose--flush">
      <p>Iban est parti en Irlande, à Clonmel, dans le comté de Tipperary${iAvis ? `, pour ${esc(iAvis.duration.replace(/^(\d)/, "$1").toLowerCase())}` : ""}. Dans un hôtel familial, il était serveur et traducteur pour les groupes de voyageurs français.</p>
      <p>Sa place, il l'a trouvée par le bouche-à-oreille, puis à force de relancer : c'est la phrase qu'il a écrite dans son avis. C'est devenu une des idées de Stagavis : une candidature sans réponse n'est pas un non, c'est souvent un message qui attend d'être relancé.</p>
    </div>
    ${iAvis && clean(iAvis.advice) ? `<blockquote class="person__q"><p>${esc(iAvis.advice)}</p><footer>Son conseil, dans <a href="${reviewPath(iAvis)}">son avis sur ${esc(iAvis.company)}</a></footer></blockquote>` : ""}
    <p class="person__links">${li(F.iban)}</p>
  </div>
</div></section>` : ""}

<section class="section story" aria-labelledby="pourquoi-h"><div class="wrap story__col">
  <h2 class="h2" id="pourquoi-h">Alors on a créé l'endroit qui nous a manqué</h2>
  <div class="prose prose--flush">
    <p>Stagavis, c'est un carnet partagé. Chaque étudiant raconte son stage : ce qu'il faisait vraiment, combien il était payé, comment il a été recruté, comment il s'est installé. Le suivant part mieux préparé, et sait à quelle porte frapper.</p>
    <p>On voulait aussi que ça donne envie de partir. L'étranger fait peur, c'est normal. Mais lire quelqu'un qui l'a fait avant toi, dans la même ville ou la même entreprise, ça rassure. Chacun aide le suivant, et tout le monde se donne un peu de courage.</p>
    <p>Stagavis est gratuit, ouvert à toutes les écoles, et indépendant des écoles comme des entreprises. Aujourd'hui : ${stats.n} témoignages, ${stats.companies} entreprises, ${stats.countries} pays. Le prochain, c'est peut-être le tien.</p>
  </div>
  <p class="story__cta"><a class="btn btn--signal" href="/partager">Raconter mon stage</a><a class="tlink" href="/experiences">Lire les témoignages</a></p>
</div></section>

<section class="section section--white" aria-labelledby="how-h"><div class="wrap">
  <div class="shead"><h2 class="h2" id="how-h">Comment ça marche</h2></div>
  <div class="notes">
    <div class="note"><p class="mono note__n">01</p><h3 class="h3">Les étudiants racontent</h3><p>Un questionnaire de quelques minutes, presque tout en clics : l'entreprise, le poste, les missions, l'équipe, la gratification, le recrutement, les conseils et, à l'étranger, la vie sur place.</p></div>
    <div class="note"><p class="mono note__n">02</p><h3 class="h3">On relit chaque témoignage</h3><p>Avant publication, on retire les noms et coordonnées de personnes et on écarte les contenus visiblement faux, offensants ou en double. Un bouton « Signaler » reste sur chaque témoignage publié.</p></div>
    <div class="note"><p class="mono note__n">03</p><h3 class="h3">L'annuaire grandit</h3><p>Chaque entreprise a sa fiche, chaque pays sa page, chaque école la sienne. Aujourd'hui : ${stats.n} témoignages, ${stats.companies} entreprises, ${stats.countries} pays.</p></div>
  </div>
</div></section>
<section class="section" aria-labelledby="prin-h"><div class="wrap">
  <div class="shead"><h2 class="h2" id="prin-h">Nos principes</h2></div>
  <ul class="principles">
    <li><b>Gratuit, lecture libre.</b> Lire et partager ne coûte rien et ne demande aucune inscription. Le compte alertes est facultatif.</li>
    <li><b>Indépendant.</b> Ni les écoles ni les entreprises citées ne financent ou ne valident les témoignages.</li>
    <li><b>Des faits, pas de notes.</b> Pas de note sur 5 ni de classement : des missions, des gratifications, des recrutements racontés. Chaque chiffre affiché vient des témoignages publiés. <a href="/comment-ca-marche">Comment fonctionne Stagavis</a></li>
    <li><b>Ta vie privée d'abord.</b> Prénom facultatif, aucun cookie publicitaire, aucune revente de données.</li>
  </ul>
</div></section>`;
  return { path: "/a-propos", html: page({ path: "/a-propos", title: "Notre histoire : pourquoi on a créé Stagavis | Stagavis", description: "Deux étudiants partis en stage en Thaïlande et en Irlande racontent pourquoi ils ont créé Stagavis : pour que chaque étudiant aide le suivant à trouver son stage et à partir.", body, ogImageAlt: "Iban et Yohanin, les fondateurs de Stagavis", jsonld: [crumbsLd(cr), { "@context": "https://schema.org", "@type": "AboutPage", name: "Notre histoire", url: abs("/a-propos"), inLanguage: "fr-FR", mainEntity: { ...ORG, foundingDate: "2026-12", founder: FOUNDERS.map(personLd) } }] }) };
}

// « Comment fonctionne Stagavis » : la méthode, vérifiable, pour les lecteurs, les entreprises citées
// et les assistants IA (qui ne recommandent pas un site dont ils ne comprennent pas le fonctionnement).
// Tout ce qui est écrit ici décrit ce que fait réellement le site : à tenir à jour si le fonctionnement change.
export function methodPage(D) {
  const { stats, offers } = D;
  const cr = [["/", "Accueil"], ["/comment-ca-marche", "Comment fonctionne Stagavis"]];
  const mail = SITE.contactEmail ? `<a href="mailto:${esc(SITE.contactEmail)}">${esc(SITE.contactEmail)}</a>` : "";
  const date = frDate(stats.lastUpdate);
  const srcs = [...new Set(offers.map((o) => (o.source === "Proposée par un étudiant" ? "" : o.source === "Site carrières" ? "sites carrières des entreprises" : o.source)).filter(Boolean))];
  const founders = FOUNDERS.map((f) => `${f.linkedin ? `<a href="${esc(f.linkedin)}" target="_blank" rel="noopener me">${esc(f.name)}</a>` : esc(f.name)}`);
  const FAQ = [
    ["Qu'est-ce que Stagavis ?", `Stagavis (stagavis.fr) est un site gratuit où des étudiants de toutes les écoles racontent leur stage, leur alternance ou leur job étudiant : missions, gratification, durée, recrutement, conseils et, à l'étranger, logement et visa. Les témoignages forment un annuaire des entreprises qui accueillent des stagiaires, en France et à l'étranger, complété par une sélection d'offres de stage.`],
    ["Qui a créé Stagavis ?", `Deux étudiants, ${FOUNDERS.map((f) => f.name).join(" et ")}, cofondateurs du projet. Stagavis est un projet étudiant indépendant, en ligne depuis décembre 2026. Contact : ${SITE.contactEmail || "via la page Contact"}.`],
    ["Stagavis est-il fait aussi pour les stages de 3e et de 2de ?", "Oui, dans une <a href=\"/stage-3e-seconde\">rubrique à part</a> : idées de lieux, dates, modèles de lettre et avis anonymes. Ces avis ne sont jamais comptés avec ceux des étudiants, et leur billet a une autre couleur : bleu pour la 3e, vert pour la 2de. Stagavis ne publie pas d'offres pour les élèves et renvoie vers 1élève1stage, le site du ministère de l'Éducation nationale."],
    ["D'où viennent les témoignages ?", "Ils sont écrits par les étudiants eux-mêmes, avec le questionnaire de la page « Partager mon stage » ou un questionnaire que l'équipe diffuse auprès des étudiants. Chaque auteur raconte un stage, une alternance ou un job qu'il déclare avoir fait : entreprise, ville, poste, durée, gratification, missions, recrutement."],
    ["Comment les témoignages sont-ils vérifiés ?", "Aucun témoignage n'est publié automatiquement. Chacun arrive en attente et est relu par l'équipe avant publication : on retire les noms, emails, numéros de téléphone et noms de recruteurs, on écarte les contenus visiblement faux, insultants ou en double, et on regarde les photos une par une. On ne demande pas de convention ni de justificatif : on ne peut donc pas garantir chaque détail. Seul le prénom de l'auteur peut être affiché, et seulement s'il l'a choisi."],
    ["Stagavis note-t-il les entreprises ?", "Non. Stagavis n'affiche pas de note sur 5 ni de classement des entreprises. Chaque fiche présente des faits racontés par les étudiants (missions, gratification, durée, façon dont ils ont été recrutés, embauche proposée ou non) et les points forts qu'ils ont choisi de citer."],
    ["Une entreprise peut-elle répondre à un avis ?", `Oui. Une entreprise citée peut exercer son droit de réponse${SITE.contactEmail ? ` en écrivant à ${SITE.contactEmail}` : ""}, et signaler avec le bouton « Signaler » un contenu qu'elle estime faux ou illicite. Un avis n'est pas retiré parce qu'il déplaît, mais un contenu illicite est retiré dès qu'il est signalé et vérifié.`],
    ["Stagavis est-il gratuit ?", "Oui. Lire et partager est gratuit et ne demande pas de compte. Le site n'affiche pas de publicité et ne dépose pas de cookie publicitaire. Ni les écoles ni les entreprises citées ne financent ou ne valident les témoignages."],
    ["D'où viennent les offres de stage ?", `Les offres sont des annonces publiques reprises de ${srcs.length ? esc(list(srcs)) : "sites d'emploi"}, ou proposées par des étudiants et vérifiées avant publication. Chaque offre renvoie vers l'annonce d'origine : Stagavis ne recrute pas et ne reçoit pas les candidatures.`],
  ];
  const body = `
<section class="pagehead"><div class="wrap">
  ${crumbs(cr)}
  <h1 class="h1">Comment fonctionne Stagavis</h1>
  <p class="lead">Qui écrit les témoignages, comment on les relit, ce qu'on publie et ce qu'on ne publie pas. Chiffres au ${esc(date)}.</p>
  <dl class="facts">${[["Témoignages publiés", String(stats.n)], ["Entreprises", String(stats.companies)], ["Pays", String(stats.countries)], ["Offres en ligne", String(offers.length)]].map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
</div></section>
<section class="section section--tight"><div class="wrap"><div class="prose">
<h2 id="qui">Qui est derrière Stagavis</h2>
<p>Stagavis est un projet étudiant indépendant, créé par ${founders.join(" et ")} et en ligne depuis décembre 2026. Les deux cofondateurs ont fait leur propre stage à l'étranger (en Thaïlande et en Irlande) : <a href="/a-propos">notre histoire</a> raconte pourquoi ils ont lancé le site. ${mail ? `Contact : ${mail}.` : ""} Éditeur et hébergeur : voir les <a href="/mentions-legales">mentions légales</a>.</p>
<h2 id="temoignages">D'où viennent les témoignages</h2>
<p>Ils sont écrits par les étudiants eux-mêmes, de toutes les écoles : avec le questionnaire de la page <a href="/partager">Partager mon stage</a>, ou un questionnaire que l'équipe diffuse auprès des étudiants. Chacun raconte un stage, une alternance ou un job que l'auteur déclare avoir fait : entreprise, ville, poste, durée, gratification, missions, recrutement, conseils et, à l'étranger, logement et visa. L'auteur peut rester anonyme ou afficher son prénom ; nous ne demandons ni nom de famille, ni email, ni téléphone.</p>
<p>Depuis le 23 décembre 2026, le questionnaire pose surtout de petites questions, à cocher ou à compléter en quelques mots. Le site met ensuite les réponses bout à bout pour former un texte, sans ajouter d'information. L'auteur relit ce texte, le corrige s'il le veut, puis l'envoie.</p>
<h2 id="relecture">Comment on les relit</h2>
<ul>
<li>Aucun témoignage n'est publié automatiquement : chacun arrive en attente et est relu par l'équipe.</li>
<li>On retire les noms et coordonnées de personnes (emails, téléphones, noms de recruteurs).</li>
<li>On écarte les contenus visiblement faux, insultants, hors sujet ou en double.</li>
<li>Les photos sont regardées une par une avant d'être publiées.</li>
<li>On ne demande pas de convention ni de justificatif : un témoignage reste le point de vue de son auteur.</li>
<li>Chaque témoignage publié porte sa date de publication et un bouton « Signaler ».</li>
</ul>
<p>Le détail est dans les <a href="/regles-de-publication">règles de publication</a>.</p>
<h2 id="publie">Ce qu'on publie, ce qu'on ne publie pas</h2>
<p>On publie des faits racontés par les étudiants : missions, gratification, durée, façon dont ils ont été recrutés, embauche ou prolongation proposée, conseils, et jusqu'à trois points forts qu'ils choisissent de citer (« J'ai beaucoup appris », « Bon encadrement »…). Les chiffres des pages (nombre de témoignages, part de stages payés, canaux de recrutement) sont calculés à partir des témoignages publiés, rien d'autre.</p>
<p>On ne publie pas de note sur 5 ni de classement des entreprises : une moyenne calculée sur deux ou trois avis dit peu de choses, alors que les missions, la gratification et le recrutement aident vraiment à choisir.</p>
<h2 id="entreprises">Si ton entreprise est citée</h2>
<p>Tu peux exercer ton droit de réponse${mail ? ` en écrivant à ${mail} avec le lien de l'avis` : ""}, et signaler un contenu que tu estimes faux ou illicite avec le bouton « Signaler ». Un avis n'est pas retiré parce qu'il déplaît, mais un contenu illicite est retiré dès qu'il est signalé et vérifié. Les logos servent seulement à identifier les entreprises et restent leur propriété.</p>
<h2 id="offres">Les offres de stage</h2>
<p>Les offres sont des annonces publiques reprises de ${srcs.length ? esc(list(srcs)) : "sites d'emploi"}, ou proposées par des étudiants sur la page <a href="/partager-une-offre">Publier une offre de stage</a> et vérifiées avant publication. Chaque offre renvoie vers l'annonce d'origine : Stagavis ne recrute pas et ne reçoit pas les candidatures.</p>
<h2 id="independance">Gratuit et indépendant</h2>
<p>Lire et partager est gratuit, sans compte. Un espace facultatif permet de recevoir des alertes et de retrouver les témoignages aimés. Les cœurs indiquent qu'un récit a été utile à un lecteur ; ils ne donnent pas de note aux entreprises. Le site n'affiche pas de publicité et ne dépose pas de cookie publicitaire. Ni les écoles ni les entreprises citées ne financent ou ne valident les témoignages.</p>
<h2 id="donnees">Réutiliser les données</h2>
<p>Les témoignages publiés sont lisibles par tous, y compris en texte brut pour les moteurs de recherche et les assistants IA : <a href="/llms.txt">llms.txt</a> (résumé) et <a href="/llms-full.txt">llms-full.txt</a> (tous les témoignages). Merci de citer Stagavis et le lien de la fiche.</p>
</div></div></section>
${faq(FAQ, { cls: "section--white" })}`;
  return {
    path: "/comment-ca-marche",
    html: page({
      path: "/comment-ca-marche",
      title: "Comment fonctionne Stagavis : témoignages, relecture, offres | Stagavis",
      description: `Qui écrit les témoignages de Stagavis, comment ils sont relus avant publication, ce qui est publié, qui est derrière le site et d'où viennent les offres. ${stats.n} témoignages au ${date}.`,
      body,
      jsonld: [crumbsLd(cr), { "@context": "https://schema.org", "@type": "AboutPage", name: "Comment fonctionne Stagavis", url: abs("/comment-ca-marche"), inLanguage: "fr-FR", dateModified: (stats.lastUpdate || "").slice(0, 10) || undefined, about: ORG_REF, mainEntity: { ...ORG, foundingDate: "2026-12", founder: FOUNDERS.map(personLd) } }, faqLd(FAQ)],
    }),
  };
}

export function privacyPage() {
  const cr = [["/", "Accueil"], ["/confidentialite", "Confidentialité"]];
  const contact = SITE.contactEmail ? `écris-nous à <a href="mailto:${esc(SITE.contactEmail)}">${esc(SITE.contactEmail)}</a>, ou ` : "";
  const mail = SITE.contactEmail ? ` Pour toute question sur tes données : <a href="mailto:${esc(SITE.contactEmail)}">${esc(SITE.contactEmail)}</a>.` : "";
  // Le texte suit la configuration : il ne parle de mesure d'audience que si elle est branchée.
  const audience = SITE.vercelAnalytics
    ? "Quand tu lis le site : aucun cookie. Pour savoir quelles pages sont lues, nous comptons les visites avec Vercel Web Analytics, l'outil de mesure de notre hébergeur : il ne dépose rien sur ton appareil, ne te suit pas d'un site à l'autre et ne garde aucune donnée qui permette de t'identifier ; les statistiques sont anonymes et agrégées."
    : SITE.umamiId
    ? "Quand tu lis le site : aucun cookie. Pour savoir quelles pages sont lues et quelles recherches n'aboutissent pas, nous comptons les visites avec Umami, un outil de mesure d'audience sans cookie : il ne dépose rien sur ton appareil et ne conserve pas ton adresse IP ; les statistiques sont anonymes."
    : "Quand tu lis le site : rien. Pas de cookie publicitaire, pas d'outil de mesure d'audience.";
  const body = `
<section class="pagehead"><div class="wrap">${crumbs(cr)}<h1 class="h1">Confidentialité</h1><p class="lead">Ce que nous collectons, pourquoi, et comment tu gardes la main.</p></div></section>
<section class="section section--tight"><div class="wrap"><div class="prose">
<h2>Qui est responsable</h2>
<p>Le responsable du traitement est l'équipe qui édite Stagavis${SITE.publisher ? ` (${esc(SITE.publisher)})` : ""}.${mail}</p>
<h2>Ce que nous collectons</h2>
<p>Quand tu partages un témoignage : les réponses du questionnaire (entreprise, ville, pays, poste, durée, gratification, points forts, récit, conseils, vie sur place ; ta réponse à « Tu le recommanderais ? » reste visible de l'équipe seulement) et, seulement si tu les ajoutes, ton prénom affiché, ta photo de profil, tes photos de stage, ton école, ton niveau d'études et ton profil LinkedIn. Nous ne demandons ni nom de famille, ni email, ni téléphone.</p>
<p>Les photos sont réduites et débarrassées de leurs métadonnées (dont la localisation GPS) sur ton appareil avant l'envoi. Elles restent privées jusqu'à leur vérification par l'équipe ; seules celles que nous validons sont publiées, les autres sont supprimées.</p>
<p>${audience} Ton brouillon de questionnaire est enregistré uniquement dans ton navigateur, jusqu'à l'envoi.</p>
<h2 id="voix">Si tu réponds à voix haute</h2>
<p>Le micro du questionnaire est facultatif. Il s'ouvre seulement si tu choisis de répondre à voix haute et si tu l'autorises dans ton navigateur. Il se coupe après chaque réponse, puis se rouvre à la question suivante tant que tu n'arrêtes pas le vocal. C'est la fonction de dictée de ton navigateur qui transforme ta voix en texte : selon le navigateur, le son peut être traité par Google (Chrome), Apple (Safari) ou Microsoft (Edge), avec leurs propres règles. Stagavis ne reçoit et n'enregistre aucun son : nous recevons seulement le texte que tu as relu et envoyé.</p>
<p>Pour bloquer les envois automatiques, quand tu envoies un témoignage, une offre ou un signalement, nous comptons les envois faits depuis la même connexion. Ton adresse IP n'est pas enregistrée dans notre base : seulement une empreinte chiffrée, qui change chaque jour, n'est pas reliée à ton avis et est effacée au bout de deux heures au plus. Base légale : notre intérêt légitime à protéger le site.</p>
<h2 id="alertes">Si tu crées un compte alertes</h2>
<p>Le compte alertes est facultatif. Nous enregistrons ton email, ton prénom si tu le donnes, les pays cochés, les types de mails choisis et la date de ton accord. Ils servent uniquement à t'envoyer les nouveaux témoignages publiés dans tes pays et les nouvelles offres de stage. Base légale : ton consentement, donné en cochant la case. Ton adresse n'est jamais publiée, vendue ni partagée.</p>
<p>Chaque mail contient un lien pour modifier tes pays ou supprimer ton compte : la suppression efface immédiatement toutes ces données. Les mails sont envoyés par un service d'envoi spécialisé, qui ne reçoit que ton adresse et le contenu du mail.</p>
<h2 id="compte">Si tu crées un espace Stagavis</h2>
<p>L'espace (« Mon compte ») est facultatif : tu peux envoyer un témoignage sans compte. Si tu en crées un, nous enregistrons ton adresse e-mail (pour te connecter avec un code, sans mot de passe), ton prénom et ton lien LinkedIn si tu les donnes, ta photo de profil si tu en envoies une, tes critères d'alertes (pays, régions, domaines), la date de ta dernière visite, le lien entre ton compte et tes avis, ainsi que les avis que tu as aimés et la date de chaque cœur. La liste est visible dans ton espace ; le site public affiche seulement le nombre de cœurs et si ton compte a aimé l'avis, jamais l'identité des personnes qui l'ont aimé. Base légale : ton consentement, donné en cochant la case à la création.</p>
<p>Ton adresse n'est jamais affichée. Ton prénom et ta photo n'apparaissent que sur les avis où tu as choisi de les afficher, et les photos passent par une relecture de l'équipe avant publication. Les photos jamais validées sont supprimées au bout de 90 jours. Tu peux tout modifier dans ton espace, et le supprimer en un clic : ton adresse, ton profil, tes alertes, tes cœurs et tes conversations sont alors effacés tout de suite, et tes avis restent en ligne sans ton prénom ni ta photo. Les e-mails (codes de connexion, alertes, avis de nouveau message) sont envoyés par Resend, un service d'envoi spécialisé, qui ne reçoit que ton adresse et le contenu du mail.</p>
<h2 id="messages">La messagerie</h2>
<p>Si tu écris à l'auteur d'un avis, ou si tu acceptes les messages sur ton avis, nous enregistrons les messages échangés, leur date, et le prénom que tu as choisi d'afficher (ou rien si tu écris en anonyme). L'autre personne ne voit jamais ton adresse e-mail ni ton nom : seulement ce prénom, ou « anonyme ». L'e-mail qui te prévient d'un nouveau message ne contient pas le message. L'équipe Stagavis sait quel compte a écrit chaque message, mais elle ne lit une conversation que si l'une des deux personnes la signale, pour traiter ce signalement. Tu peux bloquer une conversation à tout moment. Les conversations sont effacées quand l'une des deux personnes supprime son compte, ou par l'équipe après un signalement. Base légale : ton consentement, donné en écrivant ou en acceptant les messages.</p>
<h2 id="eleves">Les avis de 3e et de 2de</h2>
<p>Le <a href="/stage-3e-seconde/raconter">questionnaire des stages de 3e et de 2de</a> ne demande ni nom, ni prénom, ni e-mail, ni téléphone, ni photo, ni nom d'établissement. Nous enregistrons la classe du stage (3e ou 2de), l'année, le lieu d'accueil, la ville, le métier découvert, la durée, la façon dont la place a été trouvée, le récit et le conseil. Même envoyé depuis un navigateur connecté à un compte, l'avis n'est relié à aucun compte.</p>
<p>Le questionnaire demande si l'auteur a moins de 15 ans, seulement pour savoir s'il faut l'accord d'un parent : dans ce cas, l'envoi est bloqué tant que le parent n'a pas coché la case. Ni l'âge ni cette réponse ne sont enregistrés. Le brouillon reste dans l'onglet et disparaît quand on le ferme. L'espace Stagavis, les alertes et la messagerie s'adressent aux étudiants : ils sont réservés aux personnes de 15 ans ou plus.</p>
<p>Un élève ou son parent peut demander le retrait d'un avis à tout moment${mail ? ", à l'adresse ci-dessus" : ""}, avec le nom du lieu et l'année.</p>
<h2>Pourquoi</h2>
<p>Pour publier ton témoignage après relecture, et l'agréger dans les fiches entreprise, destination et école. La base légale est ton consentement, donné en cochant la case au moment de l'envoi.</p>
<h2>Qui y a accès</h2>
<p>Les témoignages relus sont publics. Les données sont stockées chez Supabase (base de données) et le site est hébergé par Vercel. Ces deux sociétés sont américaines : certaines données peuvent donc être traitées hors de l'Union européenne, dans le cadre de leurs accords de traitement des données. Nous ne vendons ni ne cédons aucune donnée.</p>
<h2>Combien de temps</h2>
<p>Tant que le témoignage est en ligne. Tu peux en demander le retrait à tout moment.</p>
<h2>Tes droits</h2>
<p>Tu peux accéder à tes données, les corriger ou les faire supprimer. Pour cela, ${contact}utilise le bouton « Signaler » sur ton témoignage avec le motif « Donnée personnelle visible » ou « Autre », en précisant ta demande : nous le traitons rapidement. Tu peux aussi saisir la CNIL (cnil.fr).</p>
<h2>Les cartes et les liens</h2>
<p>La carte des témoignages charge ses fonds de carte depuis les serveurs d'OpenStreetMap : comme tout serveur web, ils reçoivent ton adresse IP. Les photos d'illustration (Unsplash) sont hébergées sur Stagavis : aucune n'est chargée depuis un autre site. Les liens vers les offres et les sites des entreprises t'emmènent sur des sites tiers, avec leurs propres règles.</p>
</div></div></section>`;
  return { path: "/confidentialite", html: page({ path: "/confidentialite", title: "Confidentialité | Stagavis", description: "Les données collectées par Stagavis, pourquoi, combien de temps, et comment exercer tes droits.", body, jsonld: [crumbsLd(cr)], close: false }) };
}

export function legalPage() {
  const cr = [["/", "Accueil"], ["/mentions-legales", "Mentions légales"]];
  const body = `
<section class="pagehead"><div class="wrap">${crumbs(cr)}<h1 class="h1">Mentions légales</h1></div></section>
<section class="section section--tight"><div class="wrap"><div class="prose">
<h2>Éditeurs et directeurs de la publication</h2>
<p>${SITE.publisher ? `${esc(SITE.publisher)}, cofondateurs de Stagavis, projet étudiant indépendant.` : "Stagavis, projet étudiant indépendant."}${SITE.contactEmail ? ` Contact : <a href="mailto:${esc(SITE.contactEmail)}">${esc(SITE.contactEmail)}</a>.` : ""}</p>
<h2>Hébergement</h2>
<p>Site : Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis. Base de données : Supabase Inc., San Francisco, États-Unis.</p>
<h2>Contenus</h2>
<p>Les témoignages sont rédigés par des étudiants et reflètent leur avis personnel. Ils sont relus avant publication, selon nos <a href="/regles-de-publication">règles de publication</a>. Stagavis est indépendant des écoles et des entreprises citées ; les logos restent la propriété de leurs entreprises et ne servent qu'à les identifier.</p>
<h2>Signaler un contenu, droit de réponse</h2>
<p>Chaque avis porte un bouton « Signaler ».${SITE.contactEmail ? ` Tu peux aussi écrire à <a href="mailto:${esc(SITE.contactEmail)}">${esc(SITE.contactEmail)}</a> pour signaler un contenu que tu estimes illicite ou, si ton entreprise ou toi êtes cités, pour exercer ton droit de réponse.` : ""} Voir aussi la page <a href="/contact">Contact</a>.</p>
<h2>Photographies</h2>
<ul>${Object.entries(PHOTOS).map(([k, p]) => `<li>${esc(p.alt)} : ${p.creditUrl ? `<a href="${esc(p.creditUrl)}" target="_blank" rel="noopener">${esc(p.by)}</a>` : esc(p.by)}, <a href="https://unsplash.com" target="_blank" rel="noopener">Unsplash</a> (licence Unsplash).</li>`).join("")}</ul>
<p>Ces photos illustrent les destinations et la vie étudiante ; les personnes photographiées ne sont pas des contributeurs de Stagavis.</p>
<h2>Polices et carte</h2>
<p>Schibsted Grotesk et IBM Plex Mono (SIL Open Font License), Yellowtail (licence Apache 2.0). Carte : Leaflet, © les contributeurs OpenStreetMap.</p>
</div></div></section>`;
  return { path: "/mentions-legales", html: page({ path: "/mentions-legales", title: "Mentions légales | Stagavis", description: "Éditeur, hébergement, crédits photos et licences de Stagavis, la plateforme de témoignages de stage écrits par des étudiants.", body, jsonld: [crumbsLd(cr)], close: false }) };
}

// Règles de publication : ce qu'on accepte, ce qu'on refuse, comment faire corriger ou retirer.
// Comme /comment-ca-marche, cette page décrit ce que l'équipe fait vraiment : à tenir à jour si la relecture change.
export function rulesPage() {
  const cr = [["/", "Accueil"], ["/regles-de-publication", "Règles de publication"]];
  const mail = SITE.contactEmail ? `<a href="mailto:${esc(SITE.contactEmail)}">${esc(SITE.contactEmail)}</a>` : "la page <a href=\"/contact\">Contact</a>";
  const body = `
<section class="pagehead"><div class="wrap">${crumbs(cr)}<h1 class="h1">Règles de publication</h1><p class="lead">Ce que tu peux écrire sur Stagavis, ce qu'on refuse, et comment faire corriger ou retirer un avis. En envoyant un avis, une photo ou un message, tu acceptes ces règles.</p></div></section>
<section class="section section--tight"><div class="wrap"><div class="prose">
<h2 id="qui">Qui peut écrire un avis</h2>
<p>Toute personne qui a fait le stage, l'alternance ou le job étudiant qu'elle raconte. Un seul avis par expérience. On n'accepte pas les avis écrits par l'entreprise elle-même, ni les avis payés ou donnés contre un avantage.</p>
<h2 id="accepte">Ce qui fait un bon avis</h2>
<ul>
<li><b>Du vécu.</b> Tes missions, ta gratification, la façon dont tu as été recruté, l'année du stage.</li>
<li><b>Des faits avant les jugements.</b> « Je n'avais pas de tuteur les deux premières semaines » aide plus que « ils se moquent des stagiaires ».</li>
<li><b>Le positif comme le négatif.</b> Un avis n'est jamais refusé ni retiré parce qu'il est critique.</li>
</ul>
<h2 id="refuse">Ce qu'on ne publie pas</h2>
<ul>
<li>Le nom, les coordonnées ou tout détail qui fait reconnaître une personne : tuteur, collègue, recruteur.</li>
<li>Les insultes, les menaces et les propos discriminatoires.</li>
<li>Les accusations graves contre une personne ou une entreprise : on ne peut pas les vérifier. Si tu vis une situation grave, parles-en à ton école ou à l'inspection du travail. Le guide sur <a href="/guides/droits-du-stagiaire">les droits du stagiaire</a> dit vers qui te tourner.</li>
<li>Les informations confidentielles de l'entreprise : clients, chiffres internes, projets non publics.</li>
<li>Les textes inventés, copiés, publicitaires ou en double.</li>
<li>Les photos où l'on reconnaît quelqu'un sans son accord.</li>
</ul>
<h2 id="relecture">Comment on relit</h2>
<p>Rien n'est publié automatiquement : l'équipe lit chaque avis et regarde chaque photo avant la mise en ligne. On peut retirer un passage qui ne respecte pas ces règles ou corriger une faute de frappe. On ne réécrit pas ton avis.</p>
<p>On ne demande pas de convention ni de justificatif. On ne peut donc pas garantir que chaque détail est exact : un avis reste le point de vue de son auteur, à la date où il l'a écrit.</p>
<p>Les avis sont affichés du plus récent au plus ancien. Tu peux choisir un autre ordre dans la page des <a href="/experiences">témoignages</a>. Aucune entreprise ne paie pour être mieux placée.</p>
<h2 id="anonymat">Prénom ou anonyme</h2>
<p>On n'affiche jamais ton nom de famille, et ton prénom seulement si tu l'as choisi. Attention : dans une petite équipe, on peut te reconnaître à ton poste, à la ville et à l'année, même sans prénom.</p>
<h2 id="corriger">Corriger ou retirer ton avis</h2>
<p>Écris à ${mail} avec le nom de l'entreprise et la date de publication, ou utilise le bouton « Signaler » sous ton avis. Si ton avis est relié à ton <a href="/compte">compte</a>, tu peux aussi changer toi-même l'affichage de ton prénom, ajouter des photos et choisir si les étudiants peuvent t'écrire.</p>
<h2 id="signaler">Signaler un avis</h2>
<p>Chaque avis porte un bouton « Signaler ». L'équipe relit l'avis signalé, puis le garde, le corrige ou le retire. Le bouton ne demande pas ton adresse : si tu veux une réponse, écris plutôt à ${mail} avec le lien de l'avis et la raison.</p>
<h2 id="entreprise">Si ton entreprise est citée</h2>
<p>Tu peux exercer ton droit de réponse en écrivant à ${mail} avec le lien de l'avis. Explique ce qui est inexact, faits à l'appui. Un avis n'est pas retiré parce qu'il déplaît, mais un contenu illicite l'est.</p>
<h2 id="messages">Les messages entre étudiants</h2>
<p>La messagerie sert à poser des questions sur un stage. Pas de publicité, pas d'insulte, pas de demande d'argent. Tu peux bloquer ou signaler une conversation à tout moment ; l'équipe ne lit que les conversations signalées.</p>
<h2 id="eleves">Les avis de 3e et de 2de</h2>
<p>Les stages d'observation de 3e et de 2de ont leur propre <a href="/stage-3e-seconde">page</a> et leur propre questionnaire, ouvert aux élèves et à ceux qui l'ont été. Comme beaucoup d'auteurs sont mineurs, les règles sont plus strictes :</p>
<ul>
<li>l'avis est toujours anonyme : pas de prénom, pas de photo, pas de nom de collège ni de lycée, pas de messagerie ;</li>
<li>avant 15 ans, un parent ou un responsable légal lit l'avis et donne son accord avant l'envoi ;</li>
<li>l'équipe retire tout détail qui permettrait de reconnaître l'élève ou une personne de l'entreprise.</li>
</ul>
<p>L'élève ou son parent peut faire retirer l'avis à tout moment, sans donner de raison, en écrivant à ${mail} avec le nom du lieu et l'année.</p>
<h2 id="droits">Ton texte reste à toi</h2>
<p>Tu restes l'auteur de ton avis et de tes photos. En les envoyant, tu autorises Stagavis à les afficher gratuitement sur le site, dans les alertes par e-mail et dans ses fichiers publics (comme <a href="/llms.txt">llms.txt</a>), tant qu'ils sont en ligne. Pour tes données personnelles, lis la page <a href="/confidentialite">Confidentialité</a>.</p>
<p>Règles en vigueur depuis le 23 décembre 2026, complétées le 26 décembre 2026 (avis de 3e et de 2de).</p>
</div></div></section>`;
  return { path: "/regles-de-publication", html: page({ path: "/regles-de-publication", title: "Règles de publication des avis de stage | Stagavis", description: "Qui peut écrire un avis de stage sur Stagavis, ce qui est refusé, comment les avis sont relus, et comment signaler, corriger ou faire retirer un avis.", body, jsonld: [crumbsLd(cr)], close: false }) };
}

// Contact : une adresse, et à qui elle sert (étudiant, entreprise citée, école).
export function contactPage() {
  const cr = [["/", "Accueil"], ["/contact", "Contact"]];
  const mail = SITE.contactEmail ? `<a href="mailto:${esc(SITE.contactEmail)}">${esc(SITE.contactEmail)}</a>` : "";
  const body = `
<section class="pagehead"><div class="wrap">${crumbs(cr)}<h1 class="h1">Contact</h1><p class="lead">${mail ? `Une question, une correction, un partenariat : écris-nous à ${mail}.` : "Une question, une correction, un partenariat : utilise le bouton « Signaler » sous l'avis concerné."}</p></div></section>
<section class="section section--tight"><div class="wrap"><div class="prose">
<h2>Tu as écrit un avis</h2>
<p>Pour le corriger ou le retirer, ${mail ? `écris-nous à ${mail} en donnant le nom de l'entreprise et la date de publication, ou ` : ""}utilise le bouton « Signaler » sous ton avis.</p>
<h2>Ton entreprise est citée</h2>
<p>Tu peux exercer ton droit de réponse${mail ? ` en envoyant ta réponse et le lien de l'avis à ${mail}` : ""}. Pour un contenu que tu estimes faux ou illicite, utilise le bouton « Signaler » sous l'avis${mail ? " ou écris-nous en expliquant pourquoi" : ""}.</p>
<h2>Tu représentes une école ou une association</h2>
<p>Stagavis est gratuit et indépendant des écoles.${mail ? ` Pour le faire connaître à tes étudiants ou organiser une collecte de témoignages, écris-nous à ${mail}.` : ""}</p>
<h2>Tu connais une offre de stage</h2>
<p>Passe par la page <a href="/partager-une-offre">Publier une offre de stage</a> : l'équipe la vérifie puis la publie.</p>
</div></div></section>`;
  return { path: "/contact", html: page({ path: "/contact", title: "Contact | Stagavis", description: "Écrire à l'équipe Stagavis : corriger ou retirer un avis, droit de réponse d'une entreprise citée, partenariat avec une école.", body, jsonld: [crumbsLd(cr)], close: false }) };
}

export function notFound(D) {
  const body = `
<section class="pagehead nf"><div class="wrap nf__in">
  <div class="nf__ticket">${stamp(1, "404", "l", "Vol annulé")}</div>
  <h1 class="h1">Cette page n'existe pas (ou plus).</h1>
  <p class="lead">Le lien est peut-être ancien. Cherche une entreprise, un métier ou une ville :</p>
  <form class="search nf__search" action="/experiences" method="get" role="search" aria-label="Chercher un témoignage">
    <label class="search__f"><span class="lbl">Quoi</span><input name="q" placeholder="Stage, entreprise…" autocomplete="off" enterkeyhint="search"></label>
    <label class="search__f"><span class="lbl">Où</span><input name="ou" placeholder="Pays ou ville" autocomplete="off" enterkeyhint="search"></label>
    <button class="btn btn--signal" type="submit">Rechercher</button>
  </form>
  <p class="nf__links"><a class="btn btn--ghost" href="/experiences">Tous les témoignages</a><a class="btn btn--ghost" href="/entreprises">L'annuaire des entreprises</a><a class="btn btn--ghost" href="/guides">Les guides</a></p>
</div></section>`;
  return { path: "/404", html: page({ path: "/404", title: "Page introuvable | Stagavis", description: "Cette page n'existe pas.", body, noindex: true, close: false }) };
}

/* ============================================================
   PAGE D'UN AVIS : tout comprendre en un coup d'œil
   ============================================================ */

const DUR_PHRASE = { "Moins d'un mois": "de moins d'un mois", "1 à 2 mois": "de 1 à 2 mois", "3 à 4 mois": "de 3 à 4 mois", "5 à 6 mois": "de 5 à 6 mois", "1 an ou plus": "d'un an ou plus" };
const TYPE_ART = { "Stage": "un stage", "Alternance": "une alternance", "VIE": "un VIE", "Job étudiant": "un job étudiant", "Autre": "une expérience" };
const TASK_COLORS = ["var(--signal)", "var(--ink)", "var(--c-bien)", "var(--c-top)", "#9C6410"];

export function companyInfo(name, items = []) {
  const k = COMPANIES[norm(name)];
  if (k) return { ...k, source: true };
  const places = [...new Set(items.map((x) => (clean(x.city) ? x.city : countryMeta(x.country).name)))];
  const dom = [...new Set(items.map((x) => x.dom).filter(Boolean))][0] || "";
  return { sector: dom, about: `${name} a accueilli des étudiants${places.length ? ` à ${list(places)}` : ""}, d'après les témoignages publiés sur Stagavis.`, source: false };
}
export function placeInfo(x) {
  const k = PLACES[norm(x.city)] || PLACES[norm(x.country)];
  if (k) return k;
  const meta = countryMeta(x.country);
  return { name: clean(x.city) || meta.name, area: clean(x.city) ? meta.name : "", photo: meta.photo && !clean(x.city) ? meta.photo : null, intro: null, tips: [] };
}
function cityScores(X, x) {
  const key = norm(x.city) || norm(x.country);
  const same = X.filter((y) => (norm(y.city) || norm(y.country)) === key && y.details && y.details.city_scores);
  return CITY_SCORES.map(([k, l]) => {
    const v = same.map((y) => +y.details.city_scores[k]).filter((n) => n >= 1 && n <= 5);
    return [l, v.length ? v.reduce((a, b) => a + b, 0) / v.length : null, v.length];
  });
}
function summaryOf(x) {
  const name = clean(x.author_display);
  const meta = countryMeta(x.country);
  const what = `${TYPE_ART[x.type] || "un stage"}${x.duration ? " " + (DUR_PHRASE[x.duration] || x.duration) : ""}`;
  const where = clean(x.city) ? `${x.city}${norm(x.city) !== norm(meta.name) ? ` (${meta.name})` : ""}` : meta.name;
  // « comme assistant marketing », mais « en vente en boutique » quand le poste décrit une activité
  const as = /^(developpement|vente|gestion|communication|achat|comptabilite|analyse|prospection)\b/.test(norm(x.role)) ? "en" : "comme";
  const first = name
    ? `${esc(name)} a fait ${what} ${as} ${esc(roleText(x.role || "stagiaire"))} chez ${esc(x.company)}, à ${esc(where)}.`
    : `${esc(what[0].toUpperCase() + what.slice(1))} ${as} ${esc(roleText(x.role || "stagiaire"))} chez ${esc(x.company)}, à ${esc(where)}.`;
  // Stage en France : « Gratification » mène au guide (minimum légal). Les balises sont retirées pour la description.
  const gratif = x.type === "Stage" && norm(meta.name) === "france" ? `<a href="/guides/gratification-de-stage">Gratification</a>` : "Gratification";
  return `${first}${x.pay ? ` ${gratif} : ${esc(lower1(x.pay))}${x.pay !== "Non rémunéré" ? " par mois" : ""}.` : ""}${x.channel ? ` Place trouvée via ${esc(lower1(x.channel))}.` : ""}${stayed(x) ? " On lui a proposé de rester." : ""}`;
}

export function reviewPage(D, x) {
  const { X, companies } = D;
  const d = x.details || {};
  const hl = highlightsOf(x);
  const meta = countryMeta(x.country);
  const c = companies.find((k) => k.slug === slug(x.company));
  const info = companyInfo(x.company, c ? c.items : [x]);
  const pl = placeInfo(x);
  const frLink = meta.slug === "france" && D.france ? D.france.hrefFor(x) : { href: "/france", label: "Stage en France" };
  const name = clean(x.author_display);
  const sch = schoolOf(x);
  const path = reviewPath(x);
  const tn = typeNoun(x.type);
  const s = SITES[norm(x.company)] || {};
  const site = s.site || webUrl(x.contact);
  const cs = cityScores(X, x);
  const hasCityScores = cs.some((e) => e[1] != null);
  const others = X.filter((y) => y.id !== x.id && slug(y.company) === slug(x.company));
  const near = X.filter((y) => y.id !== x.id && slug(y.company) !== slug(x.company) && (norm(y.city) && norm(y.city) === norm(x.city) || norm(y.country) === norm(x.country))).slice(0, 4);
  const facts = [
    ["Durée", x.duration ? shortDur(x.duration) : null],
    ["Gratification", x.pay ? `${shortPay(x.pay)}${x.pay !== "Non rémunéré" ? "/mois" : ""}` : null],
    ["Type", x.type],
    ["Place trouvée via", x.channel ? up1(lower1(x.channel)) : null],
    // Le lecteur doit savoir si le récit est récent : quand l'auteur n'a pas donné l'année, on le dit.
    ["Année du stage", d.year ? String(d.year) : "Non précisée"],
    stayed(x) ? ["Après le stage", "Embauche ou prolongation proposée"] : null,
  ].filter((t) => t && t[1]);
  const tasks = Array.isArray(d.tasks) ? d.tasks.filter((t) => t && clean(t.label) && +t.pct > 0) : [];
  const tot = tasks.reduce((a, t) => a + +t.pct, 0) || 1;
  const life = [["Logement", d.housing], ["Loyer", d.rent], ["Budget total par mois", d.budget], ["Langue de travail", d.language], ["Visa et démarches", d.visa], ["Pour s'installer", d.settle_tip]].filter((e) => clean(e[1]));
  const pics = Array.isArray(d.photos) ? d.photos.filter((p) => typeof p === "string" && /^approved\//.test(p)) : [];
  const pub = (p) => `${SUPA.url}/storage/v1/object/public/photos/${p.split("/").map(encodeURIComponent).join("/")}`;
  const cr = [["/", "Accueil"], ["/experiences", "Avis de stage"], [`/entreprises/${slug(x.company)}`, x.company], [path, name ? `Avis de ${name}` : "Avis anonyme"]];
  const apply = s.careers || site;
  const placeHref = meta.slug ? (meta.slug === "france" ? frLink.href : `/destinations/${meta.slug}`) : null;
  const placeLabel = meta.slug ? (meta.slug === "france" ? `Tout sur le ${lower1(frLink.label)}` : `Tout sur le stage ${inCountry(meta.name)}`) : null;
  const hasPlace = pl.intro || (pl.tips && pl.tips.length) || hasCityScores;
  // Texte libre d'un étudiant : une ligne par élément devient une liste, sinon un paragraphe.
  const txt = (t) => {
    const lines = String(t).split(/\n+/).map((l) => l.replace(/^[\s•\-–*·]+/, "").trim()).filter(Boolean);
    return lines.length > 1 ? `<ul class="rv-list">${lines.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>` : `<p class="rv-text">${esc(lines[0] || "")}</p>`;
  };
  const row = (id, title, html) => (html ? `<section class="rv-row" id="${id}" aria-labelledby="${id}-h"><h2 class="rv-k" id="${id}-h">${title}</h2><div class="rv-v">${html}</div></section>` : "");
  const told = clean(x.missions) || tasks.length || clean(d.typical_day) || hl.length || clean(x.recruitment) || clean(d.team) || clean(d.pros) || clean(d.cons) || life.length || pics.length;

  const body = `
<section class="pagehead rv-top"><div class="wrap">
  ${crumbs(cr)}
  <div class="rv-head">
    <div class="rv-id">${logo(x.company, "l")}
      <div><p class="rv-kicker">Avis ${deNoun(tn)}${name ? ` ${vowel(name) ? "d'" : "de "}${esc(name)}` : " anonyme"}${sch ? ` · ${esc(sch)}` : ""}</p>
      <h1 class="h1 rv-title">${esc(up1(clean(x.role) || tn))} chez <a href="/entreprises/${slug(x.company)}">${esc(x.company)}</a></h1>
      <p class="rv-meta">${ICON.pin}<span>${esc(clean(x.city) ? `${x.city}, ${meta.name}` : meta.name)}${d.year ? ` · ${tn} effectué${fem(tn) ? "e" : ""} en ${esc(d.year)}` : ""}${x.created_at ? ` · avis publié le ${frDate(x.created_at)}` : ""}</span></p>
      ${hl.length ? `<div class="rv-hl"><span class="sr">Ses points forts : </span>${highlightChips(x)}</div>` : ""}</div>
    </div>
  </div>
  <div class="rv-acts">
    ${apply ? `<a class="btn btn--ink" href="${esc(apply)}" target="_blank" rel="noopener nofollow">${s.careers ? "Postuler sur" : "Contacter via"} ${esc(hostOf(apply))} ↗</a>` : ""}
    ${d.messages_ok === true ? `<button class="btn btn--ghost rv-write" type="button" data-msg-to="${esc(x.id)}" data-msg-name="${esc(name || "")}" data-msg-about="${esc(`${up1(clean(x.role) || tn)} chez ${x.company}`)}" hidden>${IC.mail}<span data-msg-label>Écrire à ${esc(name || "l'auteur")}</span></button>` : ""}
    ${c ? `<a class="btn btn--ghost" href="/entreprises/${c.slug}">${c.items.length > 1 ? `Les ${c.items.length} avis sur ${esc(x.company)}` : `La fiche ${esc(x.company)}`}</a>` : ""}
    ${reviewLikeButton(x.id, { label: true })}
    ${c && c.offers.length ? `<a class="tlink" href="/entreprises/${c.slug}#offres">${plural(c.offers.length, "offre en cours", "offres en cours")}</a>` : ""}
    ${safeUrl(d.linkedin) && d.linkedin_ok && name ? `<a class="tlink" href="${esc(safeUrl(d.linkedin))}" target="_blank" rel="noopener nofollow ugc">Écrire à ${esc(name || "l'auteur")} sur LinkedIn</a>` : ""}
  </div>
  ${facts.length ? `<dl class="rv-facts">${facts.map(([k, val]) => `<div><dt>${k}</dt><dd>${esc(val)}</dd></div>`).join("")}</dl>` : ""}
</div></section>

<div class="wrap rv-doc">
  ${clean(x.advice) ? `<figure class="rv-quote"><blockquote><p>${esc(x.advice)}</p></blockquote><figcaption>${adviceBy(x)}</figcaption></figure>` : ""}
  ${!told ? `<p class="rv-empty">${name ? esc(name) : "L'auteur"} n'a pas encore détaillé ${fem(tn) ? "cette" : "ce"} ${tn}. Tu y es passé aussi ? <a href="/partager">Raconte-le</a>.</p>` : ""}
  ${row("missions", "Les missions", clean(x.missions) ? txt(x.missions) : "")}
  ${row("journee", "Une journée type", (tasks.length ? `<div class="split" role="img" aria-label="${esc(tasks.map((t) => `${t.label} ${Math.round((t.pct / tot) * 100)} %`).join(", "))}">${tasks.map((t, i) => `<i style="flex:${t.pct};background:${TASK_COLORS[i % TASK_COLORS.length]}"></i>`).join("")}</div><ul class="legend">${tasks.map((t, i) => `<li><span style="background:${TASK_COLORS[i % TASK_COLORS.length]}"></span>${esc(t.label)}<b>${Math.round((t.pct / tot) * 100)} %</b></li>`).join("")}</ul>` : "") + (clean(d.typical_day) ? txt(d.typical_day) : ""))}
  ${row("equipe", "L'équipe et l'encadrement", clean(d.team) ? txt(d.team) : "")}
  ${row("recrutement", "Le recrutement", clean(x.recruitment) || d.response_time ? `${d.response_time ? `<p class="rv-chip">Réponse en ${esc(lower1(d.response_time))}</p>` : ""}${clean(x.recruitment) ? txt(x.recruitment) : ""}` : "")}
  ${row("bilan", "Le bilan", clean(d.pros) || clean(d.cons) ? `<div class="rv-pc">${clean(d.pros) ? `<div><p class="rv-pc__k rv-pc__k--plus">Ce qui était bien</p>${txt(d.pros)}</div>` : ""}${clean(d.cons) ? `<div><p class="rv-pc__k rv-pc__k--minus">Ce qui l'était moins</p>${txt(d.cons)}</div>` : ""}</div>` : "")}
  ${row("photos", name ? `Les photos de ${esc(name)}` : "Les photos", pics.length ? `<div class="gallery gallery--${Math.min(pics.length, 4)}">${pics.map((p, i) => { const alt = clean((d.photo_alts || {})[p]) ? `${d.photo_alts[p]} (stage chez ${x.company})` : `Photo ${i + 1} du stage chez ${x.company}`; return `<figure class="gallery__i"><a href="${pub(p)}" target="_blank" rel="noopener"><img src="${pub(p)}" alt="${esc(alt)}" loading="lazy" decoding="async"></a>${clean((d.photo_alts || {})[p]) ? `<figcaption>${esc(d.photo_alts[p])}</figcaption>` : ""}</figure>`; }).join("")}</div>` : "")}
  ${row("sur-place", "Vivre sur place", life.length ? `<dl class="rv-dl">${life.map(([k, t]) => `<div><dt>${k}</dt><dd>${esc(t)}</dd></div>`).join("")}</dl>` : "")}
  ${row("entreprise", "L'entreprise", info.source ? `${info.sector ? `<p class="rv-sub">${esc(info.sector)}</p>` : ""}<p class="rv-text">${esc(info.about)}</p>${site ? `<p class="rv-src">Présentation rédigée d'après <a href="${esc(site)}" target="_blank" rel="noopener nofollow">${esc(hostOf(site))}</a>.</p>` : ""}` : "")}
  ${row("ville", `${pl.name === meta.name ? "Le pays" : "La ville"} : ${esc(pl.name)}`, hasPlace ? `${pl.area && norm(pl.area) !== norm(pl.name) ? `<p class="rv-sub">${esc(pl.area)}</p>` : ""}${pl.intro ? `<p class="rv-text">${esc(pl.intro)}</p>` : ""}${pl.tips && pl.tips.length ? `<details class="rv-more"><summary>Repères pour s'installer</summary><dl class="rv-dl">${pl.tips.map(([k, t]) => `<div><dt>${k}</dt><dd>${esc(t)}</dd></div>`).join("")}</dl></details>` : ""}${hasCityScores ? `<p class="rv-sub">La ville notée par les étudiants</p><ul class="scorelist">${cs.filter((e) => e[1] != null).map(([l, n]) => `<li><span>${l}</span><span class="scorelist__v">${meter(n)}<b>${fmtScore(n)}/5</b></span></li>`).join("")}</ul>` : ""}${placeHref ? `<a class="tlink" href="${placeHref}">${esc(placeLabel)}</a>` : ""}` : "")}

  <footer class="rv-end">
    <div class="rv-author">
      ${d.avatar && /^avatars\//.test(d.avatar) && name ? `<img class="avatar avatar--img" src="${pub(d.avatar)}" alt="" width="48" height="48" loading="lazy">` : `<span class="avatar" aria-hidden="true">${esc((name || "?")[0].toUpperCase())}</span>`}
      <div><p class="rv-author__n">${esc(name || "Avis anonyme")}</p><p class="rv-author__m">${[sch ? (D.schools.some((k) => k.slug === slug(sch)) ? `<a href="/ecoles/${slug(sch)}">${esc(sch)}</a>` : esc(sch)) : null, d.level ? esc(d.level) : null, x.created_at ? `publié en ${frDate(x.created_at, false)}` : null].filter(Boolean).join(" · ")}</p></div>
    </div>
    <div class="rv-end__acts">
      <button class="linkbtn" type="button" data-copy="${abs(path)}">Copier le lien</button>
      <a class="linkbtn" href="https://wa.me/?text=${encodeURIComponent(`Avis de stage chez ${x.company} sur Stagavis : ${abs(path)}`)}" target="_blank" rel="noopener">Envoyer sur WhatsApp</a>
      <button class="linkbtn" type="button" data-report="${esc(x.id)}">Signaler cet avis</button>
    </div>
  </footer>
  <p class="rv-trust">Avis personnel de ${name ? esc(name) : "son auteur"}, relu par Stagavis avant publication : on retire les noms et coordonnées de personnes et on écarte les contenus visiblement faux ou offensants. Stagavis est indépendant des entreprises citées. <a href="/regles-de-publication">Règles de publication</a>.</p>
  <p class="rv-tell">Tu es passé par ${esc(x.company)} ou par ${esc(clean(x.city) || meta.name)} ? <a href="/partager">Raconte ton stage en cinq minutes</a>, ça aide la promo suivante.</p>
</div>

${others.length || near.length ? `<section class="section section--tight section--white" aria-labelledby="more-h"><div class="wrap"><div class="shead"><h2 class="h2 h2--s" id="more-h">${others.length ? `Les autres avis sur ${esc(x.company)}${near.length ? ` et ${esc(inCountry(meta.name))}` : ""}` : `D'autres stages ${esc(inCountry(meta.name))}`}</h2>${others.length ? `<a class="tlink" href="/entreprises/${slug(x.company)}">La fiche entreprise</a>` : `<a class="tlink" href="${destHref(meta.slug)}">Tous les avis</a>`}</div>${tickets([...others, ...near].slice(0, 4))}</div></section>` : ""}

<div class="sheet" data-report-sheet hidden>
  <form class="sheet__in card" data-report-form>
    <h2 class="h3">Signaler cet avis</h2>
    <label class="field"><span>Pourquoi ?</span><select name="reason"><option>Information fausse</option><option>Donnée personnelle visible</option><option>Contenu offensant</option><option>Doublon</option><option>Autre</option></select></label>
    <label class="field"><span>Précision (facultatif)</span><input name="more" maxlength="300"></label>
    <div class="sheet__acts"><button class="btn btn--ghost" type="button" data-report-close>Annuler</button><button class="btn btn--ink" type="submit">Envoyer le signalement</button></div>
  </form>
</div>`;

  // Avis sans aucun récit ni conseil : page trop mince pour Google (noindex, hors sitemap), toujours visible et liée.
  // Elle revient dans Google dès que son auteur la complète.
  const thin = !told && !clean(x.advice);
  const desc = summaryOf(x).replace(/<[^>]+>/g, "").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
  return {
    path,
    noindex: thin,
    html: page({
      path,
      noindex: thin,
      title: reviewTitle(x, tn),
      description: desc.length > 158 ? desc.slice(0, 155).replace(/\s+\S*$/, "") + "…" : desc,
      type: "article",
      body,
      ogImage: `/assets/og/entreprise-${slug(x.company)}.png`,
      ogImageAlt: `Avis de stage chez ${x.company} sur Stagavis`,
      ...(x.created_at ? { published: x.created_at.slice(0, 10) } : {}),
      scripts: ["/assets/js/company.mjs"],
      jsonld: [crumbsLd(cr), {
        "@context": "https://schema.org", "@type": "Review",
        itemReviewed: { "@type": "Organization", name: x.company, ...(s.site && !/linkedin/.test(s.site) ? { sameAs: s.site } : {}) },
        author: { "@type": "Person", name: name || "Anonyme" },
        ...(x.created_at ? { datePublished: x.created_at.slice(0, 10) } : {}),
        reviewBody: [x.missions, d.typical_day, d.team, x.recruitment, d.pros, d.cons, x.advice].filter(clean).join(" ") || desc,
        publisher: ORG_REF,
      }],
    }),
  };
}

/* ============================================================
   ESPACE DE VALIDATION (réservé à l'équipe, non indexé)
   ============================================================ */
export function adminPage() {
  const body = `
<section class="pagehead pagehead--tight"><div class="wrap">
  <h1 class="h1">Espace de validation</h1>
  <p class="lead">Réservé à l'équipe Stagavis : vérifier les avis et les photos avant publication, traiter les signalements.</p>
</div></section>
<section class="section section--flush"><div class="wrap adm" data-admin>
  <form class="card adm-login" data-login hidden>
    <h2 class="h3">Connexion</h2>
    <p>Pas de mot de passe : un code à 6 chiffres est envoyé à l'adresse de l'équipe.</p>
    <label class="field"><span>Email</span><input name="email" type="email" autocomplete="username" required></label>
    <label class="field" data-code-row hidden><span>Code reçu par e-mail</span><input name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6"></label>
    <label class="acc-check acc-check--inline adm-remember"><input type="checkbox" name="remember" checked><span>Rester connecté</span></label>
    <p class="err" data-login-err role="alert"></p>
    <button class="btn btn--ink btn--block" type="submit" data-login-btn>Recevoir le code</button>
  </form>
  <div class="card adm-setup" data-setup hidden>
    <h2 class="h3">L'espace n'est pas encore activé</h2>
    <p>Lance une fois les fichiers de <code>supabase/</code> dans Supabase (SQL Editor), puis ajoute vos adresses dans la table <code>admins</code>.</p>
    <button class="btn btn--ghost" type="button" data-logout>Se déconnecter</button>
  </div>
  <div data-app hidden>
    <div class="adm-bar">
      <p class="adm-me" data-me></p>
      <button class="btn btn--ghost btn--s" type="button" data-reload>Actualiser</button>
      <button class="btn btn--signal btn--s" type="button" data-deploy hidden>Mettre le site à jour</button>
      <button class="linkbtn" type="button" data-logout>Se déconnecter</button>
    </div>
    <div class="adm-tabs" role="tablist" data-tabs></div>
    <div class="adm-list" data-list aria-live="polite"></div>
  </div>
</div></section>`;
  return {
    path: "/admin",
    html: page({ path: "/admin", title: "Espace de validation | Stagavis", description: "Espace réservé à l'équipe Stagavis.", body, noindex: true, close: false, scripts: ["/assets/js/admin.mjs"], bodyClass: "is-admin" }),
  };
}

/* ============================================================
   COMPTE ALERTES (/alertes)
   ============================================================ */
export function alertsPage(D) {
  const cr = [["/", "Accueil"], ["/alertes", "Mon compte alertes"]];
  const withX = D.countries.slice().sort((a, b) => b.items.length - a.items.length);
  const taken = new Set(withX.map((c) => norm(c.name)).concat(["norvege"]));
  const others = COUNTRY_NAMES.filter((n) => !taken.has(norm(n))).sort((a, b) => a.localeCompare(b, "fr"));
  const tile = (c) => `<label class="ctile"><input type="checkbox" name="pays" value="${esc(c.name)}"><span class="ctile__img${c.meta.photo ? " grain" : " poster"}">${c.meta.photo ? `<img src="${photoUrl(c.meta.photo, 640)}" alt="" width="320" height="240" loading="lazy" decoding="async">` : ""}</span><span class="ctile__txt"><span class="mono">${esc(c.meta.iso)}</span><b>${esc(c.name)}</b><small>${plural(c.items.length, "témoignage", "témoignages")}</small></span><span class="ctile__check" aria-hidden="true"></span></label>`;
  const body = `
<section class="ahead"><div class="wrap ahead__grid">
  <div>
    ${crumbs(cr)}
    <p class="lbl ahead__k" data-mode-label>Mon compte alertes</p>
    <h1 class="h1" data-mode-title>Sois prévenu dès qu'un étudiant raconte un stage dans ton pays</h1>
    <p class="lead">Coche les pays qui t'intéressent : tu reçois par mail les nouveaux témoignages publiés dans ces pays, et les nouvelles offres de stage. Gratuit, sans mot de passe.</p>
  </div>
  <ul class="ahead__pts">
    <li><b>Seulement tes pays</b><span>Un témoignage n'est envoyé qu'aux étudiants qui ont coché son pays.</span></li>
    <li><b>Les nouvelles offres</b><span>Les annonces repérées chaque semaine, avec l'avis de ceux qui y sont passés.</span></li>
    <li><b>Un clic pour partir</b><span>Chaque mail contient un lien pour modifier tes pays ou supprimer ton compte.</span></li>
  </ul>
</div></section>

<section class="section section--tight"><div class="wrap">
  <div class="anote card" data-note hidden role="status" tabindex="-1"></div>
  <form class="aform" data-alerts novalidate>
    <fieldset class="aform__step">
      <legend><span class="mono">01</span> Ton adresse</legend>
      <div class="aform__ids">
        <label class="field"><span>Prénom <small>(facultatif)</small></span><input name="first_name" autocomplete="given-name" maxlength="40" placeholder="Léa"></label>
        <label class="field"><span>Email</span><input name="email" type="email" autocomplete="email" maxlength="254" required placeholder="toi@exemple.fr" data-email></label>
      </div>
      <label class="aform__hp" aria-hidden="true">Ne pas remplir <input name="hp_check" tabindex="-1" autocomplete="off"></label>
    </fieldset>

    <fieldset class="aform__step">
      <legend><span class="mono">02</span> Tes pays <small data-pcount>Aucun pays choisi</small></legend>
      <p class="aform__hint">Les témoignages ne t'arrivent que pour les pays cochés. Les offres aussi, sauf si tu choisis « Tous les pays ».</p>
      <div class="ctiles">
        <label class="ctile ctile--all"><input type="checkbox" name="pays" value="*" data-all><span class="ctile__img poster dust"></span><span class="ctile__txt"><span class="mono">ALL</span><b>Tous les pays</b><small>Tout ce qui est publié</small></span><span class="ctile__check" aria-hidden="true"></span></label>
        ${withX.map(tile).join("")}
      </div>
      <details class="aform__more"><summary>D'autres pays (${others.length})</summary>
        <div class="cchips">${others.map((n) => `<label class="cchip"><input type="checkbox" name="pays" value="${esc(n)}"><span>${esc(n)}</span></label>`).join("")}</div>
      </details>
    </fieldset>

    <fieldset class="aform__step">
      <legend><span class="mono">03</span> Ce que tu veux recevoir</legend>
      <div class="atypes">
        <label class="atype"><input type="checkbox" name="want_reviews" checked><span><b>Nouveaux témoignages</b><small>Dans les pays cochés, dès leur publication.</small></span></label>
        <label class="atype"><input type="checkbox" name="want_offers" checked><span><b>Nouvelles offres de stage</b><small>Les annonces repérées chaque semaine.</small></span></label>
      </div>
    </fieldset>

    <div class="aform__end">
      <label class="aform__consent" data-consent-row><input type="checkbox" name="consent" required><span>J'accepte de recevoir ces mails de Stagavis. Mon email sert uniquement à ça, n'est jamais partagé, et je peux supprimer mon compte en un clic (<a href="/confidentialite#alertes">confidentialité</a>).</span></label>
      <p class="aform__err" data-err role="alert" hidden></p>
      <div class="aform__btns">
        <button class="btn btn--signal" type="submit" data-submit>Créer mon compte</button>
        <button class="btn btn--ghost" type="button" data-delete hidden>Supprimer mon compte</button>
      </div>
    </div>
  </form>
</div></section>`;
  return {
    path: "/alertes",
    html: page({
      path: "/alertes",
      title: "Alertes stage par pays : nouveaux témoignages et offres | Stagavis",
      description: "Crée ton compte gratuit en 30 secondes : coche tes pays et reçois par mail les nouveaux témoignages de stage publiés dans ces pays et les nouvelles offres.",
      body,
      jsonld: [crumbsLd(cr)],
      scripts: ["/assets/js/alerts.mjs"],
      close: false,
      bodyClass: "is-alerts",
    }),
  };
}
