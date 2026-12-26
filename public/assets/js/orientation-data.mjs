// Test « Quel stage choisir ? » (/quel-stage-choisir) : questions, métiers, destinations et calcul.
// Aucun accès à la page ici : utilisé par le navigateur (orientation.mjs), par le build (src/orientation.mjs)
// et par le contrôle `node scripts/test-orientation.mjs`.
//
// Le calcul est simple et explicable : chaque réponse ajoute ou retire des points, et chaque résultat
// affiche les réponses qui l'ont fait monter. Jamais de pourcentage de « compatibilité » : il ne voudrait rien dire.

/* ---------- icônes au trait (24 × 24, comme IC dans src/lib/html.mjs) ---------- */
const svg = (d) => `<svg class="ic2" viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">${d}</svg>`;
export const OIC = Object.fromEntries(Object.entries({
  plume: '<path d="m4 20 1-4.5L15.5 5a2.1 2.1 0 0 1 3 3L8 18.5zM13.5 7l3 3"/>',
  palette: '<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.4 0 1.9-.9 1.5-2-.5-1.4.4-2.5 1.8-2.5h2.2a3 3 0 0 0 3-3c0-5.2-3.8-9.5-8.5-9.5z"/><circle cx="8" cy="11" r="1"/><circle cx="11" cy="7.5" r="1"/><circle cx="15.5" cy="8.5" r="1"/>',
  bulle: '<path d="M4 6.5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v7.5a2 2 0 0 1-2 2h-6.5L7 20v-4H6a2 2 0 0 1-2-2zM8.5 9h7M8.5 12h4.5"/>',
  liste: '<rect x="5" y="4.5" width="14" height="16" rx="2"/><path d="M9 4.5V3.5h6v1M8.5 10l1.2 1.2L12 9M14 10.5h2M8.5 15l1.2 1.2L12 14M14 15.5h2"/>',
  graph: '<path d="M4 20h16M6.5 16.5v-5M11 16.5v-9M15.5 16.5V13M20 16.5V5"/>',
  code: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="m9 9.5-2.5 2.5L9 14.5M15 9.5l2.5 2.5-2.5 2.5M13 8.5l-2 7"/>',
  coeur: '<path d="M12 19.5S4.5 15 4.5 9.5A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7.5 1.5C19.5 15 12 19.5 12 19.5z"/>',
  outil: '<path d="M14.5 6.5a4 4 0 0 1 5-2.2l-2.6 2.6 1.7 1.7 1.9-2.1a4 4 0 0 1-5.2 5.2L8.5 19a2.1 2.1 0 0 1-3-3l7.2-6.8a4 4 0 0 1 1.8-2.7z"/>',
  ballon: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17M3.5 12h17M6 6c3 3.5 3 8.5 0 12M18 6c-3 3.5-3 8.5 0 12"/>',
  feuille: '<path d="M5 19c0-9 5-14 14.5-14.5C20 14 15 19 8.5 18M5 20.5c1-4.5 4-8 8.5-10"/>',
  fiole: '<path d="M9.5 3.5h5M10.5 3.5v6L5.5 18a1.7 1.7 0 0 0 1.5 2.5h10a1.7 1.7 0 0 0 1.5-2.5l-5-8.5v-6M8 14.5h8"/>',
  toque: '<path d="M7 13.5a4 4 0 1 1 1.5-7.5 4 4 0 0 1 7 0A4 4 0 1 1 17 13.5V20H7zM7 16.5h10"/>',
  bureau: '<rect x="4" y="4.5" width="16" height="11" rx="1.5"/><path d="M12 15.5V20M8 20h8"/>',
  boutique: '<path d="M4 9.5 5.5 4.5h13L20 9.5M4 9.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0M5.5 12.5v7.5h13v-7.5M10 20v-4.5h4V20"/>',
  hotel: '<path d="M4 17.5a8 8 0 0 1 16 0zM3 20h18M12 9.5V7M10 6.5h4"/>',
  casque: '<path d="M4.5 16a7.5 7.5 0 0 1 15 0M3 16h18v2.5H3zM10 8.7V13M14 8.7V13"/>',
  arbre: '<path d="M12 3.5 6.5 11H9l-4 5.5h14L15 11h2.5zM12 16.5v4"/>',
  soin: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/>',
  ecole: '<path d="m2.5 9 9.5-4.5L21.5 9 12 13.5zM6.5 11v5c1.5 1.5 3.5 2 5.5 2s4-.5 5.5-2v-5M21.5 9v5"/>',
  scene: '<rect x="3.5" y="7" width="12" height="10.5" rx="2"/><path d="m15.5 11 5-2.5v7.5l-5-2.5"/>',
  gens: '<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0M15.5 6a3 3 0 0 1 0 5.5M17 14a5.5 5.5 0 0 1 3.5 5"/>',
  calme: '<path d="M5 14v-2a7 7 0 0 1 14 0v2"/><rect x="3.5" y="13.5" width="4" height="6" rx="1.5"/><rect x="16.5" y="13.5" width="4" height="6" rx="1.5"/>',
  marche: '<circle cx="13" cy="4.5" r="1.7"/><path d="M12.5 8.5 9 11v3M12.5 8.5l1 5.5 3 2.5.5 4M13.5 14 11 16.5 8.5 20.5M13 9.5l2.5 2.5H18"/>',
  eclair: '<path d="M13 3.5 6 13.5h5l-1 7 7-10h-5z"/>',
  methode: '<path d="M10 6.5h10M10 12h10M10 17.5h10M4.5 5.5 6 5v3.5M4.5 10.7c1.5-.7 2.3.8 1 1.7l-1 1.1h2M4.5 16h1.8l-1 1.2c1.4 0 1.4 2-.8 1.7"/>',
  idee: '<path d="M9 17.5h6M10 20.5h4M8.5 14.5A6 6 0 1 1 15.5 14.5c-.7.6-1 1.3-1 3h-5c0-1.7-.3-2.4-1-3z"/>',
  jalon: '<path d="M4 18.5c4 0 3-6 7-6s3-6 9-6M17.5 4l2.5 2.5L17.5 9"/><circle cx="4" cy="18.5" r="1"/>',
  langue: '<path d="M3.5 5.5h9M8 3.5v2M11 5.5c-.8 3.5-3.5 6.5-7 8M5.5 8c1 2.5 3 4.5 5.5 5.5M11.5 20.5l4.5-11 4.5 11M13 17h6"/>',
  soleil: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8"/>',
  ville: '<path d="M3 20.5h18M5 20.5V9h5v11.5M10 20.5V4h6v16.5M16 11h3.5v9.5M7 12h1M7 15.5h1M12.5 7.5h1M12.5 11h1M12.5 14.5h1"/>',
  montagne: '<path d="M2.5 19.5 9 7l4 7 2.5-4 6 9.5zM7 11l2 1.5 1.8-1.5"/>',
  pieces: '<ellipse cx="9" cy="7" rx="5.5" ry="2.5"/><path d="M3.5 7v4c0 1.4 2.5 2.5 5.5 2.5s5.5-1.1 5.5-2.5V7M3.5 11v4c0 1.4 2.5 2.5 5.5 2.5 1 0 1.9-.1 2.7-.3"/><ellipse cx="16" cy="15" rx="4.5" ry="2"/><path d="M11.5 15v3c0 1.1 2 2 4.5 2s4.5-.9 4.5-2v-3"/>',
  billet: '<rect x="3.5" y="6.5" width="17" height="11" rx="1.5"/><circle cx="12" cy="12" r="2.5"/><path d="M6.5 9.5v5M17.5 9.5v5"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.3 2.4 3.4 5.2 3.4 8.5s-1.1 6.1-3.4 8.5c-2.3-2.4-3.4-5.2-3.4-8.5S9.7 5.9 12 3.5z"/>',
  train: '<rect x="6" y="3.5" width="12" height="13.5" rx="3"/><path d="M6 11.5h12M9 20.5l1.5-3.5M15 20.5 13.5 17M9.5 14.2h.1M14.5 14.2h.1"/>',
  vague: '<path d="M2.5 9.5c2.4-2 4.7-2 7.1 0s4.7 2 7.1 0c1.6-1.3 3.2-1.8 4.8-1.3M2.5 15.5c2.4-2 4.7-2 7.1 0s4.7 2 7.1 0c1.6-1.3 3.2-1.8 4.8-1.3"/>',
  hasard: '<rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="M8.5 8.5h.1M15.5 8.5h.1M12 12h.1M8.5 15.5h.1M15.5 15.5h.1" stroke-width="2.6"/>',
  oui: '<circle cx="12" cy="12" r="8.5"/><path d="m8 12.5 2.7 2.7L16 9.5"/>',
  boussole: '<circle cx="12" cy="12" r="8.5"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
}).map(([k, d]) => [k, svg(d)]));

