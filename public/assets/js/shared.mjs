// Stagavis : fonctions partagées entre le générateur (Node) et le navigateur.
// Aucune dépendance, aucun accès au DOM ici.

export const SUPA = {
  url: "https://jbduwifupglfzinphinz.supabase.co",
  key: "sb_publishable_lQ35G5-ZvdRbdmLyYOYVww_VcjaPoDt",
};
export const FIELDS = "id,created_at,company,city,country,lat,lon,type,role,duration,pay,channel,advice,missions,recruitment,offer,author_display,contact,school";
export const OFIELDS = "id,title,company,city,country,zone,domain,posted_at,pay,source,url,checked_at";

/* ---------- texte ---------- */
// Mise au propre des textes libres d'un témoignage, à l'affichage seulement (la base n'est pas modifiée) :
// majuscule au début, « Etre » → « Être », points doublés et espaces en trop. Aucun mot n'est changé.
const FREE = ["role", "advice", "missions", "recruitment", "pros", "cons"];
const tidy1 = (v) => {
  if (typeof v !== "string") return v;
  let t = v.replace(/[ \t]{2,}/g, " ").replace(/([^.])\.\.(?!\.)/g, "$1.").trim();
  t = t.replace(/^Etre\b/, "Être").replace(/^etre\b/, "Être");
  return t ? t[0].toLocaleUpperCase("fr") + t.slice(1) : t;
};
// Réponses réservées à l'équipe, jeton de rattachement et photos pas encore relues : jamais dans les fichiers du site.
export const PRIVATE_DETAILS = ["claim", "recommend", "score", "scores", "pending_photos", "avatar_pending", "photos_waiting", "upload_id"];
export function withoutPrivate(x) {
  const { rating, ...rest } = x;
  if (!rest.details || typeof rest.details !== "object") return rest;
  const details = { ...rest.details };
  for (const key of PRIVATE_DETAILS) delete details[key];
  return { ...rest, details };
}

export const tidy = (x) => {
  if (!x || typeof x !== "object") return x;
  const y = { ...x };
  for (const k of FREE) if (k in y) y[k] = tidy1(y[k]);
  // « Via l'école » → « L'école » : le site écrit déjà « trouvée via … ».
  if (typeof y.channel === "string") y.channel = tidy1(y.channel.replace(/^\s*via\s+/i, ""));
  return y;
};

