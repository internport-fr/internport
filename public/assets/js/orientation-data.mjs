// Test « Quel stage choisir ? » (/quel-stage-choisir) : questions, métiers, destinations et calcul.
// La liste des métiers est dans orientation-metiers.mjs.
// Aucun accès à la page ici : utilisé par le navigateur (orientation.mjs), par le build (src/orientation.mjs)
// et par le contrôle `node scripts/test-orientation.mjs`.
//
// Le calcul est simple et explicable : chaque réponse ajoute ou retire des points, et chaque résultat
// affiche les réponses qui l'ont fait monter. Jamais de pourcentage de « compatibilité » : il ne voudrait rien dire.

import { METIERS, FAMILLES } from "./orientation-metiers.mjs";
export { METIERS, FAMILLES };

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
  route: '<path d="M8 3.5 4.5 20.5M16 3.5l3.5 17M12 4v2.5M12 10.5v3M12 17.5v3"/>',
  train: '<rect x="6" y="3.5" width="12" height="13.5" rx="3"/><path d="M6 11.5h12M9 20.5l1.5-3.5M15 20.5 13.5 17M9.5 14.2h.1M14.5 14.2h.1"/>',
  vague: '<path d="M2.5 9.5c2.4-2 4.7-2 7.1 0s4.7 2 7.1 0c1.6-1.3 3.2-1.8 4.8-1.3M2.5 15.5c2.4-2 4.7-2 7.1 0s4.7 2 7.1 0c1.6-1.3 3.2-1.8 4.8-1.3"/>',
  hasard: '<rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="M8.5 8.5h.1M15.5 8.5h.1M12 12h.1M8.5 15.5h.1M15.5 15.5h.1" stroke-width="2.6"/>',
  oui: '<circle cx="12" cy="12" r="8.5"/><path d="m8 12.5 2.7 2.7L16 9.5"/>',
  boussole: '<circle cx="12" cy="12" r="8.5"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  cle: '<circle cx="8" cy="15.5" r="4"/><path d="m11 12.5 8-8M16 7.5l2.5 2.5M13.5 10l2 2"/>',
  calendrier: '<rect x="4" y="5.5" width="16" height="15" rx="2.5"/><path d="M4 10.5h16M8.5 3.5v4M15.5 3.5v4M8.5 15l2.3 2.2 4.4-4.2"/>',
  livre: '<path d="M12 6.5C10 5 7 4.5 3.5 5v13.5C7 18 10 18.5 12 20c2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5V20"/>',
  loupe: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>',
  bouclier: '<path d="M12 3.5 5 6v5.5c0 4.5 2.8 7.5 7 9 4.2-1.5 7-4.5 7-9V6zM9 12l2.2 2.2L15.2 10"/>',
  telephone: '<path d="M7.5 4 5 5.5c-.8 6 7.5 14.3 13.5 13.5L20 16.5l-4-2.7-2 1.5c-2-.9-4.4-3.3-5.3-5.3l1.5-2z"/>',
  fusee: '<path d="M12 3.5c3 2.2 4.3 5.5 4 9.5l-1.5 2.5h-5L8 13c-.3-4 1-7.3 4-9.5zM8 11.5 5 14.5V18l3.5-1.5M16 11.5l3 3V18l-3.5-1.5M12 18v3"/><circle cx="12" cy="9.5" r="1.5"/>',
  balance: '<path d="M12 4v16M8 20h8M5 7h14M5 7l-2.5 6.5h5zM19 7l-2.5 6.5h5z"/>',
  manette: '<path d="M7.5 7.5h9a4 4 0 0 1 4 3.5l.8 4.5a2.4 2.4 0 0 1-4.2 2L15 15H9l-2.1 2.5a2.4 2.4 0 0 1-4.2-2L3.5 11a4 4 0 0 1 4-3.5zM8.5 9.8v3M7 11.3h3M15.5 10.3h.1M17.5 12.3h.1"/>',
  engrenage: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="6.3"/><path d="M12 3v2.7M12 18.3V21M3 12h2.7M18.3 12H21M5.6 5.6l2 2M16.4 16.4l2 2M18.4 5.6l-2 2M7.6 16.4l-2 2"/>',
  usine: '<path d="M3.5 20.5V10l5.5 3.5V10l5.5 3.5V4h4l2 16.5zM7.5 17h2M12.5 17h2"/>',
  avion: '<path d="M20.5 3.5c-1.5-.7-3 .3-4 1.3L13.5 8 5.5 5.7 4 7.2l6.5 3.8-3 3.2-2.5-.4-1.3 1.3 3.2 1.9 1.9 3.3 1.3-1.3-.4-2.5 3.2-3 3.8 6.5 1.5-1.5L16 10.5l3.2-3c1-1 2-2.5 1.3-4z"/>',
  carton: '<path d="M12 3.5 4 7.5v9l8 4 8-4v-9zM4 7.5l8 4 8-4M12 11.5v9M8 5.5l8 4"/>',
  marteau: '<path d="m4 20 8.5-9.5M9.5 5.5 13 4l6 5.5-2.5 3-2-1.7-1.5 1.7-2.5-2.3 1.3-1.6z"/>',
  volant: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2"/><path d="M3.7 10.5c2.8-.8 5.5-1 8.3-1s5.5.2 8.3 1M11 13.8l-1.5 6.3M13 13.8l1.5 6.3"/>',
  regle: '<path d="M4 20.5V5l15.5 15.5zM8 16.5v-3.5l3.5 3.5zM4 9h2M4 12.5h1.5"/>',
  canape: '<path d="M5.5 11V8a2.5 2.5 0 0 1 2.5-2.5h8A2.5 2.5 0 0 1 18.5 8v3M3 12.5a2 2 0 0 1 4 0V14h10v-1.5a2 2 0 0 1 4 0V18H3zM5.5 18v2M18.5 18v2"/>',
  tasse: '<path d="M4.5 9.5h12v5a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5zM16.5 11h1.5a2.5 2.5 0 0 1 0 5h-1.8M8 3.5c-1 1.3 1 2.2 0 3.5M12.5 3.5c-1 1.3 1 2.2 0 3.5"/>',
  gateau: '<path d="M4 20h16M5.5 20v-7.5h13V20M5.5 15.5c1.6 1.5 2.7 1.5 4.3 0 1.6 1.5 2.8 1.5 4.4 0 1.6 1.5 2.7 1.5 4.3 0M12 12.5v-4M12 6.5c-1.3-1-.7-2 0-3 .7 1 1.3 2 0 3z"/>',
  ciseaux: '<circle cx="6.5" cy="6.5" r="2.5"/><circle cx="6.5" cy="17.5" r="2.5"/><path d="M8.6 8 20 17M8.6 16 20 7"/>',
  gemme: '<path d="M7 4.5h10l4 5.5-9 10L3 10zM3 10h18M9 10l3 10 3-10-3-5.5z"/>',
  note: '<circle cx="7" cy="17.5" r="2.5"/><circle cx="17" cy="15.5" r="2.5"/><path d="M9.5 17.5V6.5l10-2v11M9.5 10l10-2"/>',
  masque: '<path d="M4.5 5c5 1.5 10 1.5 15 0v6.5c0 4.5-3.5 8-7.5 8s-7.5-3.5-7.5-8zM8 10.3h2.2M13.8 10.3H16M8.8 14c1.9 1.8 4.5 1.8 6.4 0"/>',
  colonne: '<path d="M3.5 9 12 4l8.5 5zM3.5 20h17M6 9v8M10 9v8M14 9v8M18 9v8M5 17h14"/>',
  tete: '<path d="M9.5 20.5V17H8a2 2 0 0 1-2-2v-2l-1.8-.8L6 9a6.3 6.3 0 1 1 11 5c-.8 1-1.5 2-1.5 3.5v3M10 9.5c0-2 3.3-2 3.3 0 0 1.3-1.6 1.3-1.6 2.7"/>',
  patte: '<path d="M12 12c-2.5 0-5 2.8-5 5.2 0 2.8 2.8 2.3 5 2.3s5 .5 5-2.3C17 14.8 14.5 12 12 12z"/><ellipse cx="5.5" cy="11" rx="1.6" ry="2"/><ellipse cx="9.3" cy="6.5" rx="1.7" ry="2.2"/><ellipse cx="14.7" cy="6.5" rx="1.7" ry="2.2"/><ellipse cx="18.5" cy="11" rx="1.6" ry="2"/>',
  fleur: '<circle cx="12" cy="8.5" r="2"/><path d="M12 6.5c-2.5-4 2.5-4 0 0zM14 8c4-2.5 4 2.5 0 1M10 8c-4-2.5-4 2.5 0 1M11 10.3c-3.5 3-.2 4.2 1 .2 1.2 4 4.5 2.8 1-.2M12 13.5v7M12 18c1-2 2.7-2.7 4.5-2.5"/>',
}).map(([k, d]) => [k, svg(d)]));