/* ---------- réponses possibles : [valeur, libellé, icône, mot repris dans « Ce qui colle avec toi »] ---------- */
const AIME = [
  ["convaincre", "Convaincre, vendre", "bulle"], ["ecrire", "Écrire, raconter", "plume"], ["creer", "Dessiner, créer", "palette"],
  ["organiser", "Organiser", "liste"], ["chiffres", "Compter, analyser", "graph"], ["tech", "Coder, bidouiller", "code"],
  ["aider", "Aider, accueillir", "coeur"], ["cuisiner", "Cuisiner", "toque"], ["fabriquer", "Fabriquer, réparer", "outil"],
  ["bouger", "Bouger, faire du sport", "ballon"], ["nature", "La nature, les animaux", "feuille"], ["chercher", "Chercher, comprendre", "fiole"],
];
const LIEUX = [
  ["bureau", "Un bureau", "bureau"], ["boutique", "Une boutique, une agence", "boutique"], ["accueil", "Un hôtel, un restaurant", "hotel"], ["atelier", "Un atelier, un chantier", "casque"],
  ["dehors", "Dehors", "arbre"], ["soin", "Un lieu de soin, un labo", "soin"], ["ecole", "Une école, une association", "ecole"], ["scene", "Un studio, une salle, un stade", "scene"],
];
const EVITE = [
  ["chiffres", "Les tableaux de chiffres", "graph"], ["vendre", "Devoir vendre", "bulle"], ["ecran", "Rester sur un écran", "bureau"],
  ["debout", "Rester debout longtemps", "marche"], ["horaires", "Les soirs et les week-ends", "soleil"], ["sang", "Le sang, les soins", "soin"],
];
const ENVIES = [
  ["anglais", "Progresser en anglais", "langue"], ["soleil", "Du soleil et la mer", "soleil"], ["ville", "Une grande ville", "ville"], ["nature", "De grands espaces", "montagne"],
  ["cout", "Dépenser moins", "pieces"], ["paye", "Être payé", "billet"], ["depays", "Changer de monde", "globe"], ["proche", "Rentrer facilement", "train"],
];
const ETUDES = [
  ["commerce", "Commerce, gestion"], ["com", "Communication, marketing"], ["finance", "Comptabilité, finance"], ["tourisme", "Tourisme, hôtellerie, restauration"],
  ["info", "Informatique"], ["ingenieur", "Ingénieur, industrie, BTP"], ["sciences", "Sciences, environnement"], ["droit", "Droit"],
  ["art", "Art, design, architecture"], ["lettres", "Langues, lettres, médias"], ["sante", "Santé"], ["social", "Social, enseignement"], ["sport", "Sport"], ["", "Autre chose"],
];
const MATIERES = [
  ["francais", "Français"], ["maths", "Maths"], ["histoire", "Histoire-géo"], ["langues", "Langues"], ["svt", "SVT"], ["physique", "Physique-chimie"],
  ["techno", "Technologie, SNT"], ["arts", "Arts, musique"], ["eps", "Sport (EPS)"], ["aucune", "Aucune, franchement"],
];

/* ---------- questions ----------
   type : cartes (photos) · choix (une réponse) · duel (deux grandes cases et « un peu des deux ») · rang (jusqu'à `max`, dans l'ordre)
          · plusieurs (jusqu'à `max`) · pays et metier (listes remplies au build).
   si : la question n'est posée que si la fonction répond oui. */
