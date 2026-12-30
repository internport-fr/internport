// Réglages du site. Modifie ici, puis relance `npm run build`.
export const SITE = {
  name: "Stagavis",
  // Adresse publique du site, sans barre finale. À changer le jour où vous avez votre nom de domaine.
  url: (process.env.SITE_URL || "https://stagavis.fr").replace(/\/$/, ""),
  locale: "fr_FR",
  // Adresse de contact affichée (confidentialité, mentions légales). Laisse vide pour ne rien afficher.
  contactEmail: process.env.CONTACT_EMAIL || "contact@stagavis.fr",
  // Éditeurs et directeurs de la publication (mentions légales, confidentialité). La loi demande prénoms et noms.
  // Laisse vide pour afficher seulement « projet étudiant indépendant ».
  publisher: process.env.PUBLISHER || "Iban Saint Pierre et Yohanin Thirion",
  // Fondateurs : page « Notre histoire » et signature des guides (« Rédigé par … », photo, lien LinkedIn).
  // Un guide est relié à son auteur par le nom (champ author.name dans src/content/guides.mjs).
  // photo : /assets/img/team/{id}-192.webp (signature) et {id}-640.webp (portrait).
  founders: [
    { id: "iban", name: "Iban Saint Pierre", first: "Iban", role: "Cofondateur de Stagavis", linkedin: "https://www.linkedin.com/in/iban-saint-pierre-771301360/" },
    { id: "yohanin", name: "Yohanin Thirion", first: "Yohanin", role: "Cofondateur de Stagavis", linkedin: "https://www.linkedin.com/in/yohanin-thirion-3011292aa/" },
  ],
  // Réseaux (facultatif)
  instagram: "",
  linkedin: "https://www.linkedin.com/company/stagavis/",
  // Mesure d'audience sans cookie (Umami Cloud, offre gratuite). Colle ici l'identifiant du site
  // (Umami > Settings > Websites > Edit > Website ID) ou mets-le dans la variable UMAMI_ID de Vercel.
  // Tant qu'il est vide, aucun script n'est chargé.
  umamiId: process.env.UMAMI_ID || "",
  // Mesure d'audience de l'hébergeur (Vercel Web Analytics, sans cookie). Les chiffres apparaissent
  // dans Vercel > projet > Analytics, une fois l'outil activé avec le bouton « Enable ».
  // Désactivé le 12/12/2026 : l'outil n'est pas encore activé dans Vercel, le script répondait 404
  // (erreur dans la console, note « Bonnes pratiques » de PageSpeed en baisse). Remettre à true après « Enable ».
  vercelAnalytics: false,
};

// Photos (Unsplash, licence Unsplash), dimensions de l'original, auteur, description.
// Adresse d'une photo à une largeur donnée (640, 1200 ou 1800).
export function photoUrl(key, w, height) {
  const p = PHOTOS[key];
  if (p && p.remote) return `${p.remote}?auto=format&fit=crop&q=72&w=${w}&h=${height || Math.round((w * p.h) / p.w)}`;
  return `/assets/img/photos/${key}-${w}.webp`;
}
export const photoSrcset = (key) => [640, 1200, 1800].map((w) => `${photoUrl(key, w)} ${w}w`).join(", ");