/* ---------- réponses possibles : [valeur, libellé, icône, mot repris dans « Ce qui colle avec toi »] ---------- */
const AIME = [
  ["convaincre", "Convaincre, vendre", "bulle"], ["ecrire", "Écrire, raconter", "plume"], ["creer", "Dessiner, créer", "palette"],
  ["organiser", "Organiser", "liste"], ["chiffres", "Compter, analyser", "graph"], ["tech", "Coder, bidouiller", "code"],
  ["aider", "Aider, accueillir", "coeur"], ["cuisiner", "Cuisiner", "toque"], ["fabriquer", "Fabriquer, réparer", "outil"],
  ["bouger", "Bouger, faire du sport", "ballon"], ["nature", "La nature, les animaux", "feuille"], ["chercher", "Chercher, comprendre", "loupe"],
];
// Une seule question pour le lieu, le rythme, le contact et l'autonomie : une journée type dit tout cela d'un coup.
const JOUR = [
  ["client", "Face à des clients : accueillir, conseiller", "boutique", "Voir des clients"],
  ["groupe", "Devant un groupe : animer, expliquer", "ecole", "Animer un groupe"],
  ["soutien", "Avec quelqu'un qui a besoin de moi", "coeur", "Accompagner quelqu'un"],
  ["projet", "En équipe, pour lancer un projet", "gens", "Un projet en équipe"],
  ["dossier", "Au calme, concentré sur un dossier", "calme", "Travailler au calme"],
  ["creation", "Sur mon écran, à créer quelque chose", "bureau", "Créer sur écran"],
  ["mains", "Dans un atelier ou une cuisine, avec mes mains", "marteau", "Travailler de tes mains"],
  ["labo", "À faire des tests et des mesures", "fiole", "Tester, mesurer"],
  ["dehors", "Dehors, par tous les temps", "arbre", "Être dehors"],
  ["route", "Jamais au même endroit, toujours en route", "route", "Changer d'endroit"],
  ["scene", "En coulisses, sur un tournage ou une scène", "scene", "Les coulisses"],
  ["urgence", "Dans l'action, quand ça va vite", "eclair", "L'action"],
];
const EVITE = [
  ["chiffres", "Les tableaux de chiffres", "graph"], ["vendre", "Devoir vendre", "bulle"], ["ecran", "Rester sur un écran", "bureau"], ["public", "Parler devant un groupe", "gens"],
  ["debout", "Rester debout longtemps", "marche"], ["horaires", "Les soirs et les week-ends", "calendrier"], ["sang", "Le sang, les soins", "soin"], ["salir", "Me salir", "outil"],
];
const ENVIES = [
  ["anglais", "Progresser en anglais", "langue"], ["espagnol", "Parler espagnol", "bulle"], ["soleil", "Du soleil et la mer", "soleil"], ["ville", "Une grande ville", "ville"], ["nature", "De grands espaces", "montagne"],
  ["cout", "Dépenser moins", "pieces"], ["paye", "Être payé", "billet"], ["depays", "Changer de monde", "globe"], ["proche", "Rentrer facilement", "train"],
];
const ETUDES = [
  ["commerce", "Commerce, gestion"], ["com", "Communication, marketing"], ["finance", "Comptabilité, finance"], ["droit", "Droit, science politique"],
  ["info", "Informatique"], ["ingenieur", "Ingénieur, industrie"], ["btp", "Bâtiment, architecture"], ["sciences", "Sciences, environnement"],
  ["sante", "Santé"], ["social", "Social, enseignement"], ["shs", "Psychologie, histoire, sociologie"], ["sport", "Sport"],
  ["lettres", "Langues, lettres, journalisme"], ["art", "Art, design, mode"], ["culture", "Audiovisuel, spectacle"], ["tourisme", "Tourisme, hôtellerie, restauration"],
  ["transport", "Logistique, transport"], ["agri", "Agriculture, agroalimentaire"], ["", "Autre chose"],
];