const ETU = (r) => r.p !== "eleve";
const VOYAGE = (r) => (r.p === "etranger" && r.spays === "non") || r.p === "hesite";
const CHERCHE = (r) => r.p === "eleve" || r.smetier === "non" || r.metier === "autre";
export const QUESTIONS = [
  { id: "p", type: "cartes", q: "Tu cherches quoi ?", opts: [
    ["france", "Un stage en France", "fr-pays-basque", "Études supérieures"], ["etranger", "Un stage à l'étranger", "australie", "Études supérieures"],
    ["eleve", "Un stage de 3e ou de 2de", "eleves-atelier", "Collège, lycée"], ["hesite", "France ou étranger, j'hésite", "sac-a-dos", "On t'aide à trancher"]] },
  { id: "niveau", type: "duel", si: (r) => r.p === "eleve", q: "Tu es en quelle classe ?", opts: [["3e", "En 3e", "", "5 jours d'observation"], ["2de", "En 2de", "", "2 semaines en juin"]] },

  // Destination
  { id: "spays", type: "duel", si: (r) => r.p === "etranger", q: "Tu sais déjà dans quel pays ?", opts: [["oui", "Oui, j'ai mon pays", "oui"], ["non", "Non, aide-moi à choisir", "boussole"]] },
  { id: "pays", type: "pays", si: (r) => r.p === "etranger" && r.spays === "oui", q: "Lequel ?" },
  { id: "envies", type: "rang", max: 3, si: VOYAGE, q: "Qu'est-ce qui compte le plus dans ta destination ?", opts: ENVIES },
  { id: "langue", type: "plusieurs", max: 3, si: VOYAGE, q: "Au travail, tu te vois parler…", aide: "Plusieurs réponses possibles.", opts: [["fr", "Français"], ["en", "Anglais, même hésitant"], ["es", "Espagnol"], ["toutes", "Peu importe, je m'adapte"]] },
  { id: "loin", type: "choix", si: VOYAGE, q: "Jusqu'où tu veux bien aller ?", opts: [["europe", "En Europe", "train"], ["loin", "À l'autre bout du monde", "globe"], ["egal", "Peu importe", "hasard"]] },
  { id: "visa", type: "duel", si: VOYAGE, q: "Un visa à demander des mois avant, ça te va ?", opts: [["non", "Non, je veux partir simplement", "eclair"], ["oui", "Oui, si le pays le vaut", "methode"]] },
  { id: "region", type: "choix", si: (r) => r.p === "france", q: "Tu te vois où, en France ?", aide: "Stagavis connaît surtout le Sud-Ouest pour l'instant.", opts: [
    ["pays-basque", "Océan et villages basques", "vague", "Pays basque"], ["landes", "Forêt, plages et surf", "arbre", "Landes"], ["bearn-bigorre", "Au pied des Pyrénées", "montagne", "Béarn et Bigorre"], ["gironde", "Une grande ville", "ville", "Bordeaux et Gironde"], ["ailleurs", "Ailleurs en France", "train"], ["egal", "Peu importe", "hasard"]] },

  // Métier
  { id: "smetier", type: "duel", si: ETU, q: "Tu sais déjà dans quel métier ?", opts: [["oui", "Oui, j'ai mon idée", "oui"], ["non", "Non, aide-moi à trouver", "boussole"]] },
  { id: "metier", type: "metier", si: (r) => ETU(r) && r.smetier === "oui", q: "Lequel s'en rapproche le plus ?" },
  { id: "etudes", type: "choix", serre: true, si: (r) => ETU(r) && CHERCHE(r), q: "Tu étudies quoi ?", opts: ETUDES },
  { id: "matieres", type: "plusieurs", max: 2, si: (r) => r.p === "eleve", q: "Tes deux matières préférées ?", opts: MATIERES },
  { id: "aime", type: "rang", max: 3, si: CHERCHE, q: "Qu'est-ce que tu aimes faire ?", opts: AIME },
  { id: "s", type: "duel", si: CHERCHE, q: "Tu préfères…", milieu: "Un peu des deux", opts: [["1", "Voir du monde toute la journée", "gens", "Voir du monde"], ["-1", "Me concentrer au calme", "calme", "Travailler au calme"]] },
  { id: "m", type: "duel", si: CHERCHE, q: "Et plutôt…", milieu: "Un peu des deux", opts: [["1", "Bouger, être sur le terrain", "marche", "Être sur le terrain"], ["-1", "Avoir ma place à un bureau", "bureau", "Un poste fixe"]] },
  { id: "f", type: "duel", si: CHERCHE, q: "Quand tu travailles, tu aimes…", milieu: "Un peu des deux", opts: [["1", "Inventer, improviser", "idee", "Inventer, improviser"], ["-1", "Suivre une méthode claire", "methode", "Une méthode claire"]] },
  { id: "v", type: "duel", si: CHERCHE, q: "Ce qui te satisfait le plus :", milieu: "Un peu des deux", opts: [["1", "Voir le résultat le jour même", "eclair", "Un résultat tout de suite"], ["-1", "Faire avancer un long projet", "jalon", "De longs projets"]] },
  { id: "lieux", type: "plusieurs", max: 2, si: CHERCHE, q: "Tu te vois où, la journée ?", aide: "Deux lieux au maximum.", opts: LIEUX },
  { id: "evite", type: "plusieurs", max: 3, vide: "Rien ne me dérange", si: CHERCHE, q: "Et ce que tu ne veux surtout pas ?", opts: EVITE },
];
export const steps = (r) => QUESTIONS.filter((q) => !q.si || q.si(r));
export const answered = (q, r) => (Array.isArray(r[q.id]) ? r[q.id].length > 0 || (!!q.vide && r[q.id].vide === true) : r[q.id] != null);
export const nextStep = (r) => steps(r).find((q) => !answered(q, r)) || null;
export const optOf = (id, v) => { const q = QUESTIONS.find((x) => x.id === id); return ((q && q.opts) || []).find((o) => o[0] === v) || null; };

/* ---------- métiers ----------
   aime : poids de chaque goût (0 à 1) · t : [monde, terrain, invention, résultat rapide] de -1 à 1 · lieux · evite : ce que le métier impose
   etudes / matieres : formations et matières qui y mènent · dom : domaine des offres du site · re : intitulés de poste des avis
   mots : intitulés à taper dans une recherche d'offres · ou : lieux où demander (élèves) · seul : formations obligatoires
   pour : "tous" (étudiants et élèves), "etu" ou "eleve". */
