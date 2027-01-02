// Assemble les petites réponses du questionnaire en un vrai récit.
// Règle : aucun fait ajouté. Chaque phrase vient d'une réponse cochée ou écrite par l'auteur, qui relit et corrige le tout avant l'envoi.
// Fichier sans accès à la page : testable avec Node (scripts/test-recit.mjs).
import { norm, hash, clean } from "./shared.mjs";

/* ---------- idées à cocher, selon le métier (verbes à l'infinitif, pour s'enchaîner dans une phrase) ---------- */
const TASKS = {
  "Hôtellerie & restauration": ["accueillir les clients", "servir en salle", "prendre les commandes", "gérer les réservations", "préparer la salle ou les chambres", "tenir la caisse", "aider en cuisine", "répondre au téléphone"],
  "Événementiel & tourisme": ["préparer des événements", "accueillir le public", "contacter des prestataires", "gérer les réservations", "installer et ranger le matériel", "animer des activités", "communiquer sur les réseaux", "suivre le budget"],
  "Marketing & communication": ["créer des publications", "rédiger des textes", "faire des visuels", "monter des vidéos", "gérer les réseaux sociaux", "envoyer des newsletters", "analyser les statistiques", "organiser des événements"],
  "Finance & gestion": ["saisir des factures", "faire des rapprochements bancaires", "préparer des tableaux de suivi", "contrôler des comptes", "relancer des clients", "participer aux bilans", "recevoir des clients", "classer des documents"],
  "Ressources humaines": ["trier des CV", "publier des offres", "faire passer des entretiens", "préparer des contrats", "suivre les absences", "accueillir les nouveaux", "organiser des formations", "mettre à jour des dossiers"],
  "Supply chain & achats": ["suivre les stocks", "passer des commandes", "contacter des fournisseurs", "comparer des prix", "suivre les livraisons", "préparer des expéditions", "mettre à jour des tableaux", "contrôler les factures"],
  "Data & gestion de projet": ["analyser des données", "faire des tableaux de bord", "suivre un planning", "animer des réunions", "rédiger des comptes rendus", "tester des outils", "nettoyer des fichiers", "présenter des résultats"],
  "Qualité & RSE": ["faire des contrôles", "rédiger des procédures", "suivre des indicateurs", "préparer des audits", "faire des analyses", "sensibiliser les équipes", "mettre à jour des documents", "visiter des sites"],
  "Commerce & vente": ["conseiller les clients", "prospecter de nouveaux clients", "préparer des devis", "tenir la caisse", "mettre en rayon", "suivre les commandes", "relancer des clients", "participer à des salons"],
  "": ["répondre aux clients", "préparer des documents", "participer aux réunions", "faire des recherches", "mettre à jour des tableaux", "organiser des événements", "aider l'équipe sur le terrain", "gérer l'administratif"],
};
const TOOLS = {
  "Hôtellerie & restauration": ["Logiciel de réservation", "Logiciel de caisse", "Excel", "Booking", "WhatsApp"],
  "Événementiel & tourisme": ["Excel", "Canva", "Google Drive", "Instagram", "Billetterie en ligne", "WhatsApp"],
  "Marketing & communication": ["Canva", "Instagram", "LinkedIn", "Photoshop", "WordPress", "CapCut", "Google Analytics", "Excel", "ChatGPT"],
  "Finance & gestion": ["Excel", "Sage", "Cegid", "SAP", "Pennylane", "Power BI", "Outlook"],
  "Ressources humaines": ["Excel", "LinkedIn", "Indeed", "Logiciel de paie", "PowerPoint", "Outlook"],
  "Supply chain & achats": ["Excel", "SAP", "Logiciel de stock", "Power BI", "Outlook"],
  "Data & gestion de projet": ["Excel", "Power BI", "Python", "SQL", "Notion", "Trello", "PowerPoint", "ChatGPT"],
  "Qualité & RSE": ["Excel", "Word", "PowerPoint", "Matériel de laboratoire", "Power BI"],
  "Commerce & vente": ["Excel", "Logiciel de caisse", "CRM", "HubSpot", "Salesforce", "Outlook", "WhatsApp"],
  "": ["Excel", "Word", "PowerPoint", "Outlook", "Teams", "Google Drive", "Canva", "ChatGPT"],
};
export const tasksFor = (dom) => TASKS[dom] || TASKS[""];
export const toolsFor = (dom) => TOOLS[dom] || TOOLS[""];
export const ALL_TOOLS = [...new Set(Object.values(TOOLS).flat())];