/* Classes : la 3e prépa-métiers et la 2de pro ont une filière en tête, les autres partent de leurs matières.
   Matières : [valeur, libellé, classes où tout le monde l'a, classes où c'est une option, matières des métiers touchées].
   Sources relevées le 27/12/2026 : education.gouv.fr (horaires du collège, enseignements de 2de GT, familles de métiers), Onisep (options de 2de, 22/12/2025 ; 3e prépa-métiers). */
export const NIVEAUX = {
  "3e": { court: "3e", nom: "3e", type: "Stage d'observation" }, "3pm": { court: "3e", nom: "3e prépa-métiers", type: "Stage d'observation", pro: true },
  "2de": { court: "2de", nom: "2de générale et technologique", type: "Stage d'observation" }, "2pro": { court: "2de", nom: "2de professionnelle", type: "Stage en entreprise", pro: true },
};
export const pro = (r) => !!(NIVEAUX[r.niveau] || {}).pro;
const MATIERES = [
  ["francais", "Français", "3e 2de", "", "francais"], ["maths", "Maths", "3e 2de", "", "maths"], ["histoire", "Histoire-géo, EMC", "3e 2de", "", "histoire"], ["langues", "Langues vivantes", "3e 2de", "", "langues"],
  ["ses", "SES (économie)", "2de", "", "eco"], ["svt", "SVT", "3e 2de", "", "svt"], ["physique", "Physique-chimie", "3e 2de", "", "physique"], ["techno", "Technologie", "3e", "", "techno info"], ["snt", "SNT (numérique)", "2de", "", "info"],
  ["arts", "Arts plastiques", "3e", "2de", "arts"], ["musique", "Musique", "3e", "2de", "musique"], ["eps", "Sport (EPS)", "3e 2de", "", "eps"],
  ["latin", "Latin, grec", "", "3e 2de", "histoire francais"], ["scene", "Théâtre, cinéma, danse, cirque", "", "2de", "arts francais"], ["lsf", "Langue des signes", "", "2de", "langues sante"],
  ["gestion", "Management et gestion", "", "2de", "eco"], ["santesoc", "Santé et social", "", "2de", "sante"], ["si", "Sciences de l'ingénieur, innovation", "", "2de", "techno physique"], ["biolabo", "Laboratoire, biotechnologies", "", "2de", "physique svt"],
  ["design", "Création et culture-design", "", "2de", "arts techno"], ["agro", "Agronomie, écologie, équitation", "", "2de", "nature svt"], ["hotellerie", "Hôtellerie-restauration (STHR)", "", "2de", "cuisine langues"],
].map(([v, nom, base, opt, tags]) => { const o = [v, nom]; o.base = base.split(" "); o.option = opt.split(" "); o.tags = tags.split(" ").filter(Boolean); return o; });
// Les 14 familles de métiers de la 2de professionnelle, puis les principales filières hors famille.
const FILIERES = [
  ["btp", "Bâtiment, travaux publics", "casque"], ["etudesbat", "Plans et études du bâtiment", "regle"], ["bois", "Menuiserie, agencement, meubles", "marteau"], ["elec", "Électricité, énergie, numérique", "eclair"],
  ["vehicules", "Réparation de véhicules et d'engins", "volant"], ["machines", "Pilotage et maintenance de machines", "engrenage"], ["usinage", "Mécanique, métal, usinage", "usine"], ["aero", "Aéronautique", "avion"],
  ["hotel", "Cuisine et service en salle", "toque"], ["alim", "Boulangerie, boucherie, pâtisserie", "gateau"], ["client", "Vente et accueil", "boutique"], ["gestion", "Gestion, transport, logistique", "carton"],
  ["graph", "Imprimerie, communication visuelle", "palette"], ["beaute", "Coiffure, esthétique", "ciseaux"], ["soin", "Soins, aide à la personne, enfance", "soin"], ["mode", "Couture, métiers d'art", "gemme"],
  ["agri", "Nature, animaux, agriculture", "feuille"], ["secu", "Métiers de la sécurité", "bouclier"], ["", "Autre, ou je ne sais pas encore", "boussole"],
];