const J = (id, nom, ic, quoi, o) => ({ id, nom, ic, quoi, pour: "tous", evite: [], etudes: [], matieres: [], mots: [], ou: [], ...o });
export const METIERS = [
  J("marketing", "Marketing", "idee", "Comprendre ce que veulent les clients, puis préparer des campagnes et mesurer ce qui marche.", { pour: "etu", aime: { convaincre: .7, creer: .7, chiffres: .4, ecrire: .5 }, t: [.2, -.6, .6, -.2], lieux: ["bureau"], evite: ["ecran"], etudes: ["commerce", "com"], dom: "Marketing & communication", re: /marketing|marque|seo/, mots: ["Assistant marketing", "Chargé de marketing", "Trade marketing"] }),
  J("reseaux", "Communication et réseaux sociaux", "bulle", "Écrire des publications, préparer des visuels, répondre à la communauté, faire connaître un projet.", { aime: { ecrire: 1, creer: .8, convaincre: .4 }, t: [.4, -.4, .8, .7], lieux: ["bureau", "scene"], evite: ["ecran"], etudes: ["com", "lettres", "art"], matieres: ["francais", "arts", "langues"], dom: "Marketing & communication", re: /communication|content|reseaux|community/, mots: ["Assistant communication", "Community manager", "Social media"], ou: ["Service communication d'une mairie", "Agence de communication", "Club sportif ou association", "Office de tourisme"], q: "Comment savez-vous qu'une publication a marché ?" }),
  J("evenement", "Événementiel", "scene", "Organiser des salons, des concerts ou des séminaires, puis être sur place le jour J.", { aime: { organiser: 1, aider: .5, convaincre: .4, creer: .3 }, t: [.9, .6, .5, .5], lieux: ["scene", "bureau", "accueil"], evite: ["horaires", "debout"], etudes: ["com", "tourisme", "commerce"], matieres: ["langues", "arts"], dom: "Événementiel & tourisme", re: /evenement|event|billetterie/, mots: ["Assistant événementiel", "Chargé de projet événementiel"], ou: ["Salle de spectacle", "Service culture d'une mairie", "Agence événementielle", "Palais des congrès"], q: "Quel est le dernier imprévu que vous avez dû régler ?" }),
  J("commercial", "Commercial, développement commercial", "bulle", "Trouver des clients, comprendre leur besoin, leur proposer une offre et les suivre.", { pour: "etu", aime: { convaincre: 1, organiser: .4, bouger: .2 }, t: [1, .4, .3, .6], lieux: ["bureau", "boutique"], evite: ["vendre"], etudes: ["commerce"], dom: "Commerce & vente", re: /commercial|business development|carrefour pro/, mots: ["Assistant commercial", "Business developer", "Sales intern"] }),
  J("vente", "Vente et conseil en boutique", "boutique", "Accueillir, conseiller, mettre les produits en valeur, tenir la caisse et le stock.", { aime: { convaincre: .9, aider: .7, creer: .2 }, t: [1, .6, .1, .9], lieux: ["boutique"], evite: ["vendre", "debout", "horaires"], etudes: ["commerce"], matieres: ["maths", "langues", "francais"], dom: "Commerce & vente", re: /vente|vendeu|caissi|boutique|merchandising/, mots: ["Conseiller de vente", "Assistant manager magasin", "Merchandising"], ou: ["Magasin de vêtements ou de sport", "Librairie", "Bijouterie", "Supermarché"], q: "Comment choisissez-vous ce que vous mettez en vitrine ?" }),
  J("achats", "Achats et négoce", "billet", "Choisir des fournisseurs, comparer les prix, négocier et suivre les commandes.", { pour: "etu", aime: { convaincre: .7, chiffres: .8, organiser: .5 }, t: [.3, -.3, -.3, 0], lieux: ["bureau"], evite: ["chiffres", "ecran"], etudes: ["commerce", "ingenieur"], dom: "Supply chain & achats", re: /achat|achet|negoce/, mots: ["Assistant achats", "Acheteur junior", "Approvisionneur"] }),
  J("logistique", "Logistique et transport", "jalon", "Faire arriver les bons produits au bon endroit : stocks, entrepôt, transport.", { aime: { organiser: 1, chiffres: .5, fabriquer: .2 }, t: [0, .4, -.8, .4], lieux: ["atelier", "bureau"], evite: ["debout"], etudes: ["commerce", "ingenieur"], matieres: ["maths", "techno", "histoire"], dom: "Supply chain & achats", re: /logisti|supply|transport/, mots: ["Assistant logistique", "Supply chain", "Gestionnaire de stock"], ou: ["Entrepôt d'une entreprise locale", "Transporteur", "Réserve d'un grand magasin", "Port ou aéroport"], q: "Que se passe-t-il quand une livraison n'arrive pas ?" }),
  J("international", "Commerce international", "globe", "Vendre ou acheter à l'étranger : clients d'autres pays, douanes, livraisons, langues.", { pour: "etu", aime: { convaincre: .8, organiser: .6, ecrire: .3 }, t: [.5, -.2, .1, -.3], lieux: ["bureau"], evite: ["vendre", "ecran"], etudes: ["commerce", "lettres"], dom: "Commerce & vente", re: /international|export/, mots: ["Assistant export", "Commerce international", "Administration des ventes"] }),
  J("compta", "Comptabilité et gestion", "graph", "Enregistrer les dépenses et les ventes, vérifier que tout tombe juste, préparer les bilans.", { aime: { chiffres: 1, organiser: .6 }, t: [-.6, -1, -1, 0], lieux: ["bureau"], evite: ["chiffres", "ecran"], etudes: ["finance", "commerce"], matieres: ["maths"], dom: "Finance & gestion", re: /compta|audit|controle de gestion/, mots: ["Assistant comptable", "Contrôle de gestion", "Auditeur junior"], ou: ["Cabinet comptable", "Service comptabilité d'une entreprise", "Trésorerie d'une association"], q: "À quel moment de l'année avez-vous le plus de travail, et pourquoi ?" }),
  J("banque", "Banque et patrimoine", "pieces", "Conseiller des clients sur leur argent : comptes, crédits, épargne, assurance.", { aime: { chiffres: .8, convaincre: .7, aider: .5 }, t: [.7, -.7, -.6, -.2], lieux: ["boutique", "bureau"], evite: ["chiffres", "vendre"], etudes: ["finance", "commerce", "droit"], matieres: ["maths", "francais"], dom: "Finance & gestion", re: /banque|patrimoine|financ/, mots: ["Conseiller clientèle", "Assistant gestion de patrimoine", "Analyste financier"], ou: ["Agence bancaire", "Cabinet d'assurances", "Cabinet de gestion de patrimoine"], q: "Quelle question les clients vous posent-ils le plus souvent ?" }),
  J("rh", "Ressources humaines", "gens", "Recruter, accueillir les nouveaux, suivre les contrats et la formation des équipes.", { pour: "etu", aime: { aider: .9, organiser: .8, ecrire: .3 }, t: [.7, -.6, -.4, -.1], lieux: ["bureau"], evite: ["ecran"], etudes: ["commerce", "droit", "social"], dom: "Ressources humaines", re: /\brh\b|ressources humaines|recrut/, mots: ["Assistant RH", "Chargé de recrutement", "Assistant formation"] }),
  J("projet", "Gestion de projet", "liste", "Coordonner une équipe, tenir un planning, débloquer ce qui coince jusqu'à la livraison.", { pour: "etu", aime: { organiser: 1, chiffres: .4, convaincre: .4 }, t: [.5, -.3, 0, -.9], lieux: ["bureau"], evite: ["ecran"], etudes: ["commerce", "ingenieur", "info"], dom: "Data & gestion de projet", re: /projet|operations|assistant manager/, mots: ["Assistant chef de projet", "Business operations", "PMO"] }),
  J("data", "Analyse de données", "graph", "Trier des données, trouver ce qu'elles racontent et le montrer clairement.", { pour: "etu", aime: { chiffres: 1, tech: .7, chercher: .7 }, t: [-.8, -1, -.2, -.4], lieux: ["bureau"], evite: ["chiffres", "ecran"], etudes: ["info", "ingenieur", "finance", "sciences"], dom: "Data & gestion de projet", re: /\bdata\b|analys/, mots: ["Data analyst", "Assistant data", "Business analyst"] }),
  J("web", "Développement web et informatique", "code", "Construire des sites et des applications, corriger des bugs, faire marcher les machines.", { aime: { tech: 1, chercher: .5, creer: .3, chiffres: .3 }, t: [-.9, -1, .3, -.3], lieux: ["bureau"], evite: ["ecran"], etudes: ["info", "ingenieur"], matieres: ["techno", "maths", "physique"], re: /develop.*web|informati/, mots: ["Développeur web", "Technicien support", "Développeur front-end"], ou: ["Agence web", "Service informatique d'une mairie", "Magasin de réparation", "Studio de jeu vidéo"], q: "Sur quel problème avez-vous passé le plus de temps cette semaine ?" }),
  J("design", "Graphisme et design", "palette", "Dessiner des logos, des affiches, des écrans, et défendre ses choix devant un client.", { aime: { creer: 1, tech: .4, ecrire: .2 }, t: [-.4, -.7, 1, 0], lieux: ["bureau", "scene"], evite: ["ecran"], etudes: ["art", "com"], matieres: ["arts", "techno"], dom: "Marketing & communication", re: /graphi|design/, mots: ["Graphiste", "Assistant direction artistique", "UX/UI designer"], ou: ["Agence de graphisme", "Imprimerie", "Agence de communication", "Magasin de décoration"], q: "Comment passez-vous de la demande du client au résultat ?" }),
  J("video", "Photo, vidéo, son", "scene", "Préparer un tournage, filmer, enregistrer, monter : raconter avec des images et du son.", { aime: { creer: 1, tech: .5, ecrire: .5, bouger: .2 }, t: [.1, .4, .9, .2], lieux: ["scene", "dehors"], evite: ["horaires"], etudes: ["art", "com", "lettres"], matieres: ["arts", "techno", "francais"], re: /video|photo|content creator/, mots: ["Assistant vidéo", "Monteur vidéo", "Créateur de contenu"], ou: ["Photographe", "Studio d'enregistrement", "Radio ou télévision locale", "Salle de spectacle"], q: "Combien de personnes travaillent sur ce que le public voit ?" }),
  J("journal", "Journalisme et édition", "plume", "Chercher une information, interroger des gens, vérifier, puis écrire pour être lu.", { aime: { ecrire: 1, chercher: .8, convaincre: .2 }, t: [.5, .3, .5, .7], lieux: ["bureau", "dehors", "scene"], evite: ["horaires"], etudes: ["lettres", "com"], matieres: ["francais", "histoire", "langues"], re: /journal|redact|traduct/, mots: ["Stage rédaction", "Assistant d'édition", "Rédacteur web"], ou: ["Journal local", "Radio locale", "Librairie", "Maison d'édition"], q: "Comment vérifiez-vous une information avant de la publier ?" }),
  J("hotel", "Hôtellerie, réception", "hotel", "Accueillir les voyageurs, gérer les arrivées, répondre aux demandes, souvent en plusieurs langues.", { aime: { aider: 1, organiser: .6, convaincre: .3 }, t: [1, .3, -.3, .8], lieux: ["accueil"], evite: ["horaires", "debout"], etudes: ["tourisme", "lettres", "commerce"], matieres: ["langues", "francais"], dom: "Hôtellerie & restauration", re: /reception|hotel|accueil/, mots: ["Réceptionniste", "Front office", "Guest relations"], ou: ["Hôtel", "Camping ou village vacances", "Résidence de tourisme"], q: "Quelle est la demande de client la plus surprenante que vous avez eue ?" }),
  J("resto", "Cuisine et salle", "toque", "Préparer, dresser, servir : une équipe, un rythme, et des clients contents tout de suite.", { aime: { cuisiner: 1, aider: .4, fabriquer: .4, bouger: .2 }, t: [.6, 1, .1, 1], lieux: ["accueil"], evite: ["horaires", "debout"], etudes: ["tourisme"], matieres: ["techno", "langues"], dom: "Hôtellerie & restauration", re: /serveu|cuisin|f&b|salle|repas|restaur/, mots: ["Commis de cuisine", "Serveur", "Food and beverage"], ou: ["Restaurant", "Traiteur", "Cantine ou cuisine centrale"], q: "À quelle heure commence votre journée, et pourquoi ?" }),
  J("tourisme", "Tourisme et voyage", "globe", "Conseiller des voyageurs, préparer des séjours, faire découvrir une région.", { aime: { aider: .8, organiser: .7, convaincre: .5, bouger: .3 }, t: [.9, .2, .2, .3], lieux: ["boutique", "accueil", "dehors"], evite: ["horaires"], etudes: ["tourisme", "lettres"], matieres: ["histoire", "langues"], dom: "Événementiel & tourisme", re: /touris|voyage|croisiere|matelot/, mots: ["Conseiller en séjour", "Agent de voyages", "Chargé de projet tourisme"], ou: ["Office de tourisme", "Agence de voyages", "Musée ou monument", "Parc de loisirs"], q: "Qu'est-ce que les visiteurs vous demandent le plus ?" }),
  J("rse", "Environnement et qualité", "feuille", "Réduire les déchets, contrôler les produits, faire respecter des règles et proposer mieux.", { aime: { nature: .9, chercher: .7, organiser: .6 }, t: [.1, .2, -.4, -.7], lieux: ["bureau", "dehors", "atelier"], etudes: ["sciences", "ingenieur", "commerce"], matieres: ["svt", "histoire", "physique"], dom: "Qualité & RSE", re: /qualite|\brse\b|environnement/, mots: ["Assistant qualité", "Chargé de mission RSE", "Assistant QHSE"], ou: ["Service environnement d'une mairie", "Association de protection de la nature", "Centre de tri", "Parc naturel"], q: "Qu'est-ce qui a changé grâce à votre travail ?" }),
  J("labo", "Laboratoire et recherche", "fiole", "Préparer des échantillons, faire des mesures, noter, recommencer, comprendre.", { aime: { chercher: 1, nature: .3, chiffres: .4 }, t: [-.8, 0, -.8, -.6], lieux: ["soin"], etudes: ["sciences", "sante", "ingenieur"], matieres: ["svt", "physique", "maths"], re: /laborat|recherche/, mots: ["Technicien de laboratoire", "Assistant recherche et développement"], ou: ["Laboratoire d'analyses", "Université ou centre de recherche", "Laboratoire d'une usine"], q: "Quelle question essayez-vous de résoudre en ce moment ?" }),
  J("droit", "Droit et justice", "methode", "Lire des dossiers, connaître les règles, conseiller ou défendre des gens.", { aime: { chercher: .8, ecrire: .7, convaincre: .6, aider: .4 }, t: [.1, -.7, -.7, -.8], lieux: ["bureau"], evite: ["ecran"], etudes: ["droit"], matieres: ["francais", "histoire"], re: /jurid|avocat|notair/, mots: ["Assistant juridique", "Stage en cabinet d'avocats", "Juriste"], ou: ["Cabinet d'avocats", "Étude de notaire", "Commissaire de justice", "Mairie"], q: "Quelle part de votre temps passez-vous à écrire ?" }),
  J("immo", "Immobilier", "boutique", "Faire visiter des logements, estimer un bien, accompagner acheteurs et locataires.", { aime: { convaincre: .9, aider: .4, bouger: .4 }, t: [.9, .6, 0, .1], lieux: ["boutique"], evite: ["vendre"], etudes: ["commerce", "droit"], matieres: ["maths", "histoire"], dom: "Commerce & vente", re: /immobili/, mots: ["Assistant immobilier", "Négociateur immobilier", "Gestion locative"], ou: ["Agence immobilière", "Syndic d'immeubles", "Promoteur"], q: "Comment fixez-vous le prix d'un logement ?" }),
  J("btp", "Chantier et bâtiment", "casque", "Préparer et suivre des travaux : plans, équipes, matériaux, sécurité.", { aime: { fabriquer: 1, organiser: .5, bouger: .5 }, t: [.4, 1, -.2, .2], lieux: ["atelier", "dehors"], evite: ["debout"], etudes: ["ingenieur"], matieres: ["techno", "maths", "physique"], re: /batiment|travaux|chantier/, mots: ["Assistant conducteur de travaux", "Aide chef de chantier"], ou: ["Menuiserie", "Électricien ou plombier", "Entreprise du bâtiment", "Service technique d'une mairie"], q: "Comment avez-vous appris votre métier ?" }),
  J("archi", "Architecture et décoration", "palette", "Imaginer un lieu, dessiner des plans, choisir des matières, suivre le projet.", { aime: { creer: .9, fabriquer: .5, chiffres: .3 }, t: [0, -.2, .8, -.8], lieux: ["bureau", "atelier"], etudes: ["art", "ingenieur"], matieres: ["arts", "maths", "techno"], re: /archi|decora/, mots: ["Stage en agence d'architecture", "Assistant décorateur", "Dessinateur-projeteur"], ou: ["Cabinet d'architectes", "Décorateur d'intérieur", "Cuisiniste", "Géomètre"], q: "Combien de temps entre le premier dessin et la fin des travaux ?" }),
  J("asso", "Association et action sociale", "coeur", "Accompagner des personnes, monter des actions, chercher des soutiens.", { aime: { aider: 1, organiser: .5, ecrire: .2 }, t: [.9, .3, .3, -.2], lieux: ["ecole"], etudes: ["social", "lettres", "droit"], matieres: ["francais", "histoire"], re: /associat|social worker|humanitaire/, mots: ["Chargé de mission associative", "Assistant de projet solidaire"], ou: ["Association d'aide", "Centre social", "Maison de retraite", "Mission locale"], q: "Qu'est-ce qui est le plus difficile avec les personnes que vous aidez ?" }),
  J("sport", "Sport et animation", "ballon", "Encadrer un groupe, préparer des séances, faire vivre un club.", { aime: { bouger: 1, aider: .6, organiser: .4 }, t: [.9, 1, .4, .6], lieux: ["scene", "dehors", "ecole"], evite: ["horaires", "debout"], etudes: ["sport", "social"], matieres: ["eps", "svt"], re: /sport|animat/, mots: ["Assistant club sportif", "Animateur sportif", "Marketing sportif"], ou: ["Club ou association sportive", "Salle de sport", "Piscine", "Service des sports de la mairie"], q: "Combien de temps passez-vous à organiser, par rapport au terrain ?" }),
  J("sante", "Santé et soins", "soin", "Accueillir des patients, écouter, soigner, expliquer un traitement.", { aime: { aider: 1, chercher: .7 }, t: [.8, .4, -.7, .3], lieux: ["soin"], evite: ["sang", "debout"], etudes: ["sante"], seul: ["sante"], matieres: ["svt", "physique"], re: /infirm|pharma|sante|soign/, mots: ["Stage infirmier", "Stage officinal", "Stage paramédical"], ou: ["Pharmacie", "Cabinet dentaire ou d'infirmiers", "Kinésithérapeute", "Opticien"], q: "Qu'est-ce qui est le plus difficile avec les patients ?" }),
  // Élèves de 3e et de 2de seulement : métiers à observer, dont l'accès étudiant passe par une formation précise.
  J("animaux", "Animaux : vétérinaire, soigneur", "feuille", "Soigner, nourrir, rassurer les animaux, et conseiller leurs maîtres.", { pour: "eleve", aime: { nature: 1, aider: .5, chercher: .4 }, t: [.3, .6, -.4, .3], lieux: ["soin", "dehors"], evite: ["sang"], matieres: ["svt"], ou: ["Clinique vétérinaire", "Refuge ou association", "Centre équestre", "Élevage ou ferme"], q: "Quelle partie du métier les gens ne voient jamais ?" }),
  J("jardin", "Fleurs, jardins et ferme", "arbre", "Planter, tailler, récolter, composer un bouquet : travailler avec les saisons.", { pour: "eleve", aime: { nature: 1, fabriquer: .5, creer: .3, bouger: .4 }, t: [-.1, 1, .2, .3], lieux: ["dehors", "boutique"], evite: ["debout"], matieres: ["svt", "arts"], ou: ["Fleuriste", "Pépinière, jardinerie", "Ferme", "Espaces verts de la mairie"], q: "Qu'est-ce qui change dans votre travail selon la saison ?" }),
  J("boulange", "Boulangerie, pâtisserie", "toque", "Pétrir, cuire, décorer, et voir la vitrine se vider dans la journée.", { pour: "eleve", aime: { cuisiner: 1, fabriquer: .6, creer: .4 }, t: [.1, .9, .1, 1], lieux: ["boutique", "atelier", "accueil"], evite: ["horaires", "debout"], matieres: ["techno", "physique", "arts"], ou: ["Boulangerie", "Pâtisserie", "Chocolatier", "Glacier"], q: "Quelle recette vous a demandé le plus d'essais ?" }),
  J("meca", "Mécanique et réparation", "outil", "Chercher la panne, démonter, réparer, tester.", { pour: "eleve", aime: { fabriquer: 1, tech: .6, chercher: .4 }, t: [-.2, .9, -.3, .8], lieux: ["atelier"], evite: ["debout"], matieres: ["techno", "physique"], ou: ["Garage auto ou moto", "Atelier de vélos", "Réparateur de téléphones", "Atelier d'une usine"], q: "Comment trouvez-vous d'où vient une panne ?" }),
  J("enfants", "École et petite enfance", "ecole", "Faire apprendre, jouer, consoler : s'occuper d'un groupe d'enfants.", { pour: "eleve", aime: { aider: .9, creer: .4, organiser: .5, ecrire: .2 }, t: [1, .5, .4, .1], lieux: ["ecole"], matieres: ["francais", "histoire", "arts"], ou: ["École maternelle ou primaire", "Crèche", "Centre de loisirs", "Bibliothèque jeunesse"], q: "Comment préparez-vous une journée avec un groupe ?" }),
  J("securite", "Pompiers, police, gendarmerie", "casque", "Protéger, intervenir, s'entraîner, travailler en équipe avec des règles strictes.", { pour: "eleve", aime: { bouger: .9, aider: .8 }, t: [.7, 1, -.7, .6], lieux: ["dehors"], evite: ["horaires", "sang"], matieres: ["eps", "histoire"], ou: ["Centre de secours", "Police municipale", "Gendarmerie", "Service de sécurité d'un lieu public"], q: "À quoi ressemble une journée où il ne se passe rien d'exceptionnel ?" }),
  J("mode", "Couture et mode", "palette", "Choisir un tissu, tracer, coudre, ajuster sur une personne.", { pour: "eleve", aime: { creer: 1, fabriquer: .8 }, t: [-.1, .2, .8, .3], lieux: ["atelier", "boutique"], matieres: ["arts", "techno"], ou: ["Atelier de couture ou de retouches", "Boutique de créateur", "Costumier d'un théâtre", "Coiffeur"], q: "Combien d'heures de travail y a-t-il dans cette pièce ?" }),
];
export const jobsFor = (r) => METIERS.filter((m) => (r.p === "eleve" ? m.pour !== "etu" : m.pour !== "eleve") && !(r.p !== "eleve" && m.seul && !m.seul.includes(r.etudes)));