export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const norm = (s) => String(s ?? "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
// Mesure d'audience (Umami, sans cookie) : ne fait rien tant que le script n'est pas chargé, ni pendant le build.
export const track = (name, data) => { try { if (typeof window !== "undefined" && window.umami) window.umami.track(name, data); } catch {} };
export const slug = (s) => norm(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const hash = (s) => [...String(s ?? "")].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
export const plural = (n, one, many) => `${n} ${n > 1 ? many : one}`;
export const host = (u) => String(u || "").replace(/^https?:\/\/(www\.)?/, "").replace(/\/.*$/, "");
export const clean = (s) => { const t = String(s ?? "").trim(); return t || null; };
// Adresse de site saisie par un étudiant : gardée seulement si c'est vraiment une adresse web
// (« Aviron Bayonnais » ou un email ne donnent pas de lien cassé).
export const webUrl = (s) => {
  const t = clean(s);
  if (!t || /[\s@]/.test(t)) return null;
  const u = /^https?:\/\//i.test(t) ? t : "https://" + t;
  try {
    return /^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/i.test(new URL(u).hostname) ? u : null;
  } catch {
    return null;
  }
};

// Lien construit à partir des données (offre, LinkedIn) : seulement http(s).
// Une adresse « javascript: » glissée dans la base ne doit jamais devenir un lien cliquable.
export const safeUrl = (u) => { const t = String(u ?? "").trim(); return /^https?:\/\/[^\s"'<>]+$/i.test(t) ? t : ""; };

const MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
export const frDate = (iso, withDay = true) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d)) return "";
  return `${withDay ? d.getUTCDate() + (d.getUTCDate() === 1 ? "er" : "") + " " : ""}${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
};

/* ---------- référentiels ---------- */
export const VERDICTS = {
  top: { label: "Incroyable", score: 4 },
  bien: { label: "Bien", score: 3 },
  moyen: { label: "Moyen", score: 2 },
  eviter: { label: "À éviter", score: 1 },
};
// Note sur 5 + mention (comme « 8,7 Superbe » sur Booking) : le chiffre se compare et se moyenne,
// le mot dit tout de suite ce qu'il veut dire. Les anciens avis (4 mentions) sont convertis : « Moyen » vaut 2/5 et s'affiche « Décevant ».
export const SCORE_LABELS = { 5: "Incroyable", 4: "Bien", 3: "Correct", 2: "Décevant", 1: "À éviter" };
const LEGACY = { top: 5, bien: 4, moyen: 2, eviter: 1 };
export const scoreOf = (x) => { const s = Math.round(+(x && x.details && x.details.score)); return s >= 1 && s <= 5 ? s : LEGACY[x && x.rating] || 3; };
export const legacyRating = (s) => (s >= 5 ? "top" : s === 4 ? "bien" : s >= 2 ? "moyen" : "eviter");
export const fmtScore = (n) => String(Math.round(n * 10) / 10).replace(".", ",");
export const labelFor = (avg) => SCORE_LABELS[Math.min(5, Math.max(1, Math.round(avg)))];
export const verdict = (x) => { const score = scoreOf(x); return { key: "s" + score, score, label: SCORE_LABELS[score] }; };
export const verdictKey = (x) => verdict(x).key;
// La note n'est plus affichée sur le site (décembre 2026) : une note basse sur une entreprise, moyennée et
// mise en avant, exposait Stagavis à des plaintes. On montre à la place des faits (gratification, durée,
// recrutement, embauche proposée) et les points forts choisis par l'étudiant. La colonne rating sert à
// l'équipe avant publication ; à la publication, la base la range dans experience_private (admins seulement).
export const HIGHLIGHTS = ["J'ai beaucoup appris", "Bon encadrement", "Bonne ambiance", "Vraies responsabilités", "Missions variées", "Horaires souples, télétravail", "Tremplin pour la suite"];
export const highlightsOf = (x) => { const h = x && x.details && x.details.highlights; return Array.isArray(h) ? h.filter((t) => HIGHLIGHTS.includes(t)).slice(0, 3) : []; };
export const stayed = (x) => x && x.offer === "Oui";
// Réponse « Tu le recommanderais ? » (vue par l'équipe seulement) → ancienne colonne rating.
export const ratingFromRecommend = (r) => (r === "Oui, sans hésiter" ? "top" : r === "Oui, avec des réserves" ? "bien" : r === "Non" ? "moyen" : "bien");
export function meter(score, max = 5) {
  return `<span class="meter" role="img" aria-label="${fmtScore(score)} sur ${max}">${Array.from({ length: max }, (_, i) => `<i class="${score >= i + 1 ? "on" : score > i ? "half" : ""}"></i>`).join("")}</span>`;
}

export const PAY = ["Non rémunéré", "Moins de 600 €", "600 à 1 000 €", "1 000 à 1 500 €", "Plus de 1 500 €"];
export const DURATIONS = ["Moins d'un mois", "1 à 2 mois", "3 à 4 mois", "5 à 6 mois", "1 an ou plus"];
export const TYPES = ["Stage", "Alternance", "VIE", "Job étudiant", "Autre"];
export const CHANNELS = ["Candidature spontanée", "LinkedIn", "JobTeaser", "Indeed", "Welcome to the Jungle", "Réseau, bouche-à-oreille", "Via l'école", "Autre"];
export const isPaid = (x) => !!x.pay && x.pay !== "Non rémunéré";

// Pays : code à trois lettres (ISO 3166), adresse France Diplomatie, zone pour les conseils pratiques.
// zone : fr (France), ue (Union européenne / EEE / Suisse), uk, us, ca, th, monde
const C = (name, iso, zone, photo = null, diplo = null) => ({ name, iso, zone, photo, diplo, slug: slug(name) });
export const COUNTRIES = Object.fromEntries([
  C("France", "FRA", "fr", "france"),
  C("Belgique", "BEL", "ue", "belgique", "belgique"),
  C("Luxembourg", "LUX", "ue", "luxembourg", "luxembourg"),
  C("Pays-Bas", "NLD", "ue", "pays-bas", "pays-bas"),
  C("Irlande", "IRL", "ue", "irlande", "irlande"),
  C("Malte", "MLT", "ue", "malte", "malte"),
  C("Norvège / Groenland", "NOR", "ue", "norvege-groenland", "norvege"),
  C("Canada", "CAN", "ca", "canada", "canada"),
  C("États-Unis", "USA", "us", "etats-unis", "etats-unis"),
  C("Thaïlande", "THA", "th", "thailande", "thailande"),
  C("Espagne", "ESP", "ue", "espagne", "espagne"),
  C("Portugal", "PRT", "ue", "portugal", "portugal"),
  C("Allemagne", "DEU", "ue", null, "allemagne"),
  C("Italie", "ITA", "ue", null, "italie"),
  C("Grèce", "GRC", "ue", null, "grece"),
  C("Autriche", "AUT", "ue", null, "autriche"),
  C("Pologne", "POL", "ue", null, "pologne"),
  C("Suède", "SWE", "ue", null, "suede"),
  C("Norvège", "NOR", "ue", null, "norvege"),
  C("Danemark", "DNK", "ue", null, "danemark"),
  C("Finlande", "FIN", "ue", null, "finlande"),
  C("Suisse", "CHE", "ue", null, "suisse"),
  C("Royaume-Uni", "GBR", "uk", "royaume-uni", "royaume-uni"),
  C("Mexique", "MEX", "monde", null, "mexique"),
  C("Costa Rica", "CRI", "monde", null, "costa-rica"),
  C("Brésil", "BRA", "monde", null, "bresil"),
  C("Argentine", "ARG", "monde", null, "argentine"),
  C("Chili", "CHL", "monde", null, "chili"),
  C("Maroc", "MAR", "monde", null, "maroc"),
  C("Tunisie", "TUN", "monde", null, "tunisie"),
  C("Sénégal", "SEN", "monde", null, "senegal"),
  C("Émirats arabes unis", "ARE", "monde", "emirats-arabes-unis", "emirats-arabes-unis"),
  C("Inde", "IND", "monde", null, "inde"),
  C("Chine", "CHN", "monde", null, "chine"),
  C("Japon", "JPN", "monde", null, "japon"),
  C("Corée du Sud", "KOR", "monde", null, "coree-du-sud"),
  C("Vietnam", "VNM", "monde", null, "vietnam"),
  C("Indonésie", "IDN", "monde", "indonesie", "indonesie"),
  C("Singapour", "SGP", "monde", null, "singapour"),
  C("Hong Kong", "HKG", "monde", null, "hong-kong"),
  C("Australie", "AUS", "monde", "australie", "australie"),
  C("Nouvelle-Zélande", "NZL", "monde", null, "nouvelle-zelande"),
  C("Nouvelle-Calédonie", "NCL", "monde", "nouvelle-caledonie"), // collectivité française : pas de fiche France Diplomatie
].map((c) => [norm(c.name), c]));
export const COUNTRY_NAMES = Object.values(COUNTRIES).map((c) => c.name).filter((n) => n !== "Norvège / Groenland");
export function countryMeta(name) {
  const m = COUNTRIES[norm(name)];
  if (m) return m;
  const n = String(name || "Autre").trim();
  return { name: n, iso: norm(n).replace(/[^a-z]/g, "").slice(0, 3).toUpperCase() || "---", zone: "monde", photo: null, diplo: null, slug: slug(n) };
}
export const abroad = (x) => norm(x.country) !== "france";

// Sites officiels (vérifiés en décembre 2026) et logos disponibles dans /assets/img/logos
export const SITES = {
  "alliance real estate": { site: "https://alliance.mt" },
  "buildyoursales": { site: "https://buildyoursales.tech" },
  "carrefour": { site: "https://www.carrefour.fr", careers: "https://recrute.carrefour.fr" },
  "cfl multimodal": { site: "https://www.cfl-mm.lu" },
  "cool classic club": { site: "https://coolclassicclub.com" },
  "credit agricole": { site: "https://www.credit-agricole.fr", careers: "https://groupecreditagricole.jobs" },
  "egarri trade": { site: "https://www.egarri-trade.com" },
  "hotel minella": { site: "https://www.hotelminella.ie" },
  "inrae": { site: "https://www.inrae.fr", careers: "https://jobs.inrae.fr" },
  "la canopee": { site: "https://lacanopee-serrescastet.com" },
  "la financiere basque": { site: "https://www.linkedin.com/company/la-financi%C3%A8re-basque-by-cozanet-cie" },
  "la fromagerie": { site: "https://lafromageriesf.com" },
  "latitude blanche": { site: "https://www.latitudeblanche.com" },
  "luxinnovation": { site: "https://www.luxinnovation.lu" },
  "mie caline": { site: "https://www.lamiecaline.com" },
  "posa sdm": { site: "https://www.posasdm.com" },
  "renault trucks": { site: "https://www.renault-trucks.fr" },
  "voltaire group": { site: "https://www.voltairegroup.com" },
  "annie famose": { site: "https://www.afgroupe.com" },
  "c carre expertise comptable": { site: "https://ccarre.fr" },
  "laiterie bastidarra": { site: "https://bastidarra.fr" },
  "sncf": { site: "https://www.sncf.com", careers: "https://www.sncf.com/fr/groupe/emploi" },
  "sport 2000": { site: "https://www.sport2000.fr" },
  "stream defence": { site: "https://streamdefence.co.uk" },
  "wavebreak media": { site: "https://wavebreakmedia.com" },
  "aviron bayonnais": { site: "https://www.abrugby.fr" },
  "nhow amsterdam rai": { site: "https://www.nh-hotels.com/hotel/nhow-amsterdam-rai" },
  "exco": { site: "https://exco.fr/cabinets/exco-bayonne/" },
  "olano": { site: "https://www.groupe-olano.com" },
  "elementum": { site: "https://elementum.store" },
};
// Rempli par le générateur (logos trouvés) ; côté navigateur, lu depuis la page.
// Logos ajoutés en décembre 2026 : icône ou logo publié sur le site officiel de chaque entreprise.
export const LOGOS = new Set(["alliance-real-estate", "buildyoursales", "carrefour", "cool-classic-club", "credit-agricole", "egarri-trade", "inrae", "la-canopee", "la-fromagerie", "latitude-blanche", "mie-caline", "posa-sdm", "renault-trucks", "voltaire-group", "annie-famose", "aviron-bayonnais", "bingin-diaries", "c-carre-expertise-comptable", "cfl-multimodal", "contomed", "cultural-infusion", "exco", "irenava", "laiterie-bastidarra", "nhow-amsterdam-rai", "olano", "sncf", "sport-2000", "wavebreak-media"]);

/* ---------- domaines (même nomenclature que les offres) ---------- */
export const DOMAINS = [
  ["Hôtellerie & restauration", /hotel|restaura|serveu|reception|barman|cuisin|polyvalent|preparateur de repas/],
  ["Événementiel & tourisme", /evenement|tourism|voyage|animat|croisiere|matelot|event/],
  ["Marketing & communication", /marketing|communication|reseaux sociaux|community|digital|contenu|content|instagram|graphi|brand|seo/],
  ["Finance & gestion", /financ|compta|audit|controle de gestion|banque|patrimoine|tresor|assurance/],
  ["Ressources humaines", /\brh\b|ressources humaines|recrut|talent|paie/],
  ["Supply chain & achats", /supply|logisti|achat|acheteu|approvision|transport|stock|negoce/],
  ["Data & gestion de projet", /\bdata\b|donnees|chef de projet|gestion de projet|analys/],
  ["Qualité & RSE", /qualite|\brse\b|environnement|developpement durable/],
  ["Commerce & vente", /commerc|vente|vendeu|business|sales|client|conseill|caiss|magasin|boutique|retail|immobili/],
];
export const domainOf = (x) => {
  for (const t of [x.role, [x.role, x.missions, x.company].join(" ")]) {
    const n = norm(t);
    for (const [d, r] of DOMAINS) if (r.test(n)) return d;
  }
  return "";
};

// Conseils de méthode par domaine, rédigés avec l'IA Claude (affichés comme tels).
export const METHOD_TIPS = {
  "Marketing & communication": "Joins 2 ou 3 réalisations concrètes (posts, visuels, une campagne faite en cours) dans un mini-portfolio en lien. Cite un de leurs posts récents dans ta lettre : ça prouve que tu suis la marque.",
  "Commerce & vente": "Mets en avant chaque expérience au contact des clients, même un job d'été, avec un chiffre (objectif atteint, ventes, panier moyen). En entretien, on peut te demander de vendre quelque chose : prépare-toi.",
  "Finance & gestion": "Zéro faute dans le CV : en finance, la rigueur se voit dès la candidature. Cite précisément ce que tu sais faire sur Excel et révise les bases (bilan, compte de résultat), elles tombent souvent en entretien.",
  "Ressources humaines": "Montre ton sens de l'organisation et de la discrétion. Renseigne-toi sur la taille de l'entreprise et ses besoins de recrutement pour poser une question précise en entretien.",
  "Hôtellerie & restauration": "La réactivité fait la différence : après ta candidature, appelle ou passe directement sur place. Indique dès le premier message tes langues et tes disponibilités (week-ends, saison).",
  "Événementiel & tourisme": "Cite un événement que tu as organisé ou aidé à monter (asso, BDE, tournoi) avec un chiffre : participants, budget. Les postes de saison partent tôt : postule dès maintenant.",
  "Supply chain & achats": "Montre ton goût pour l'organisation et les chiffres : Excel, suivi de stocks, relation fournisseurs. Si l'offre touche l'international, mets ton niveau de langues en avant.",
  "Data & gestion de projet": "Cite des outils précis (Excel, Power BI, Notion, Python…) et un projet que tu as mené du début à la fin, avec son résultat.",
  "Qualité & RSE": "Renseigne-toi sur leurs engagements (labels, rapport RSE) et cite-les dans ta lettre. Une initiative personnelle sur le sujet (asso, projet d'école) fait la différence.",
  _: "Personnalise chaque candidature avec 3 lignes sur pourquoi cette entreprise. Sans réponse après une semaine, relance poliment par mail ou par téléphone.",
};
export const ABROAD_TIP = "Pour un stage à l'étranger, vérifie tôt la convention de stage avec ton école et candidate dans la langue de l'offre.";

/* ---------- stages d'observation (3e et 2de) ---------- */
// Avis d'un stage de collège ou de lycée : `details.pupil` vaut « 3e » ou « 2de ». Ils ont leur rubrique
// (/stage-3e-seconde) et n'entrent jamais dans les listes ni dans les chiffres des étudiants : une semaine
// non payée fausserait les durées et les gratifications.
export const PUPILS = ["3e", "2de"];
export const pupilOf = (x) => { const p = x && x.details && x.details.pupil; return PUPILS.includes(p) ? p : null; };

/* ---------- composants ---------- */
const MONO = ["#16181C", "#2449B3", "#0E7A53", "#9C6410", "#C23D0B", "#3F4A56"];
export const companySlug = (name) => slug(name);
export const reviewPath = (x) => `/avis/${slug(x.company)}-${slug(x.role || x.type || "stage").slice(0, 48).replace(/-$/, "")}-${String(x.id).toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 6)}`;
export function logo(name, size = "m", logos = LOGOS) {
  const s = slug(name);
  const px = size === "l" ? 72 : size === "s" ? 32 : 44;
  if (logos.has(s)) return `<span class="logo logo--${size}"><img src="/assets/img/logos/${s}.png" alt="" width="${px}" height="${px}" loading="lazy" decoding="async"></span>`;
  const letter = esc((String(name || "?").replace(/^(la|le|les|l')\s+/i, "").trim()[0] || "?").toUpperCase());
  return `<span class="logo logo--${size} logo--mono" style="--mc:${MONO[hash(name) % MONO.length]}" aria-hidden="true">${letter}</span>`;
}

// Tampon décoratif (« Merci », « Vol annulé », nombre de témoignages) : il ne porte plus de note.
export function stamp(score, seed = "", size = "", text = null) {
  const sc = typeof score === "number" ? Math.min(5, Math.max(1, Math.round(score))) : LEGACY[score] || 3;
  const rot = (hash(seed) % 15) - 8;
  return `<span class="stamp stamp--s${sc}${size ? " stamp--" + size : ""}" style="--rot:${rot}deg"><span class="stamp__in">${text || ""}</span></span>`;
}

const field = (label, value) => (value ? `<div class="tf"><dt>${label}</dt><dd>${esc(value)}</dd></div>` : "");
const place = (x) => clean(x.city) || clean(x.country) || "";
const author = (x) => clean(x.author_display) || "Anonyme";
// Nom d'école avec une majuscule initiale (« vatel Bordeaux » → « Vatel Bordeaux »).
const schoolOf = (x) => {
  const s = clean(x.school);
  return s && norm(s) !== "autre ecole" ? s[0].toUpperCase() + s.slice(1) : null;
};
export { schoolOf, author, place };

function dots(n) {
  const v = Math.max(0, Math.min(5, Math.round(+n || 0)));
  return `<span class="dots" role="img" aria-label="${v} sur 5">${[1, 2, 3, 4, 5].map((i) => `<i${i <= v ? ' class="on"' : ""}></i>`).join("")}</span>`;
}

/* ---------- l'essentiel en un coup d'œil (format court, icônes) ---------- */
const PAY_SHORT = { "Non rémunéré": "Non payé", "Moins de 600 €": "< 600 €", "600 à 1 000 €": "600–1 000 €", "1 000 à 1 500 €": "1 000–1 500 €", "Plus de 1 500 €": "> 1 500 €" };
const DUR_SHORT = { "Moins d'un mois": "< 1 mois", "1 à 2 mois": "1–2 mois", "3 à 4 mois": "3–4 mois", "5 à 6 mois": "5–6 mois", "1 an ou plus": "1 an +" };
export const shortPay = (p) => PAY_SHORT[p] || p || "";
export const shortDur = (d) => DUR_SHORT[d] || d || "";
export const ICON = {
  pay: '<svg class="ic" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="2.5" y="6" width="19" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/></svg>',
  time: '<svg class="ic" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
  pin: '<svg class="ic" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 21s6.5-5.8 6.5-11A6.5 6.5 0 0 0 5.5 10c0 5.2 6.5 11 6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>',
};
const CHECK = '<svg class="ic" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg>';
// Points forts cochés par l'étudiant (format court ou complet)
export function highlightChips(x, max = 3) {
  const h = highlightsOf(x).slice(0, max);
  return h.length ? `<ul class="hl" aria-label="Ses points forts">${h.map((t) => `<li>${CHECK}${esc(t)}</li>`).join("")}</ul>` : "";
}
export function keyFacts(x, { place: withPlace = false } = {}) {
  const note = stayed(x) ? `<li class="kf__i kf__i--ok">${CHECK}<span>On lui a proposé de rester</span></li>` : "";
  const pay = x.pay ? `<li class="kf__i">${ICON.pay}<span><span class="sr">Gratification : </span>${esc(shortPay(x.pay))}${x.pay !== "Non rémunéré" ? "<small>/mois</small>" : ""}</span></li>` : "";
  const dur = x.duration ? `<li class="kf__i">${ICON.time}<span><span class="sr">Durée : </span>${esc(shortDur(x.duration))}</span></li>` : "";
  const loc = withPlace ? `<li class="kf__i">${ICON.pin}<span>${esc(place(x))}</span></li>` : "";
  return `<ul class="kf">${pay}${dur}${loc}${note}</ul>`;
}

// Cœur d'un témoignage. Sur les cartes, il vit dans la souche (sous la ville) ; sur la page d'un avis, il porte
// le mot « Utile ». Le nombre n'apparaît qu'à partir d'un cœur (likes.mjs).
export const reviewLikeButton = (id, { label = false } = {}) => `<button class="review-like${label ? " review-like--label" : ""}" type="button" data-review-like="${esc(id)}" aria-label="Cet avis m'a été utile" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78Z"/></svg>${label ? '<span class="review-like__t">Utile</span>' : ""}<span class="review-like__n" data-like-count></span></button>`;

/**
 * Carte d'un témoignage, façon carte d'embarquement.
 * En haut : qui et quoi. Puis l'essentiel (verdict, gratification, durée), toujours au même endroit.
 * opts.full : version complète (fiche entreprise) ; opts.h : niveau de titre ; opts.link : lien vers la fiche.
 */
export function ticket(x, opts = {}) {
  const { full = false, h = 3, link = true, logos = LOGOS } = opts;
  const meta = countryMeta(x.country);
  const href = reviewPath(x);
  const sch = schoolOf(x);
  const d = x.details || {};
  const quote = clean(x.advice);
  const title = link ? `<a class="ticket__link" href="${href}">${esc(x.company)}</a>` : esc(x.company);

  let body = "";
  if (full) {
    const blocks = [];
    if (clean(x.missions)) blocks.push(["Les missions", x.missions]);
    if (clean(d.team)) blocks.push(["L'équipe et l'encadrement", d.team]);
    if (clean(x.recruitment)) blocks.push(["Le recrutement", x.recruitment]);
    if (clean(d.pros)) blocks.push(["Ce qui était bien", d.pros]);
    if (clean(d.cons)) blocks.push(["Ce qui l'était moins", d.cons]);
    const scores = highlightChips(x);
    const extra = [
      ["Type", x.type],
      ["Lieu", clean(x.city) ? `${x.city}, ${meta.name}` : meta.name],
      ["Trouvé via", x.channel],
      d.year ? ["Année", String(d.year)] : null,
      d.hours ? ["Heures / semaine", d.hours] : null,
      d.language ? ["Langue de travail", d.language] : null,
      d.response_time ? ["Délai de réponse", d.response_time] : null,
      Array.isArray(d.perks) && d.perks.length ? ["Avantages", d.perks.join(", ")] : null,
      x.offer === "Oui" ? ["Après le stage", "Embauche ou prolongation proposée"] : null,
    ].filter((e) => e && e[1]);
    const life = [
      d.housing ? ["Logement", d.housing] : null,
      d.rent ? ["Loyer", d.rent] : null,
      d.budget ? ["Budget total / mois", d.budget] : null,
      d.visa ? ["Visa et démarches", d.visa] : null,
      d.settle_tip ? ["Pour s'installer", d.settle_tip] : null,
    ].filter(Boolean);
    body = `${quote ? `<blockquote class="ticket__quote"><p>${esc(quote)}</p></blockquote>` : ""}
      <dl class="ticket__fields">${extra.map(([l, v]) => field(l, v)).join("")}</dl>${scores}
      ${blocks.map(([l, v]) => `<div class="ticket__block"><h${h + 1} class="lbl">${l}</h${h + 1}><p>${esc(v)}</p></div>`).join("")}
      ${life.length ? `<div class="ticket__life"><h${h + 1} class="lbl">Vivre sur place</h${h + 1}><dl>${life.map(([l, v]) => `<div><dt>${l}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl></div>` : ""}
      ${!blocks.length && !quote && !life.length ? `<p class="ticket__empty">Pas encore de récit détaillé pour ce témoignage.</p>` : ""}`;
  } else {
    body = (quote
      ? `<blockquote class="ticket__quote"><p>${esc(quote)}</p></blockquote>`
      : clean(x.missions) ? `<p class="ticket__missions">${esc(x.missions)}</p>` : "") + highlightChips(x, 2);
  }

  const by = `<p class="ticket__by">${esc(author(x))}${sch ? ` · ${esc(sch)}` : ""}${full ? "" : `<span class="sr"> · ${esc(place(x))}${clean(x.city) ? ", " + esc(meta.name) : ""}</span>`}${x.created_at && full ? ` · publié en ${frDate(x.created_at, false)}` : ""}</p>`;
  const like = reviewLikeButton(x.id);
  const contact = full && safeUrl(d.linkedin) && d.linkedin_ok && clean(x.author_display) ? `<a class="btn btn--quiet btn--s" href="${esc(safeUrl(d.linkedin))}" target="_blank" rel="noopener nofollow ugc">Écrire à ${esc(author(x))} sur LinkedIn ↗</a>` : "";
  const foot = full ? `<div class="ticket__foot">${by}${contact}<a class="tlink" href="${reviewPath(x)}">Lire l'avis en détail</a></div>` : `<div class="ticket__byline">${by}</div>`;

  return `<article class="ticket${full ? " ticket--full" : ""}" id="${full ? "t-" + esc(x.id) : ""}" data-id="${esc(x.id)}">
  <div class="ticket__main">
    <div class="ticket__head">${logo(x.company, "m", logos)}<div><h${h} class="ticket__h"><span class="ticket__co">${title}</span>${clean(x.role) ? `<span class="sr"> : </span><span class="ticket__role">${esc(x.role)}</span>` : ""}</h${h}></div></div>
    ${keyFacts(x)}${body}${foot}
  </div>
  <div class="ticket__stub"><span class="ticket__iso" aria-hidden="true">${esc(meta.iso)}</span><span class="ticket__city" aria-hidden="true">${esc(place(x))}</span>${like}<span class="ticket__type" aria-hidden="true">${esc(x.type || "")}</span></div>
</article>`.replace(/ id=""/, "");
}

// Quantité d'informations utiles d'un témoignage (pour le tri « Les plus détaillés »)
export const richness = (x) => [x.missions, x.recruitment, x.advice, x.pay, x.channel].filter((v) => clean(v)).length + highlightsOf(x).length + (x.details && x.details.tasks && x.details.tasks.length ? 1 : 0);

// Billet d'un stage d'observation : court, anonyme, lisible en entier sur place (pas de page à part, pas de cœur).
// La souche prend la couleur du niveau, et le niveau y est toujours écrit.
export function pupilTicket(x, { h = 3, logos = LOGOS, href = "" } = {}) {
  const lv = pupilOf(x);
  const d = x.details || {};
  const did = Array.isArray(d.did) ? d.did.filter((t) => typeof t === "string").slice(0, 6) : [];
  const rows = [["Sa semaine", x.missions], ["Ce qui lui a plu", d.pros], ["Ce qui lui a moins plu", d.cons], ["Comment la place a été trouvée", x.recruitment]].filter((r) => clean(r[1]));
  const co = esc(x.company);
  const abroadTxt = norm(x.country) === "france" ? "" : `, ${esc(countryMeta(x.country).name)}`;
  return `<article class="ticket ticket--pupil ticket--${lv === "3e" ? "3e" : "2de"}" id="t-${esc(x.id)}" data-level="${lv}">
  <div class="ticket__main">
    <div class="ticket__head">${logo(x.company, "m", logos)}<div><h${h} class="ticket__h"><span class="ticket__co">${href ? `<a href="${href}">${co}</a>` : co}</span>${clean(x.role) ? `<span class="sr"> : </span><span class="ticket__role">Métier découvert : ${esc(x.role)}</span>` : ""}</h${h}></div></div>
    ${clean(x.advice) ? `<blockquote class="ticket__quote"><p>${esc(x.advice)}</p></blockquote>` : ""}
    ${did.length ? `<ul class="chips ticket__did" aria-label="Au programme">${did.map((t) => `<li class="chip">${esc(t)}</li>`).join("")}</ul>` : ""}
    ${rows.map(([l, v]) => `<div class="ticket__block"><h${h + 1} class="lbl">${l}</h${h + 1}><p>${esc(v)}</p></div>`).join("")}
    <div class="ticket__foot"><p class="ticket__by">Anonyme${d.year ? ` · stage fait en ${esc(d.year)}` : ""}${clean(x.duration) ? ` · ${esc(x.duration)}` : ""}${x.channel ? ` · trouvé via ${esc(String(x.channel).toLowerCase())}` : ""}</p><button class="linkbtn" type="button" data-report="${esc(x.id)}">Signaler</button></div>
  </div>
  <div class="ticket__stub"><span class="ticket__iso">${lv}</span><span class="ticket__city">${esc(place(x))}${abroadTxt}</span><span class="ticket__type">Stage d'observation</span></div>
</article>`;
}

/* ---------- fil de témoignages de l'accueil (filtres et tri dans le navigateur) ---------- */
// Chaque carte porte ses critères : date (t), détail du récit (s), France ou étranger (z), type (ty),
// payé ou non (p), rang de gratification (pi), domaine (d). hide : carte masquée au départ.
export function feedTicket(x, hide = false) {
  const t = Date.parse(x.created_at) || 0;
  const attrs = `data-t="${t}" data-s="${richness(x)}" data-z="${abroad(x) ? "etr" : "fr"}" data-ty="${slug(x.type || "")}" data-p="${isPaid(x) ? 1 : 0}" data-pi="${PAY.indexOf(x.pay)}" data-d="${slug(x.dom || domainOf(x) || "")}"`;
  return ticket(x).replace('<article class="ticket"', `<article ${attrs}${hide ? " hidden" : ""} class="ticket"`);
}

/* ---------- offres ---------- */
export const ZONES = ["Pays basque & Landes", "Béarn & Bigorre", "Bordeaux & Nouvelle-Aquitaine", "Étranger"];
export const offerPlace = (o) => [o.city, o.country && o.country !== "France" ? o.country : ""].filter(Boolean).join(", ");
export function postedLabel(d, now = Date.now()) {
  if (!d) return "";
  const n = Math.max(0, Math.floor((now - new Date(d + "T12:00:00Z")) / 864e5));
  return n === 0 ? "Publiée aujourd'hui" : n === 1 ? "Publiée hier" : n < 7 ? `Publiée il y a ${n} jours` : n < 60 ? `Publiée il y a ${Math.round(n / 7)} sem.` : `Publiée il y a ${Math.round(n / 30)} mois`;
}

export function offerTips(o, exps) {
  const P = [];
  const ex = exps.filter((x) => norm(x.company) === norm(o.company));
  if (ex.length) {
    const a = ex.find((x) => clean(x.advice));
    const ch = ex.map((x) => x.channel).find(Boolean);
    const facts = [ch ? `place trouvée via ${esc(ch.toLowerCase())}` : "", ex.some(stayed) ? "on a proposé de rester à au moins l'un d'eux" : ""].filter(Boolean);
    P.push(`<div class="tip"><p class="tip__h">${plural(ex.length, "étudiant y est passé", "étudiants y sont passés")}</p><p>${facts.length ? facts.join(" · ").replace(/^./, (m) => m.toUpperCase()) + "." : ""}${a ? ` Son conseil : « ${esc(a.advice)} »` : ""}</p><a class="tlink" href="/entreprises/${slug(o.company)}">Lire ${ex.length > 1 ? "leurs témoignages" : "son témoignage"}</a></div>`);
  } else {
    const sim = o.domain ? exps.filter((x) => (x.dom || domainOf(x)) === o.domain) : [];
    const pool = (sim.length ? sim : exps).filter((x) => clean(x.advice) && x.advice.length > 20);
    const a = pool.length ? pool[hash(o.id || o.title) % pool.length] : null;
    if (a) {
      const who = `${clean(a.author_display) ? esc(a.author_display) : "Un étudiant"} (${esc(a.role)}, ${esc(a.company)})`;
      const sp = sim.filter((x) => x.channel === "Candidature spontanée").length;
      P.push(`<div class="tip"><p class="tip__h">${sim.length ? `Ce que disent les étudiants en ${esc(o.domain.toLowerCase())}` : "Le conseil d'un étudiant"}</p><p>${sim.length ? `${plural(sim.length, "témoignage", "témoignages")} dans ce domaine${sp ? `, dont ${sp} décroché${sp > 1 ? "s" : ""} en candidature spontanée` : ""}. ` : ""}${who} : « ${esc(a.advice)} »</p></div>`);
    }
  }
  P.push(`<div class="tip tip--ai"><p class="tip__h">Conseil de méthode, rédigé avec l'IA Claude</p><p>${esc(METHOD_TIPS[o.domain] || METHOD_TIPS._)}${o.country && o.country !== "France" ? " " + esc(ABROAD_TIP) : ""}</p></div>`);
  return `<details class="otips"><summary>Conseils des anciens pour cette offre</summary><div class="otips__in">${P.join("")}</div></details>`;
}

export function offerRow(o, exps, opts = {}) {
  const { now = null, logos = LOGOS } = opts;
  const co = o.company || "Entreprise";
  const posted = o.posted_at ? (now ? postedLabel(o.posted_at, now) : `Publiée le ${frDate(o.posted_at)}`) : "";
  const isNew = now && o.posted_at && (now - new Date(o.posted_at + "T12:00:00Z")) / 864e5 <= 3;
  const src = o.source === "Site carrières" ? "le site de l'entreprise" : o.source === "Proposée par un étudiant" ? esc(host(o.url) || "le site source") : esc(o.source || "le site source");
  return `<article class="offer">
  ${logo(co, "m", logos)}
  <div class="offer__main">
    <h3 class="offer__t">${esc(o.title)}</h3>
    <p class="offer__co">${esc(co)}${offerPlace(o) ? ` · ${esc(offerPlace(o))}` : ""}</p>
    <p class="chips">${isNew ? '<span class="chip chip--new">Nouvelle</span>' : ""}${o.domain ? `<span class="chip">${esc(o.domain)}</span>` : ""}${o.pay ? `<span class="chip">${esc(o.pay)}</span>` : ""}${posted ? `<span class="chip chip--quiet">${posted}</span>` : ""}</p>
  </div>
  <div class="offer__go"><a class="btn btn--ink btn--s" href="${esc(safeUrl(o.url) || "/offres")}" target="_blank" rel="noopener nofollow" data-umami-event="offre-clic" data-umami-event-entreprise="${esc(o.company || "")}">Voir l'offre ↗</a><span class="offer__src">sur ${src}</span></div>
  ${offerTips(o, exps)}
</article>`;
}