/* ---------- réponses à cocher : libellé affiché → phrase du récit ---------- */
export const HOURS = {
  "Horaires de bureau": "J'avais des horaires de bureau.",
  "Le soir ou le week-end aussi": "Je travaillais aussi le soir ou le week-end.",
  "Ça changeait chaque semaine": "Mes horaires changeaient d'une semaine à l'autre.",
  "Je m'organisais librement": "J'organisais mes horaires librement.",
};
export const TEAM = {
  "En solo": "Je travaillais en solo la plupart du temps.",
  "2 à 5": "L'équipe était petite : 2 à 5 personnes.",
  "6 à 15": "On était entre 6 et 15 dans l'équipe.",
  "Plus de 15": "On était plus de 15 dans l'équipe.",
};
export const TUTOR = {
  "Tous les jours": "La personne qui m'encadrait était là tous les jours.",
  "Chaque semaine": "Je faisais le point chaque semaine avec la personne qui m'encadrait.",
  "Rarement": "Je voyais rarement la personne qui m'encadrait.",
};
export const AUTONOMY = {
  "Oui, très vite": "On m'a vite laissé travailler en autonomie.",
  "De plus en plus": "J'ai eu de plus en plus d'autonomie au fil des semaines.",
  "Pas vraiment": "J'avais peu d'autonomie : mon travail était très encadré.",
};
const NO_INTERVIEW = "Aucun entretien";
export const STEPS = {
  "CV": "un CV",
  "Lettre de motivation": "une lettre de motivation",
  "Entretien au téléphone": "un entretien au téléphone",
  "Entretien en visio": "un entretien en visio",
  "Entretien sur place": "un entretien sur place",
  "Test ou étude de cas": "un test ou une étude de cas",
  "Journée d'essai": "une journée d'essai",
  [NO_INTERVIEW]: "",
};
export const isInterview = (s) => /^Entretien/.test(s);
// « Aucun entretien » et les entretiens s'excluent : le dernier choix gagne.
export function cleanSteps(list, last) {
  if (last === NO_INTERVIEW) return list.filter((s) => !isInterview(s));
  if (isInterview(last)) return list.filter((s) => s !== NO_INTERVIEW);
  return list;
}
const CHANNEL = {
  "Candidature spontanée": "J'ai envoyé une candidature spontanée.",
  "Réseau, bouche-à-oreille": "J'ai trouvé grâce au bouche-à-oreille.",
  "Via l'école": "J'ai trouvé grâce à mon école.",
};
const channelLine = (c) => CHANNEL[c] || (c && c !== "Autre" ? `J'ai trouvé l'offre sur ${c}.` : "");