/* ---------- destinations ----------
   Poids de 0 à 1 par envie. `pourquoi` : la phrase montrée quand l'envie a été choisie (règles : src/data/visas.mjs ; villes : src/data/context.mjs ;
   prix : Eurostat, niveau des prix de la consommation des ménages, 2024 : Portugal 87, Espagne 91, Malte 92, France 111, UE = 100).
   Une destination n'est proposée que si le site a une page pour elle (au moins un témoignage). Norvège / Groenland : une seule expédition, non proposée. */
const EURO = "Les prix y sont plus bas qu'en France, selon Eurostat (2024).";
export const DESTS = {
  "france": { langues: ["fr"], visa: false, loin: false, w: { proche: 1, paye: .8, cout: .4, ville: .4, nature: .5, soleil: .2 }, pourquoi: { proche: "Tu restes à quelques heures de chez toi.", paye: "Gratification obligatoire dès que le stage dépasse deux mois.", cout: "Pas de billet d'avion, et parfois pas de deuxième loyer.", ville: "Bordeaux, par exemple, avec des TGV vers Paris en un peu plus de deux heures.", nature: "Entre l'océan et les Pyrénées, dans le Sud-Ouest.", soleil: "La côte basque et les Landes." }, savoir: "Convention de stage obligatoire, comme partout." },
  "belgique": { langues: ["fr"], visa: false, loin: false, w: { proche: 1, ville: .7, anglais: .2 }, pourquoi: { proche: "Bruxelles est à environ 1 h 30 de Paris en train.", ville: "Bruxelles, capitale très internationale.", anglais: "Beaucoup d'équipes internationales à Bruxelles." }, savoir: "Pas de visa. Pense à te déclarer à la commune en arrivant." },
  "luxembourg": { langues: ["fr"], visa: false, loin: false, w: { proche: .8, paye: 1, ville: .3, anglais: .2 }, pourquoi: { proche: "Juste de l'autre côté de la frontière.", paye: "Un stage obligatoire d'au moins 4 semaines y est payé, sauf exception prévue par ton école.", ville: "Un grand centre de la finance et des institutions européennes.", anglais: "Un pays où l'on passe d'une langue à l'autre." }, savoir: "Loyers parmi les plus élevés d'Europe : beaucoup vivent côté français." },
  "pays-bas": { langues: ["en"], visa: false, loin: false, w: { anglais: .8, ville: .8, proche: .7 }, pourquoi: { anglais: "L'anglais est parlé partout au travail.", ville: "Amsterdam, Rotterdam ou La Haye.", proche: "Un pays voisin de la Belgique, facile à rejoindre." }, savoir: "Pas de visa, mais logement rare et cher : cherche plusieurs mois avant." },
  "irlande": { langues: ["en"], visa: false, loin: false, w: { anglais: 1, nature: .8, paye: .9, ville: .4, proche: .3 }, pourquoi: { anglais: "Un pays anglophone de l'Union européenne.", nature: "La campagne et la côte ne sont jamais loin.", paye: "Un stage y est en principe payé au salaire minimum : à confirmer avec l'entreprise.", ville: "Dublin et Cork, où sont installées de nombreuses entreprises de la tech.", proche: "Un vol direct depuis plusieurs villes françaises." }, savoir: "Pas de visa. Forte crise du logement : anticipe." },
  "malte": { langues: ["en"], visa: false, loin: false, w: { anglais: .9, soleil: 1, cout: .5, proche: .3 }, pourquoi: { anglais: "L'anglais y est langue officielle, avec le maltais.", soleil: "Un archipel de la Méditerranée.", cout: EURO, proche: "L'Europe, l'euro, et un vol court." }, savoir: "Pas de visa. Les colocations sont courantes autour de Sliema et de St Julian's." },
  "espagne": { langues: ["es"], visa: false, loin: false, w: { soleil: .9, ville: .7, cout: .5, proche: .8 }, pourquoi: { soleil: "Deux façades, Atlantique et Méditerranée.", ville: "Madrid, Barcelone, Valence ou Bilbao.", cout: EURO, proche: "Un pays voisin, à portée de route depuis le Sud-Ouest." }, savoir: "Pas de visa. Demande ton NIE, le numéro d'étranger, avant ou en arrivant." },
  "portugal": { langues: ["en"], visa: false, loin: false, w: { soleil: .8, cout: .7, nature: .5, ville: .4, anglais: .3 }, pourquoi: { soleil: "Une longue côte atlantique.", cout: EURO, nature: "Des plages, des collines, et tout reste assez proche.", ville: "Lisbonne et Porto.", anglais: "L'anglais sert dans les équipes internationales." }, savoir: "Pas de visa. Demande ton NIF, le numéro fiscal, dès le début." },
  "suede": { langues: ["en"], visa: false, loin: false, w: { nature: .9, anglais: .7, ville: .5, depays: .4 }, pourquoi: { nature: "Des lacs et des forêts, même autour de Stockholm.", anglais: "Beaucoup d'entreprises travaillent en anglais.", ville: "Stockholm, construite sur des îles.", depays: "Des nuits d'été très claires et des hivers très sombres." }, savoir: "Pays de l'Union européenne : pas de visa." },
  "royaume-uni": { langues: ["en"], visa: true, loin: false, w: { anglais: 1, ville: 1, paye: .8, proche: .4 }, pourquoi: { anglais: "Tout se passe en anglais, du matin au soir.", ville: "Londres, à 2 h 20 de Paris en Eurostar.", paye: "Le visa de stage exige un poste payé au moins au salaire minimum.", proche: "Paris est à 2 h 20 en train depuis Londres." }, savoir: "Visa obligatoire depuis le Brexit, avec un sponsor agréé." },
  "canada": { langues: ["fr", "en"], visa: true, loin: true, w: { nature: 1, anglais: .6, ville: .6, depays: .6 }, pourquoi: { nature: "Le deuxième plus grand pays du monde.", anglais: "Un pays bilingue : tu peux commencer en français et progresser en anglais.", ville: "Montréal ou Toronto, très internationales.", depays: "L'Amérique du Nord, avec une porte d'entrée francophone." }, savoir: "Permis « Stage coop » à demander : le stage doit être exigé par ton cursus." },
  "etats-unis": { langues: ["en"], visa: true, loin: true, w: { anglais: 1, ville: 1, depays: .8, nature: .5 }, pourquoi: { anglais: "Immersion totale en anglais.", ville: "San Francisco, New York et les autres.", depays: "Une autre façon de travailler.", nature: "Des déserts aux grands parcs." }, savoir: "Visa J-1 avec un sponsor : des mois de démarches, et un vrai budget." },
  "australie": { langues: ["en"], visa: true, loin: true, w: { anglais: 1, soleil: .9, nature: .9, depays: .9 }, pourquoi: { anglais: "Un pays anglophone, loin des Français.", soleil: "L'été en décembre, au bord de l'océan.", nature: "Océan, désert et forêts.", depays: "De l'autre cÃ´tÃ© du globe, avec les saisons inversÃ©es." }, savoir: "Visa qui autorise le travail obligatoire : l'eVisitor gratuit ne suffit pas." },
  "thailande": { langues: ["en"], visa: true, loin: true, w: { cout: 1, depays: 1, soleil: 1, ville: .7, paye: -.6 }, pourquoi: { cout: "Le coût de la vie est bas par rapport à l'Europe.", depays: "Temples, marchés de rue et gratte-ciel.", soleil: "Un climat tropical et les plages du sud.", ville: "Bangkok, immense métropole." }, savoir: "Le visa de stage n'est pas le visa touriste : il faut une lettre de ton école et une de l'entreprise." },
  "indonesie": { langues: ["en"], visa: true, loin: true, w: { depays: 1, soleil: 1, cout: .9, nature: .9, paye: -2 }, pourquoi: { depays: "Un archipel de plus de 17 000 îles.", soleil: "Un climat tropical, à Bali ou à Lombok.", cout: "Des logements abordables, souvent meublés.", nature: "Volcans, rizières et vagues." }, savoir: "Visa de stage obligatoire, et il interdit d'être payé sur place." },
  "emirats-arabes-unis": { langues: ["en"], visa: true, loin: true, w: { ville: .9, soleil: .9, depays: .7, anglais: .6 }, pourquoi: { ville: "Dubaï et ses tours.", soleil: "Du soleil presque tous les jours.", depays: "Des collègues venus du monde entier.", anglais: "L'anglais est la langue de travail courante." }, savoir: "L'entreprise doit obtenir ton permis de travail avant ton premier jour." },
  "nouvelle-caledonie": { langues: ["fr"], visa: false, loin: true, w: { soleil: 1, nature: 1, depays: 1 }, pourquoi: { soleil: "Un lagon, toute l'année.", nature: "Récifs, montagnes et mangroves.", depays: "Le Pacifique, sans changer de langue." }, savoir: "Aucun visa pour un Français, mais des démarches de santé avec la CAFAT." },
};