/* ---------- questions ----------
   type : cartes (photos) · classes (billets colorés) · choix (une réponse ; `large` : grandes lignes) · rang (jusqu'à `max`, dans l'ordre)
          · plusieurs (jusqu'à `max`) · pays et metier (listes remplies au build).
   si : la question n'est posée que si la fonction répond oui · filtre : réponses proposées selon le parcours.
   Avant d'ajouter une question, chercher si une réponse existante peut donner l'information : dix écrans au maximum. */
const ETU = (r) => r.p !== "eleve";
const VOYAGE = (r) => (r.p === "etranger" && r.spays && r.spays !== "oui") || r.p === "hesite";
const CHERCHE = (r) => r.p === "eleve" || r.smetier === "non" || r.metier === "autre";
export const QUESTIONS = [
  { id: "p", type: "cartes", q: "Tu cherches quoi ?", opts: [
    ["france", "Un stage en France", "fr-pays-basque", "Études supérieures"], ["etranger", "Un stage à l'étranger", "australie", "Études supérieures"],
    ["eleve", "Un stage de 3e ou de 2de", "eleves-atelier", "Collège, lycée"], ["hesite", "France ou étranger, j'hésite", "sac-a-dos", "On t'aide à trancher"]] },
  { id: "niveau", type: "classes", si: (r) => r.p === "eleve", q: "Tu es en quelle classe ?", opts: [
    ["3e", "3e générale", "", "Une semaine d'observation"], ["3pm", "3e prépa-métiers ou Segpa", "", "Plusieurs stages dans l'année"],
    ["2de", "2de générale et technologique", "", "Deux semaines en juin"], ["2pro", "2de professionnelle ou CAP", "", "Des stages liés à ta filière"]] },

  // Destination
  { id: "spays", type: "choix", large: true, si: (r) => r.p === "etranger", q: "Tu sais déjà où partir ?", opts: [
    ["oui", "Oui, j'ai mon pays", "oui"], ["europe", "En Europe, sans savoir où", "train", "En Europe"], ["loin", "À l'autre bout du monde", "globe", "Loin de l'Europe"], ["egal", "Aucune idée, propose-moi", "boussole"]] },
  { id: "pays", type: "pays", si: (r) => r.p === "etranger" && r.spays === "oui", q: "Quel pays ?" },
  { id: "envies", type: "rang", max: 3, si: VOYAGE, q: "Qu'est-ce qui compte le plus dans ta destination ?", opts: ENVIES },
  { id: "bloque", type: "plusieurs", max: 5, vide: "Rien ne me bloque", si: VOYAGE, q: "Qu'est-ce qui te bloquerait ?", aide: "Choisis tout ce qui te ferait renoncer.", filtre: (r, o) => o[0] !== "loin" || r.p === "hesite", opts: [
    ["visa", "Demander un visa des mois avant", "liste"], ["langue", "Ne pas pouvoir travailler en français", "langue"], ["loyer", "Un logement rare ou très cher", "cle"], ["gratuit", "Ne pas être payé", "billet"], ["loin", "Partir hors d'Europe", "avion"]] },
  { id: "region", type: "choix", si: (r) => r.p === "france", q: "Tu te vois où, en France ?", aide: "Stagavis connaît surtout le Sud-Ouest pour l'instant.", opts: [
    ["pays-basque", "Océan et villages basques", "vague", "Pays basque"], ["landes", "Forêt, plages et surf", "arbre", "Landes"], ["bearn-bigorre", "Au pied des Pyrénées", "montagne", "Béarn et Bigorre"], ["gironde", "Une grande ville", "ville", "Bordeaux et Gironde"], ["ailleurs", "Ailleurs en France", "train"], ["egal", "Peu importe", "hasard"]] },

  // Métier
  { id: "smetier", type: "choix", large: true, si: ETU, q: "Tu sais déjà dans quel métier ?", opts: [["oui", "Oui, j'ai mon idée", "oui"], ["non", "Non, aide-moi à trouver", "boussole"]] },
  { id: "metier", type: "metier", si: (r) => ETU(r) && r.smetier === "oui", q: "Lequel s'en rapproche le plus ?" },
  { id: "etudes", type: "choix", serre: true, si: (r) => ETU(r) && CHERCHE(r), q: "Tu étudies quoi ?", opts: ETUDES },
  { id: "filiere", type: "choix", serre: true, si: (r) => r.p === "eleve" && pro(r), q: "Quelle filière ?", aide: "La tienne, ou celle qui t'attire.", opts: FILIERES },
  { id: "matieres", type: "plusieurs", max: 3, vide: "Aucune, franchement", si: (r) => r.p === "eleve" && !pro(r), q: "Tes matières préférées ?", aide: "Trois au maximum.", filtre: (r, o) => o.base.includes(r.niveau) || o.option.includes(r.niveau), option: (r, o) => o.option.includes(r.niveau), opts: MATIERES },
  { id: "aime", type: "rang", max: 3, si: CHERCHE, q: "Qu'est-ce que tu aimes faire ?", opts: AIME },
  { id: "jour", type: "rang", max: 2, si: CHERCHE, q: "Quelle journée te ressemble ?", aide: "Une ou deux, celle qui te plaît le plus en premier.", opts: JOUR },
  { id: "evite", type: "plusieurs", max: 3, vide: "Rien ne me dérange", si: CHERCHE, q: "Et ce que tu ne veux surtout pas ?", opts: EVITE },
];
export const steps = (r) => QUESTIONS.filter((q) => !q.si || q.si(r));
export const optsFor = (q, r) => (q.opts || []).filter((o) => !q.filtre || q.filtre(r, o));
export const answered = (q, r) => (Array.isArray(r[q.id]) ? r[q.id].length > 0 || (!!q.vide && r[q.id].vide === true) : r[q.id] != null);
export const nextStep = (r) => steps(r).find((q) => !answered(q, r)) || null;
export const optOf = (id, v) => { const q = QUESTIONS.find((x) => x.id === id); return ((q && q.opts) || []).find((o) => o[0] === v) || null; };
export const jobsFor = (r) => METIERS.filter((m) => (r.p === "eleve" ? m.pour !== "etu" : m.pour !== "eleve") && !(r.p !== "eleve" && m.seul && !m.seul.includes(r.etudes)));