/* ---------- petites aides d'écriture ---------- */
const squash = (v) => String(v ?? "").replace(/\s+/g, " ").trim();
export const joinAnd = (l) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} et ${l[l.length - 1]}`);
const cap = (s) => (s ? s[0].toLocaleUpperCase("fr") + s.slice(1) : s);
const dot = (s) => (!s ? s : /[.!?…]$/.test(s) ? s : `${s.replace(/[,;:\s]+$/, "")}.`);
// Première lettre en minuscule au milieu d'une phrase, sauf sigle (« SAP ») ou nom propre connu (entreprise, ville, outil).
function low(s, names = []) {
  if (!s) return s;
  const w = s.split(/[\s,.;:!?]/)[0];
  if (w.length > 1 && w.slice(1) !== w.slice(1).toLocaleLowerCase("fr")) return s;
  if (names.some((n) => n && norm(s).startsWith(norm(n)))) return s;
  return s[0].toLocaleLowerCase("fr") + s.slice(1);
}
const INF = /^(?:(?:ne pas |me |se |m'|s'|l'|les |la |le |y |en )*)[a-zà-ÿ-]+(?:er|ir|re|oir)(?:$|[\s,.])/i;
const NOT_INF = /^(?:premier|dernier|papier|métier|metier|atelier|chantier|courrier|dossier|cahier|fichier|hier|cuir|loisir|avenir|cadre|autre|notre|votre|entre|contre|centre|lettre|titre|offre|livre|heure)s?\b/i;
export const isInfinitive = (s) => INF.test(s) && !NOT_INF.test(s);
// Retire une amorce retapée par l'auteur (« Par exemple, j'ai… » dans un champ qui commence déjà par « Par exemple »).
const strip = (s, re) => s.replace(re, "").trim();
// Garde les phrases dans l'ordre et retire les moins importantes (dernières de `drop`) si la base refuserait le texte.
function fit(parts, max, drop = []) {
  const p = { ...parts };
  const out = () => Object.values(p).filter(Boolean).join(" ");
  for (const k of drop) { if (out().length <= max) break; p[k] = ""; }
  let t = out();
  if (t.length > max) t = t.slice(0, max - 1).replace(/\s+\S*$/, "") + "…";
  return t;
}

/* ---------- le récit ---------- */
// Tailles maximales : missions, recrutement et conseil sont limités par la base (800, 800 et 600 caractères).
export const LIMITS = { missions: 800, typical_day: 800, team: 400, recruitment: 800, pros: 600, cons: 400, advice: 600 };
export const BLOCKS = [
  ["missions", "Les missions"],
  ["typical_day", "Une journée type"],
  ["team", "L'équipe et l'encadrement"],
  ["recruitment", "Le recrutement"],
  ["pros", "Ce qui était bien"],
  ["cons", "Ce qui l'était moins"],
  ["advice", "Ton conseil"],
];
export function compose(A) {
  const f = (v) => squash(v);
  const list = (v) => (Array.isArray(v) ? v.map(f).filter(Boolean) : []);
  const names = [A.company, A.city, A.country, ...list(A.tools)].map(f).filter(Boolean);
  const l = (s) => low(s, names);
  // Même avis → mêmes tournures ; deux avis différents ne commencent pas tous pareil.
  const seed = hash(`${f(A.company)}|${f(A.role)}|${f(A.city)}`);
  const pick = (arr, n = 0) => arr[(seed >>> n) % arr.length];
  const old = A.old || {};

  const did = list(A.did).map(l);
  const verbs = did.filter(isInfinitive), nouns = did.filter((x) => !isInfinitive(x));
  const main = did.includes(l(f(A.main))) ? l(f(A.main)) : "";
  const example = strip(f(A.example), /^(par exemple|ex\.?|exemple)\s*[,:]?\s*/i);
  const missions = fit({
    did: verbs.length ? pick([`Au quotidien, je devais surtout ${joinAnd(verbs)}.`, `Mon rôle : ${joinAnd(verbs)}.`, `J'étais là pour ${joinAnd(verbs)}.`]) : "",
    also: nouns.length ? `${verbs.length ? "Je m'occupais aussi de ça" : "Je m'occupais de ça"} : ${joinAnd(nouns)}.` : "",
    main: main && did.length > 1 ? pick([`Ce qui me prenait le plus de temps : ${main}.`, `Le gros de mes journées : ${main}.`], 3) : "",
    example: example ? `Par exemple, ${dot(l(example))}` : "",
    tools: list(A.tools).length ? pick([`Côté outils, j'utilisais ${joinAnd(list(A.tools).map((t) => (/^(Logiciel|Billetterie|Matériel)/.test(t) ? low(t).replace(/^logiciel/, "un logiciel").replace(/^billetterie/, "une billetterie").replace(/^matériel/, "du matériel") : t)))}.`], 5) : "",
    old: cap(dot(f(old.missions))),
  }, LIMITS.missions, ["main", "tools"]);

  const am = strip(f(A.day_am), /^(le matin)\s*[,:]?\s*/i), pm = strip(f(A.day_pm), /^(l'après-midi|l'apres-midi|l’après-midi)\s*[,:]?\s*/i);
  const typical_day = fit({
    am: am ? `Le matin, ${dot(l(am))}` : "",
    pm: pm ? `L'après-midi, ${dot(l(pm))}` : "",
    hours: HOURS[A.hours] || "",
    old: cap(dot(f(old.typical_day))),
  }, LIMITS.typical_day);

  const team = [TEAM[A.team_size], TUTOR[A.tutor], AUTONOMY[A.autonomy]].filter(Boolean).join(" ");

  const steps = list(A.steps).filter((s) => s in STEPS);
  const asks = steps.map((s) => STEPS[s]).filter(Boolean);
  const asked = steps.some(isInterview) ? strip(f(A.asked), /^(on m'a demandé|on m’a demandé)\s*[,:]?\s*/i) : "";
  const recruitment = fit({
    channel: channelLine(A.channel),
    steps: asks.length ? `Il a fallu ${joinAnd(asks)}.` : "",
    none: steps.includes(NO_INTERVIEW) ? "Il n'y a pas eu d'entretien." : "",
    asked: asked ? `Ce qu'on m'a demandé en entretien : ${dot(l(asked))}` : "",
    old: cap(dot(f(old.recruitment))),
  }, LIMITS.recruitment);

  const learned = strip(f(A.learned), /^(j'ai appris|j’ai appris)\s*(à\s+)?/i).replace(/^à\s+/i, "");
  const pros = fit({
    best: cap(dot(f(A.best))),
    learned: learned ? (isInfinitive(learned) ? `J'ai appris à ${dot(l(learned))}` : `Ce que j'ai appris : ${dot(l(learned))}`) : "",
  }, LIMITS.pros);
  const cons = fit({ hard: cap(dot(f(A.hard))) }, LIMITS.cons);

  const know = strip(f(A.know), /^(à savoir|a savoir|j'aurais aimé savoir|j’aurais aimé savoir)\s*(avant)?\s*[,:]?\s*(que\s+)?/i);
  const advice = fit({
    tip: cap(dot(strip(f(A.tip), /^(pour être pris\w*)\s*[,:]?\s*/i))),
    know: know ? `À savoir avant d'y aller : ${dot(l(know))}` : "",
  }, LIMITS.advice);

  return Object.fromEntries(BLOCKS.map(([k]) => [k, { missions, typical_day, team, recruitment, pros, cons, advice }[k] || ""]));
}

// Le texte final : la version corrigée par l'auteur, tant que les réponses qui l'ont produite n'ont pas changé.
export function finalStory(A) {
  const auto = compose(A);
  const mine = A.story || {};
  return Object.fromEntries(Object.entries(auto).map(([k, t]) => {
    const e = mine[k];
    return [k, e && e.from === t ? clean(e.text) || "" : t];
  }));
}
export const words = (A) => Object.values(finalStory(A)).join(" ").split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;

/* ---------- réponses trop vagues ---------- */
const VAGUE = /^(?:(?:c'?|c’|ça |ca |tout |l'ambiance |les? |la )*(?:[ée]tait|est|[ée]taient)?\s*)?(?:(?:tr[èe]s|trop|super|vraiment|plut[ôo]t|assez|bien)\s+)*(?:bien|bon|bonne|cool|top|g[ée]nial|sympa|parfait|super|nickel|incroyable|ras|rien|tout|oui|non|ok|je sais pas|aucun|ambiance|l'ambiance|l’ambiance)[\s.!]*$/i;
export const vague = (v) => VAGUE.test(squash(v));