/* ---------- calcul ---------- */
const RANG = [5, 3.5, 2];
const TRAITS = ["s", "m", "f", "v"];
const inter = (a, b) => (a || []).filter((v) => (b || []).includes(v));
const label = (id, v) => { const o = optOf(id, v); return o ? o[3] || o[1] : v; };

export function scoreJob(m, r) {
  let pts = 0;
  const why = []; // [poids, texte]
  const add = (n, txt) => { pts += n; if (n > 1 && txt) why.push([n, txt]); };
  (r.aime || []).forEach((v, i) => add(RANG[i] * (m.aime[v] || 0), (m.aime[v] || 0) >= .4 ? label("aime", v) : ""));
  TRAITS.forEach((k, i) => { const a = Number(r[k]) || 0; add(1.8 * a * m.t[i], a && a * m.t[i] >= .5 ? label(k, r[k]) : ""); });
  if (r.lieux && r.lieux.length) { const hit = inter(r.lieux, m.lieux); add(hit.length ? 2.5 + .5 * (hit.length - 1) : -1.5, hit.length ? label("lieux", hit[0]) : ""); }
  if (r.p !== "eleve" && r.etudes) add(m.etudes.includes(r.etudes) ? 3.5 : -1.5, m.etudes.includes(r.etudes) ? "Ta formation" : "");
  if (r.p === "eleve") inter(r.matieres, m.matieres).forEach((v) => add(1.5, label("matieres", v)));
  pts -= 5 * inter(r.evite, m.evite).length;
  return { m, pts, why: why.sort((a, b) => b[0] - a[0]).map((w) => w[1]).slice(0, 4) };
}
export const rankJobs = (r) => jobsFor(r).map((m) => scoreJob(m, r)).sort((a, b) => b.pts - a.pts || a.m.nom.localeCompare(b.m.nom, "fr"));