/* ---------- destinations ----------
   Poids de 0 à 1 par envie. `pourquoi` : la phrase montrée quand l'envie a été choisie (règles : src/data/visas.mjs ; villes : src/data/context.mjs ;
   prix : Eurostat, niveau des prix de la consommation des ménages, 2024 : Portugal 87, Espagne 91, Malte 92, France 111, UE = 100).
   Une destination n'est proposée que si le site a une page pour elle (au moins un témoignage). Norvège / Groenland : une seule expédition, non proposée. */
const EURO = "Les prix y sont plus bas qu'en France, selon Eurostat (2024).";
export const DESTS = {
  "france": { langues: ["fr"], visa: false, loin: false, w: { proche: 1, paye: .8, cout: .4, ville: .4, nature: .5, soleil: .2 }, pourquoi: { proche: "Tu restes à quelques heures de chez toi.", paye: "Gratification obligatoire dès que le stage dépasse deux mois.", cout: "Pas de billet d'avion, et parfois pas de deuxième loyer.", ville: "Bordeaux, par exemple, avec des TGV vers Paris en un peu plus de deux heures.", nature: "Entre l'océan et les Pyrénées, dans le Sud-Ouest.", soleil: "La côte basque et les Landes." }, savoir: "Convention de stage obligatoire, comme partout." },
  "belgique": { langues: ["fr"], visa: false, loin: false, w: { proche: 1, ville: .7, anglais: .2 }, pourquoi: { proche: "Bruxelles est à environ 1 h 30 de Paris en train.", ville: "Bruxelles, capitale très internationale.", anglais: "Beaucoup d'équipes internationales à Bruxelles." }, savoir: "Pas de visa. Pense à te déclarer à la commune en arrivant." },
  "luxembourg": { cher: true, langues: ["fr"], visa: false, loin: false, w: { proche: .8, paye: 1, ville: .3, anglais: .2 }, pourquoi: { proche: "Juste de l'autre côté de la frontière.", paye: "Un stage obligatoire d'au moins 4 semaines y est payé, sauf exception prévue par ton école.", ville: "Un grand centre de la finance et des institutions européennes.", anglais: "Un pays où l'on passe d'une langue à l'autre." }, savoir: "Loyers parmi les plus élevés d'Europe : beaucoup vivent côté français." },
  "pays-bas": { cher: true, langues: ["en"], visa: false, loin: false, w: { anglais: .8, ville: .8, proche: .7 }, pourquoi: { anglais: "L'anglais est parlé partout au travail.", ville: "Amsterdam, Rotterdam ou La Haye.", proche: "Un pays voisin de la Belgique, facile à rejoindre." }, savoir: "Pas de visa, mais logement rare et cher : cherche plusieurs mois avant." },
  "irlande": { cher: true, langues: ["en"], visa: false, loin: false, w: { anglais: 1, nature: .8, paye: .9, ville: .4, proche: .3 }, pourquoi: { anglais: "Un pays anglophone de l'Union européenne.", nature: "La campagne et la côte ne sont jamais loin.", paye: "Un stage y est en principe payé au salaire minimum : à confirmer avec l'entreprise.", ville: "Dublin et Cork, où sont installées de nombreuses entreprises de la tech.", proche: "Un vol direct depuis plusieurs villes françaises." }, savoir: "Pas de visa. Forte crise du logement : anticipe." },
  "malte": { langues: ["en"], visa: false, loin: false, w: { anglais: .9, soleil: 1, cout: .5, proche: .3 }, pourquoi: { anglais: "L'anglais y est langue officielle, avec le maltais.", soleil: "Un archipel de la Méditerranée.", cout: EURO, proche: "L'Europe, l'euro, et un vol court." }, savoir: "Pas de visa. Les colocations sont courantes autour de Sliema et de St Julian's." },
  "espagne": { langues: ["es"], visa: false, loin: false, w: { espagnol: 1, soleil: .9, ville: .7, cout: .5, proche: .8 }, pourquoi: { espagnol: "Tu le parles toute la journée, au travail comme dehors.", soleil: "Deux façades, Atlantique et Méditerranée.", ville: "Madrid, Barcelone, Valence ou Bilbao.", cout: EURO, proche: "Un pays voisin, à portée de route depuis le Sud-Ouest." }, savoir: "Pas de visa. Demande ton NIE, le numéro d'étranger, avant ou en arrivant." },
  "portugal": { langues: ["en"], visa: false, loin: false, w: { soleil: .8, cout: .7, nature: .5, ville: .4, anglais: .3 }, pourquoi: { soleil: "Une longue côte atlantique.", cout: EURO, nature: "Des plages, des collines, et tout reste assez proche.", ville: "Lisbonne et Porto.", anglais: "L'anglais sert dans les équipes internationales." }, savoir: "Pas de visa. Demande ton NIF, le numéro fiscal, dès le début." },
  "suede": { langues: ["en"], visa: false, loin: false, w: { nature: .9, anglais: .7, ville: .5, depays: .4 }, pourquoi: { nature: "Des lacs et des forêts, même autour de Stockholm.", anglais: "Beaucoup d'entreprises travaillent en anglais.", ville: "Stockholm, construite sur des îles.", depays: "Des nuits d'été très claires et des hivers très sombres." }, savoir: "Pays de l'Union européenne : pas de visa." },
  "royaume-uni": { cher: true, langues: ["en"], visa: true, loin: false, w: { anglais: 1, ville: 1, paye: .8, proche: .4 }, pourquoi: { anglais: "Tout se passe en anglais, du matin au soir.", ville: "Londres, à 2 h 20 de Paris en Eurostar.", paye: "Le visa de stage exige un poste payé au moins au salaire minimum.", proche: "Paris est à 2 h 20 en train depuis Londres." }, savoir: "Visa obligatoire depuis le Brexit, avec un sponsor agréé." },
  "canada": { langues: ["fr", "en"], visa: true, loin: true, w: { nature: 1, anglais: .6, ville: .6, depays: .6 }, pourquoi: { nature: "Le deuxième plus grand pays du monde.", anglais: "Un pays bilingue : tu peux commencer en français et progresser en anglais.", ville: "Montréal ou Toronto, très internationales.", depays: "L'Amérique du Nord, avec une porte d'entrée francophone." }, savoir: "Permis « Stage coop » à demander : le stage doit être exigé par ton cursus." },
  "etats-unis": { cher: true, langues: ["en"], visa: true, loin: true, w: { anglais: 1, ville: 1, depays: .8, nature: .5 }, pourquoi: { anglais: "Immersion totale en anglais.", ville: "San Francisco, New York et les autres.", depays: "Une autre façon de travailler.", nature: "Des déserts aux grands parcs." }, savoir: "Visa J-1 avec un sponsor : des mois de démarches, et un vrai budget." },
  "australie": { langues: ["en"], visa: true, loin: true, w: { anglais: 1, soleil: .9, nature: .9, depays: .9 }, pourquoi: { anglais: "Un pays anglophone, loin des Français.", soleil: "L'été en décembre, au bord de l'océan.", nature: "Océan, désert et forêts.", depays: "De l'autre côté du globe, avec les saisons inversées." }, savoir: "Visa qui autorise le travail obligatoire : l'eVisitor gratuit ne suffit pas." },
  "thailande": { gratuit: true, langues: ["en"], visa: true, loin: true, w: { cout: 1, depays: 1, soleil: 1, ville: .7, paye: -.6 }, pourquoi: { cout: "Le coût de la vie est bas par rapport à l'Europe.", depays: "Temples, marchés de rue et gratte-ciel.", soleil: "Un climat tropical et les plages du sud.", ville: "Bangkok, immense métropole." }, savoir: "Le visa de stage n'est pas le visa touriste : il faut une lettre de ton école et une de l'entreprise." },
  "indonesie": { gratuit: true, langues: ["en"], visa: true, loin: true, w: { depays: 1, soleil: 1, cout: .9, nature: .9, paye: -2 }, pourquoi: { depays: "Un archipel de plus de 17 000 îles.", soleil: "Un climat tropical, à Bali ou à Lombok.", cout: "Des logements abordables, souvent meublés.", nature: "Volcans, rizières et vagues." }, savoir: "Visa de stage obligatoire, et il interdit d'être payé sur place." },
  "emirats-arabes-unis": { langues: ["en"], visa: true, loin: true, w: { ville: .9, soleil: .9, depays: .7, anglais: .6 }, pourquoi: { ville: "Dubaï et ses tours.", soleil: "Du soleil presque tous les jours.", depays: "Des collègues venus du monde entier.", anglais: "L'anglais est la langue de travail courante." }, savoir: "L'entreprise doit obtenir ton permis de travail avant ton premier jour." },
  "nouvelle-caledonie": { langues: ["fr"], visa: false, loin: true, w: { soleil: 1, nature: 1, depays: 1 }, pourquoi: { soleil: "Un lagon, toute l'année.", nature: "Récifs, montagnes et mangroves.", depays: "Le Pacifique, sans changer de langue." }, savoir: "Aucun visa pour un Français, mais des démarches de santé avec la CAFAT." },
};