export const PHOTOS = {
  "hero-ville": { w: 2400, h: 1800, by: "Feri & Tasos", alt: "Un voyageur contemple une grande ville depuis une colline" },
  "etudiants-discussion": { w: 2000, h: 1333, by: "Timur Shakerzianov", alt: "Trois étudiantes discutent autour d'une table en terrasse" },
  "cafe-recit": { w: 2000, h: 1333, by: "Julio Lopez", alt: "Deux jeunes femmes discutent à la table d'un café" },
  "equipe-table": { w: 2000, h: 1333, by: "CoWomen", alt: "Un groupe d'étudiantes travaille autour d'une grande table" },
  "sac-a-dos": { w: 2000, h: 2500, by: "Mika Baumeister", alt: "Un jeune homme avec un sac à dos marche dans une rue" },
  "france": { w: 2000, h: 1426, by: "Hans-Jürgen Weinhardt", alt: "Les façades colorées des quais de la Nive à Bayonne" },
  "belgique": { w: 2000, h: 1333, by: "Stephanie LeBlanc", alt: "Les maisons de la Grand-Place de Bruxelles" },
  "luxembourg": { w: 2000, h: 1333, by: "Marc Blue", alt: "Un tramway traverse le pont Adolphe à Luxembourg" },
  "pays-bas": { w: 2000, h: 1696, by: "Gaurav Jain", alt: "Des vélos garés sur un pont au-dessus d'un canal d'Amsterdam" },
  "irlande": { w: 2000, h: 1333, by: "Anne Laure P", alt: "Une église en pierre dans la campagne irlandaise" },
  "malte": { w: 2000, h: 1333, by: "Michail Tsapas", alt: "Une rue de La Valette et ses balcons en bois" },
  "norvege-groenland": { w: 2000, h: 1336, by: "Hubert Neufeld", alt: "Un navire d'expédition près d'un iceberg" },
  "canada": { w: 2000, h: 1571, by: "Sadia Afreen", alt: "Une rue pavée du Vieux-Montréal" },
  "etats-unis": { w: 2000, h: 3000, by: "clement proust", alt: "Un cable car monte une rue de San Francisco" },
  "thailande": { w: 2000, h: 2500, by: "Mentozs Sys", alt: "Les enseignes au néon de Yaowarat, à Bangkok, la nuit" },
  // Ces photos sont servies par images.unsplash.com (recadrées en 3:2), pas copiées dans le dépôt.
  "royaume-uni": { w: 2000, h: 1333, by: "Onur Kurt", alt: "Un bus rouge passe devant Big Ben, à Londres" },
  "espagne": { w: 2000, h: 2911, by: "Ionel Lagaillarde", alt: "Une rue étroite du vieux Pampelune, ses balcons et un clocher au loin" },
  "indonesie": { w: 2000, h: 3000, by: "Johnny Africa", alt: "Les montagnes de Sembalun sous le volcan Rinjani, à Lombok" },
  "fr-pays-basque": { w: 2000, h: 1333, by: "Tom Sekula", alt: "Des fanions colorés tendus entre les façades d'une rue de Bayonne" },
  "fr-landes": { w: 2000, h: 1124, by: "Raphaël Biscaldi", alt: "Vue aérienne des vagues sur la plage d'Hossegor" },
  "fr-bearn-bigorre": { w: 2000, h: 1022, by: "David Samacoïts-Etchegoin", alt: "La chaîne des Pyrénées vue depuis le boulevard des Pyrénées, à Pau" },
  "fr-gironde": { w: 2000, h: 1333, by: "Wojciech Rzepka", alt: "La place de la Bourse et le miroir d'eau, à Bordeaux" },
  "portugal": { w: 2000, h: 1333, by: "João Rodrigues", alt: "Le château d'Óbidos domine les maisons blanches du village, près de Caldas da Rainha" },
  "australie": { w: 2000, h: 1020, by: "Irham Setyaki", alt: "Un tramway passe devant un bâtiment ancien du centre de Melbourne" },
  "emirats-arabes-unis": { w: 2000, h: 1333, by: "Nejc Soklič", alt: "Les tours de Dubai Marina au coucher du soleil" },
  "nouvelle-caledonie": { w: 2000, h: 1500, by: "Nathan Feyssat", alt: "Le phare Amédée et son lagon turquoise, au large de Nouméa" },
  "guide-logement": { w: 2000, h: 1333, by: "Irena Oze", alt: "Studio de 35 m² lumineux avec salon, cuisine et balcon", creditUrl: "https://unsplash.com/photos/sunny-modern-apartment-living-room-with-balcony-and-kitchen-counter-eDKrWCFn8is" },
  "guide-assurance": { w: 2000, h: 3000, by: "My Spain Visa", alt: "Valise avec passeport et billet avant un départ à l’étranger", creditUrl: "https://unsplash.com/photos/passport-and-ticket-ready-for-a-trip-Z0qtgIl25ow" },
  "guide-aides": { w: 2000, h: 1091, by: "Numbers On Your Tip", alt: "Calculatrice, pièces et carnet pour préparer un budget", creditUrl: "https://unsplash.com/photos/calculator-and-notebook-on-beige-surface--tb6j_YMNmg" },
  "guide-cv": { w: 2000, h: 1333, by: "Julio Lopez", alt: "Étudiante qui prépare sa candidature à un bureau", creditUrl: "https://unsplash.com/photos/a-young-woman-studying-and-writing-notes-at-a-desk-Juj-Mi2b0DA" },
  "guide-entretien": { w: 2000, h: 1523, by: "Mina Rad", alt: "Deux personnes échangent autour d’un bureau lors d’un entretien", creditUrl: "https://unsplash.com/photos/a-man-sitting-at-a-desk-talking-to-a-woman-FAWfiEh096E" },
  "guide-lettre": { w: 2000, h: 3555, by: "Yen Vu", alt: "Un bureau le soir : notes adhésives, livres, surligneurs et ordinateur portable ouvert", creditUrl: "https://unsplash.com/photos/desk-with-open-book-laptop-and-study-materials-HNjWq8WPyoY" },
  "guide-rapport": { w: 2000, h: 1333, by: "Mengkol Smile", alt: "Une main prend des notes dans un carnet, à côté d'un ordinateur portable et d'un téléphone", creditUrl: "https://unsplash.com/photos/hand-writing-in-a-notebook-on-a-white-desk-7MbJh7ge6y8" },
  "guide-relance": { w: 2000, h: 1125, by: "Vitaly Gariev", alt: "Un étudiant relit son mail sur son ordinateur portable, un carnet ouvert à côté", creditUrl: "https://unsplash.com/photos/man-working-on-a-laptop-at-a-desk-l_pGKO3rVx4" },
  "guide-relance-suivi": { w: 2000, h: 3035, by: "Jakub Żerdzicki", alt: "Des mains notent une liste dans un carnet, à côté d'un ordinateur portable et d'un téléphone", creditUrl: "https://unsplash.com/photos/hands-writing-in-notebook-near-laptop-and-phone-C9HUHreoPc0" },
  "guide-checklist": { w: 2000, h: 3020, by: "Marissa Grootes", alt: "Valise ouverte vue de dessus avec vêtements, appareil photo, chapeau et carnet, prête pour le départ", creditUrl: "https://unsplash.com/photos/open-suitcase-with-travel-essentials-and-hat-TVllFyGaLEA" },
  "guide-trouver-stage": { w: 2000, h: 1335, by: "Štefan Štefančík", alt: "Mains sur le clavier d'un ordinateur portable, pendant une recherche de stage", creditUrl: "https://unsplash.com/photos/5p_7M5MP2Iw" },
  "guide-alternance": { w: 2000, h: 1125, by: "Vitaly Gariev", alt: "Une jeune femme téléphone à son bureau, devant son ordinateur portable", creditUrl: "https://unsplash.com/photos/U1FBiiBgsvw" },
  "guide-droits": { w: 2000, h: 1333, by: "Jud Mackrill", alt: "Quatre collègues sourient autour d'un ordinateur portable, à une table de bureau", creditUrl: "https://unsplash.com/photos/Of_m3hMsoAA" },
  "guide-cv-anglais": { w: 2000, h: 1333, by: "Resume Genius", alt: "Une recruteuse lit un CV en anglais posé devant elle, pendant un entretien", creditUrl: "https://unsplash.com/photos/9si2noVCVH8" },
  "guide-cesure": { w: 2000, h: 1333, by: "Z", alt: "Des épingles de couleur plantées sur une carte de l'Asie du Sud-Est", creditUrl: "https://unsplash.com/photos/TrhLCn1abMU" },
  "guide-entretien-anglais": { w: 2000, h: 1334, by: "LinkedIn Sales Solutions", alt: "Un recruteur mène un entretien en visio avec une jeune femme, depuis son ordinateur portable", creditUrl: "https://unsplash.com/photos/Be5aVKFv9ho" },
  "guide-embauche": { w: 2000, h: 1333, by: "Mina Rad", alt: "Une jeune femme et un homme se serrent la main au-dessus d'un bureau, à la fin d'un entretien", creditUrl: "https://unsplash.com/photos/qFSQFSmfZkA" },
  "guide-logement-france": { w: 2000, h: 1334, by: "Jakub Żerdzicki", alt: "Une main tend un trousseau de clés dans l'entrée d'un appartement lumineux", creditUrl: "https://unsplash.com/photos/bqUZEAeWuok" },
  "guide-conges": { w: 2000, h: 1339, by: "Eric Rothermel", alt: "Agenda mensuel ouvert sur un bureau en bois", creditUrl: "https://unsplash.com/photos/FoKO4DpXamQ" },
  "guide-rupture": { w: 2000, h: 1125, by: "Vitaly Gariev", alt: "Une jeune femme quitte son bureau avec un carton d'affaires dans les bras", creditUrl: "https://unsplash.com/photos/woman-carrying-box-of-belongings-leaving-office-u6pzdg6fWLI" },
  "guide-merci": { w: 2000, h: 1333, by: "Kelly Sikkema", alt: "Une carte « thanks! » écrite à la main et un stylo noir sur une table en bois", creditUrl: "https://unsplash.com/photos/thanks-paper-and-black-pen-on-wood-surface-fvpgfw3IF1w" },
  "guide-sans-ecole": { w: 2000, h: 1333, by: "Christina @ wocintechchat.com M", alt: "Deux femmes discutent face à face à une table, devant une grande fenêtre", creditUrl: "https://unsplash.com/photos/LQ1t-8Ms5PY" },
  "guide-convention": { w: 2000, h: 1334, by: "Stefan Vibes", alt: "Main qui signe un document avec un stylo noir", creditUrl: "https://unsplash.com/photos/person-signing-document-on-table-S4Dv5FWxan8" },
  "eleves-atelier": { w: 2000, h: 1333, by: "pony", alt: "Une personne en tablier règle un cadre de vélo bleu clair dans un atelier", creditUrl: "https://unsplash.com/photos/person-holding-bicycle-frame-in-workshop-3yuKimeGlmM" },
  "metier-boulanger": { w: 2000, h: 1367, by: "DDP", alt: "Les mains d'un boulanger replient une boule de pâte sur un plan de travail fariné", creditUrl: "https://unsplash.com/photos/5CRzqqWzEKQ" },
  "metier-patissier": { w: 2000, h: 1333, by: "Alexey Demidov", alt: "Des mains disposent des tranches de fraises sur une tartelette, à côté d'autres fonds de tarte", creditUrl: "https://unsplash.com/photos/vAEw0hvNbaE" },
  "metier-cuisinier": { w: 2000, h: 1125, by: "Pylyp Sukhenko", alt: "Un cuisinier en veste blanche coupe des légumes sur une planche verte dans une cuisine de restaurant", creditUrl: "https://unsplash.com/photos/y-XZf_TNRms" },
  "metier-fleuriste": { w: 2000, h: 1333, by: "Oxana Melis", alt: "Une fleuriste ajoute une rose dans un bouquet d'hortensias blancs et de roses", creditUrl: "https://unsplash.com/photos/X_7Qb2Tg_6g" },
  "metier-coiffeur": { w: 2000, h: 1335, by: "Adam Winger", alt: "Une coiffeuse sèche les cheveux d'une cliente avec un sèche-cheveux et une brosse ronde", creditUrl: "https://unsplash.com/photos/FkAZqQJTbXM" },
  "metier-veterinaire": { w: 2000, h: 1331, by: "Jonatan Bustos", alt: "Une vétérinaire et son collègue examinent un chien sur une table de soins", creditUrl: "https://unsplash.com/photos/P1Ku27zZJDs" },
  "metier-infirmier": { w: 2000, h: 1334, by: "Navy Medicine", alt: "Une infirmière en tenue bleue parle à un patient allongé dans son lit d'hôpital", creditUrl: "https://unsplash.com/photos/0Cc92_aPs3A" },
  "metier-pompier": { w: 2000, h: 1333, by: "Pauline BERRIOT", alt: "Deux sapeurs-pompiers vus de dos, casque bleu et veste à bandes jaunes, pendant une intervention", creditUrl: "https://unsplash.com/photos/NQlpYweA4WE" },
  "metier-policier": { w: 2000, h: 1333, by: "Paul MARSAN", alt: "Quatre policiers en uniforme marchent de dos sur un trottoir", creditUrl: "https://unsplash.com/photos/6RB9opoO_ao" },
  "metier-electricien": { w: 2000, h: 1335, by: "Emmanuel Ikwuegbu", alt: "Un électricien avec un casque jaune et des gants branche des fils dans un boîtier mural", creditUrl: "https://unsplash.com/photos/_2AlIm-F6pw" },
  "metier-mecanicien-automobile": { w: 2000, h: 1333, by: "Dextar Studio", alt: "Un mécanicien penché sur le moteur d'une voiture, capot ouvert, dans un atelier", creditUrl: "https://unsplash.com/photos/XP8o9_Arwqg" },
  "guide-stage-3e": { w: 2000, h: 1333, by: "Yasin Onus", alt: "Un boulanger façonne des pains devant un four en briques", creditUrl: "https://unsplash.com/photos/baker-shaping-dough-near-a-wood-fired-oven-rOal87Pws0s" },
  "guide-stage-2de": { w: 2000, h: 1125, by: "Daniel McCullough", alt: "Un architecte dessine un plan au crayon et à la règle", creditUrl: "https://unsplash.com/photos/an-architect-working-on-a-draft-with-a-pencil-and-ruler-HtBlQdxfG9k" },
  "guide-lettre-3e": { w: 2000, h: 1334, by: "Clay Banks", alt: "Un cahier ouvert sur une page blanche, un stylo et deux crayons sur un bureau en bois", creditUrl: "https://unsplash.com/photos/open-notebook-with-pen-and-pencils-on-desk-n9AaeihA9HI" },
  "guide-rapport-3e": { w: 2000, h: 1502, by: "Anna Evans", alt: "Un carnet ouvert avec un stylo, à côté d'une trousse et de crayons", creditUrl: "https://unsplash.com/photos/a-notebook-with-a-pen-and-pencils-next-to-it-CGaQ5V1ynX0" },
};