// Métiers proches d'un métier déjà choisi : mêmes goûts, mêmes lieux, mêmes formations.
export function nearJobs(id, r) {
  const a = METIERS.find((m) => m.id === id);
  if (!a) return [];
  const sim = (b) => Object.keys(a.aime).reduce((n, k) => n + a.aime[k] * (b.aime[k] || 0), 0) * 2 + inter(a.etudes, b.etudes).length * .5 + inter(a.lieux, b.lieux).length * .4 - a.t.reduce((n, v, i) => n + Math.abs(v - b.t[i]), 0) * .3;
  return jobsFor(r).filter((m) => m !== a).map((m) => ({ m, pts: sim(m), why: Object.keys(a.aime).filter((k) => (m.aime[k] || 0) >= .4).map((k) => label("aime", k)).slice(0, 3) })).sort((x, y) => y.pts - x.pts);
}

// slugs : pays qui ont une page · lien(slug) : bonus si un témoignage du pays correspond aux métiers trouvés.
export function rankDests(r, slugs, lien = () => 0) {
  return slugs.filter((s) => DESTS[s] && (s !== "france" || r.p === "hesite")).map((slug) => {
    const d = DESTS[slug];
    let pts = 0;
    const why = [];
    (r.envies || []).forEach((v, i) => { const w = d.w[v] || 0; pts += RANG[i] * w; if (w >= .3 && d.pourquoi[v]) why.push([v, d.pourquoi[v]]); });
    if (r.langue && r.langue.length && !r.langue.includes("toutes") && !inter(r.langue, d.langues).length) pts -= 6;
    if (r.loin === "europe" && d.loin) pts -= 8;
    if (r.loin === "loin") pts += d.loin ? 2 : -6;
    if (r.visa === "non" && d.visa) pts -= 8;
    return { slug, d, pts: pts + lien(slug), why };
  }).sort((a, b) => b.pts - a.pts || a.slug.localeCompare(b.slug));
}