/* ---------- calcul ---------- */
const RANG = [5, 3.5, 2];
const inter = (a, b) => (a || []).filter((v) => (b || []).includes(v));
const label = (id, v) => { const o = optOf(id, v); return o ? o[3] || o[1] : v; };
const tagsOf = (v) => (MATIERES.find((o) => o[0] === v) || { tags: [] }).tags;

export function scoreJob(m, r) {
  let pts = 0;
  const why = []; // [poids, texte]
  const add = (n, txt) => { pts += n; if (n > 1 && txt) why.push([n, txt]); };
  (r.aime || []).forEach((v, i) => add(RANG[i] * (m.aime[v] || 0), (m.aime[v] || 0) >= .4 ? label("aime", v) : ""));
  // Journée type : la plus typique du métier compte plus, et le premier choix plus que le second.
  (r.jour || []).forEach((v, i) => { const k = m.jour.indexOf(v); add(k < 0 ? (i ? -.5 : -1.5) : (k ? 3 : 4.5) * (i ? .7 : 1), label("jour", v)); });
  if (r.p !== "eleve" && r.etudes) { const ok = m.etudes.includes(r.etudes); add(!ok ? -1.5 : m.etudes[0] === r.etudes ? 4.5 : 3, ok ? "Ta formation" : ""); }
  if (r.filiere) { const ok = m.fil.includes(r.filiere); const n = m.fil[0] === r.filiere ? 6 : 4; add(ok ? n : -3, ok ? "Ta filière" : ""); }
  (r.matieres || []).forEach((v) => { const n = inter(tagsOf(v), m.mat).length; if (n) add(n > 1 ? 2.2 : 1.6, label("matieres", v)); });
  pts -= 5 * inter(r.evite, m.evite).length;
  return { m, pts, why: why.sort((a, b) => b[0] - a[0]).map((w) => w[1]).slice(0, 4) };
}
// Classement varié : un métier de la même famille qu'un métier déjà retenu perd un peu de points, pour ne pas proposer trois fois la même chose.
export function rankJobs(r) {
  const rest = jobsFor(r).map((m) => scoreJob(m, r)).sort((a, b) => b.pts - a.pts || a.m.nom.localeCompare(b.m.nom, "fr"));
  const out = [], vus = {};
  while (rest.length) {
    let k = 0, best = -Infinity;
    rest.forEach((j, i) => { const p = j.pts - 1.2 * Math.min(vus[j.m.fam] || 0, 3); if (p > best) { best = p; k = i; } });
    const [j] = rest.splice(k, 1);
    vus[j.m.fam] = (vus[j.m.fam] || 0) + 1;
    out.push(j);
  }
  return out;
}