// Images de partage des pages de rubrique (première partie de l'adresse) : [surtitre, titre, photo].
// Générées par `npm run og` (ou `npm run og -- --manquantes`), fichiers page-<rubrique>.png.
export const OG_PAGES = {
  experiences: ["Avis de stage", "Les avis de stage, racontés par les étudiants", "etudiants-discussion"],
  entreprises: ["Entreprises", "Les entreprises qui prennent des stagiaires", "guide-embauche"],
  destinations: ["Destinations", "Faire son stage à l'étranger, pays par pays", "sac-a-dos"],
  offres: ["Offres de stage", "Les offres de stage du moment", "guide-trouver-stage"],
  guides: ["Guides", "Les guides pour trouver et réussir ton stage", "guide-cv"],
  ecoles: ["Écoles", "Où partent en stage les étudiants de ton école", "equipe-table"],
  partager: ["Cinq minutes", "Raconte ton stage aux prochains étudiants", "cafe-recit"],
  "partager-une-offre": ["Gratuit", "Publier une offre de stage", "guide-convention"],
  alertes: ["Alertes", "Reçois les nouveaux avis et les nouvelles offres", "guide-relance"],
  "simulateur-gratification-stage": ["Simulateur", "Combien ton stage doit être payé", "guide-aides"],
  "quel-stage-choisir": ["Le test", "Quel stage est fait pour toi ?", "sac-a-dos"],
  "comment-ca-marche": ["Stagavis", "Comment fonctionne Stagavis", "guide-rapport"],
  "stage-3e-seconde": ["Stage de 3e et de 2de", "Trouve où faire ton stage d'observation", "eleves-atelier"],
  "a-propos": ["Notre histoire", "Pourquoi on a créé Stagavis", "hero-ville"],
};