/* ---------- réponses dans l'adresse (#p=etranger&aime=creer.ecrire) : rien n'est envoyé au site ---------- */
export function encode(r) {
  const h = new URLSearchParams();
  for (const q of steps(r)) if (answered(q, r)) h.set(q.id, Array.isArray(r[q.id]) ? r[q.id].join(".") || "0" : r[q.id] || "0");
  return h.toString();
}
// Une valeur inconnue est ignorée : un lien abîmé ne casse jamais la page.
export function decode(hash, { pays = [] } = {}) {
  const h = new URLSearchParams(String(hash || "").replace(/^#/, ""));
  const r = {};
  for (const q of QUESTIONS) {
    if (!h.has(q.id) || (q.si && !q.si(r))) continue;
    const raw = h.get(q.id);
    const ok = q.type === "pays" ? pays : q.type === "metier" ? [...jobsFor({ ...r, etudes: "" }).map((m) => m.id), "autre"] : q.opts.map((o) => o[0]);
    if (q.type === "rang" || q.type === "plusieurs") {
      const L = [...new Set(raw.split("."))].filter((v) => ok.includes(v)).slice(0, q.max);
      if (L.length) r[q.id] = L;
      else if (raw === "0" && q.vide) r[q.id] = none();
    } else if (raw === "0" && (q.milieu || ok.includes(""))) r[q.id] = q.milieu ? "0" : "";
    else if (ok.includes(raw)) r[q.id] = raw;
  }
  return r;
}
export const none = () => Object.assign([], { vide: true });

/* ---------- affichage d'une question (la première est aussi écrite dans la page au build) ---------- */
const E = (s) => String(s).replace(/&(?!nbsp;|amp;)/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;").replace(/ ([:;?!»])/g, "&nbsp;$1");
export function questionHTML(q, r, { n = 1, total = 0, pays = [] } = {}) {
  const v = r[q.id];
  const on = (x) => (Array.isArray(v) ? v.includes(x) : v === x);
  const btn = (x, cls, inner) => `<button class="${cls}" type="button" data-o="${E(x)}" aria-pressed="${on(x)}">${inner}</button>`;
  const multi = q.type === "rang" || q.type === "plusieurs";
  const tile = (o) => btn(o[0], `oq-tile${o[2] ? "" : " oq-tile--t"}`, `${o[2] ? OIC[o[2]] : ""}<span><b>${E(o[1])}</b>${q.id === "region" && o[3] ? `<small>${E(o[3])}</small>` : ""}</span>${multi ? `<i class="oq-n" aria-hidden="true"></i>` : ""}`);
  let body;
  if (q.type === "cartes") body = `<div class="oq-cards">${q.opts.map((o) => btn(o[0], "oq-card", `<img src="/assets/img/photos/${o[2]}-640.webp" alt="" width="640" height="427" decoding="async"><span><small>${E(o[3])}</small><b>${E(o[1])}</b></span>`)).join("")}</div>`;
  else if (q.type === "duel") body = `<div class="oq-duel">${q.opts.map((o) => btn(o[0], "oq-side", `${o[2] ? OIC[o[2]] : `<span class="lv lv--${E(o[0])}">${E(o[0])}</span>`}<b>${E(o[1])}</b>${q.id === "niveau" ? `<small>${E(o[3])}</small>` : ""}`)).join("")}</div>${q.milieu ? btn("0", "oq-mid", E(q.milieu)) : ""}`;
  else if (q.type === "pays") body = `<div class="oq-pays">${pays.map((c) => btn(c.slug, "oq-pay", `${c.photo ? `<img src="/assets/img/photos/${c.photo}-640.webp" alt="" width="640" height="427" loading="lazy" decoding="async">` : ""}<span><i class="mono">${E(c.iso)}</i><b>${E(c.nom)}</b></span>`)).join("")}</div><p class="oq-aide">Ton pays n'y est pas ? Personne ne l'a encore raconté ici : choisis le plus proche, les métiers proposés ne changent pas.</p>`;
  else if (q.type === "metier") body = `<div class="oq-chips">${jobsFor({ ...r, etudes: "" }).map((m) => btn(m.id, "oq-tile oq-tile--s", `${OIC[m.ic]}<span><b>${E(m.nom)}</b></span>`)).join("")}${btn("autre", "oq-tile oq-tile--s", `${OIC.boussole}<span><b>Pas dans la liste</b></span>`)}</div>`;
  else body = `<div class="oq-grid${q.serre || (multi && !q.opts[0][2]) ? " oq-grid--t" : ""}">${q.opts.map(tile).join("")}</div>`;
  const aide = q.type === "rang" ? "Clique dans l'ordre : d'abord ce qui compte le plus. Trois choix au maximum." : q.aide;
  return `<p class="oq-k mono">Question ${n}${total ? ` sur ${total}` : ""}</p>
<h2 class="oq-q" tabindex="-1">${E(q.q)}</h2>
${aide ? `<p class="oq-aide">${E(aide)}</p>` : ""}${body}`;
}