// Métiers proches d'un métier déjà choisi : mêmes goûts, mêmes lieux, mêmes formations.
export function nearJobs(id, r) {
  const a = METIERS.find((m) => m.id === id);
  if (!a) return [];
  const sim = (b) => Object.keys(a.aime).reduce((n, k) => n + a.aime[k] * (b.aime[k] || 0), 0) * 2 + inter(a.etudes, b.etudes).length * .5 + inter(a.jour, b.jour).length * .8 + (a.fam === b.fam ? .6 : 0);
  return jobsFor(r).filter((m) => m !== a).map((m) => ({ m, pts: sim(m), why: Object.keys(a.aime).filter((k) => (m.aime[k] || 0) >= .4).map((k) => label("aime", k)).slice(0, 3) })).sort((x, y) => y.pts - x.pts);
}

// slugs : pays qui ont une page · lien(slug) : bonus si un témoignage du pays correspond aux métiers trouvés.
export function rankDests(r, slugs, lien = () => 0) {
  return slugs.filter((s) => DESTS[s] && (s !== "france" || r.p === "hesite")).map((slug) => {
    const d = DESTS[slug];
    let pts = 0;
    const why = [];
    (r.envies || []).forEach((v, i) => { const w = d.w[v] || 0; pts += RANG[i] * w; if (w >= .3 && d.pourquoi[v]) why.push([v, d.pourquoi[v]]); });
    const non = r.bloque || [];
    if (non.includes("visa") && d.visa) pts -= 8;
    if (non.includes("langue") && !d.langues.includes("fr")) pts -= 8;
    if (non.includes("loyer") && d.cher) pts -= 5;
    if (non.includes("gratuit") && d.gratuit) pts -= 6;
    if (non.includes("loin") && d.loin) pts -= 8;
    if (r.spays === "europe" && d.loin) pts -= 12;
    if (r.spays === "loin") pts += d.loin ? 2 : -12;
    if (!d.langues.some((l) => l !== "es") && !(r.envies || []).includes("espagnol")) pts -= 2; // on y travaille surtout en espagnol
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
    const ok = q.type === "pays" ? pays : q.type === "metier" ? [...jobsFor({ ...r, etudes: "sante" }).map((m) => m.id), "autre"] : optsFor(q, r).map((o) => o[0]);
    if (q.type === "rang" || q.type === "plusieurs") {
      const L = [...new Set(raw.split("."))].filter((v) => ok.includes(v)).slice(0, q.max);
      if (L.length) r[q.id] = L;
      else if (raw === "0" && q.vide) r[q.id] = none();
    } else if (raw === "0" && ok.includes("")) r[q.id] = "";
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
  const O = optsFor(q, r);
  let body;
  if (q.type === "cartes") body = `<div class="oq-cards">${O.map((o) => btn(o[0], "oq-card", `<img src="/assets/img/photos/${o[2]}-640.webp" alt="" width="640" height="427" decoding="async"><span><small>${E(o[3])}</small><b>${E(o[1])}</b></span>`)).join("")}</div>`;
  else if (q.type === "classes") body = `<div class="oq-classes">${O.map((o) => btn(o[0], `oq-classe oq-classe--${NIVEAUX[o[0]].court}`, `<i aria-hidden="true">${NIVEAUX[o[0]].court}</i><span><b>${E(o[1])}</b><small>${E(o[3])}</small></span>`)).join("")}</div>`;
  else if (q.type === "pays") body = `<div class="oq-pays">${pays.map((c) => btn(c.slug, "oq-pay", `${c.photo ? `<img src="/assets/img/photos/${c.photo}-640.webp" alt="" width="640" height="427" loading="lazy" decoding="async">` : ""}<span><i class="mono">${E(c.iso)}</i><b>${E(c.nom)}</b></span>`)).join("")}</div><p class="oq-aide">Ton pays n'y est pas ? Personne ne l'a encore raconté ici : choisis le plus proche, les métiers proposés ne changent pas.</p>`;
  else if (q.type === "metier") {
    const J = jobsFor({ ...r, etudes: "sante" });
    body = `<div class="oq-fams">${Object.entries(FAMILLES).map(([f, nom]) => { const L = J.filter((m) => m.fam === f); return L.length ? `<section><h3>${E(nom)}</h3><div class="oq-pills">${L.map((m) => btn(m.id, "oq-pill", E(m.nom))).join("")}</div></section>` : ""; }).join("")}<section><h3>Rien ne correspond ?</h3><div class="oq-pills">${btn("autre", "oq-pill", "Pas dans la liste, aide-moi")}</div></section></div>`;
  } else {
    const cls = q.large ? " oq-grid--l" : q.serre || (multi && !O[0][2]) ? " oq-grid--t" : [1, 2].includes(O.length % 4) ? " oq-grid--3" : ""; // pas de case isolée en fin de grille
    let opt = q.option ? O.filter((o) => q.option(r, o)) : [];
    if (opt.length < 3) opt = []; // une ou deux options (3e) : avec les autres
    const base = O.filter((o) => !opt.includes(o));
    body = `<div class="oq-grid${cls}">${base.map(tile).join("")}</div>${opt.length ? `<h3 class="oq-sub">Si tu as une option</h3><div class="oq-grid oq-grid--2${cls}">${opt.map(tile).join("")}</div>` : ""}`;
  }
  const aide = q.aide ? q.aide : q.type === "rang" ? "Clique dans l'ordre : d'abord ce qui compte le plus. Trois choix au maximum." : "";
  return `<p class="oq-k mono">Question ${n}${total ? ` sur ${total}` : ""}</p>
<h2 class="oq-q" tabindex="-1">${E(q.q)}</h2>
${aide ? `<p class="oq-aide">${E(aide)}</p>` : ""}${body}`;
}
