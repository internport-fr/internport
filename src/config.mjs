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
  publisher: process.env.PUBLISHER || "Iban et Yohanin",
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
  "royaume-uni": { w: 2000, h: 1333, by: "Onur Kurt", alt: "Un bus rouge passe devant Big Ben, à Londres", remote: "https://images.unsplash.com/photo-1752501189978-449825d298ef" },
  "espagne": { w: 2000, h: 1333, by: "Ionel Lagaillarde", alt: "Une rue étroite du vieux Pampelune, ses balcons et un clocher au loin", remote: "https://images.unsplash.com/photo-1792950069783-cde927a5d575" },
  "indonesie": { w: 2000, h: 1333, by: "Johnny Africa", alt: "Les montagnes de Sembalun sous le volcan Rinjani, à Lombok", remote: "https://images.unsplash.com/photo-1714645219293-106a5bb6d289" },
  "fr-pays-basque": { w: 2000, h: 1333, by: "Tom Sekula", alt: "Des fanions colorés tendus entre les façades d'une rue de Bayonne", remote: "https://images.unsplash.com/photo-1537111355507-1f73d87ecadf" },
  "fr-landes": { w: 2000, h: 1125, by: "Raphaël Biscaldi", alt: "Vue aérienne des vagues sur la plage d'Hossegor", remote: "https://images.unsplash.com/photo-1537446649134-c1a40c3534ba" },
  "fr-bearn-bigorre": { w: 2000, h: 1022, by: "David Samacoïts-Etchegoin", alt: "La chaîne des Pyrénées vue depuis le boulevard des Pyrénées, à Pau", remote: "https://images.unsplash.com/photo-1674470783638-90897275e239" },
  "fr-gironde": { w: 2000, h: 1333, by: "Wojciech Rzepka", alt: "La place de la Bourse et le miroir d'eau, à Bordeaux", remote: "https://images.unsplash.com/photo-1698608216843-67ae1151b2b8" },
  "portugal": { w: 2000, h: 1333, by: "João Rodrigues", alt: "Le château d'Óbidos domine les maisons blanches du village, près de Caldas da Rainha", remote: "https://images.unsplash.com/photo-1742122208689-6f1f093a8e54" },
  "australie": { w: 2000, h: 1333, by: "Irham Setyaki", alt: "Un tramway passe devant un bâtiment ancien du centre de Melbourne", remote: "https://images.unsplash.com/photo-1756024723836-e3c5c13d2a45" },
  "emirats-arabes-unis": { w: 2000, h: 1333, by: "Nejc Soklič", alt: "Les tours de Dubai Marina au coucher du soleil", remote: "https://images.unsplash.com/photo-1768069794857-b4690ab163a3" },
  "nouvelle-caledonie": { w: 2000, h: 1333, by: "Nathan Feyssat", alt: "Le phare Amédée et son lagon turquoise, au large de Nouméa", remote: "https://images.unsplash.com/photo-1727811205978-51e658ba467e" },
  "guide-logement": { w: 2000, h: 1333, by: "Irena Oze", alt: "Studio de 35 m² lumineux avec salon, cuisine et balcon", remote: "https://images.unsplash.com/photo-1781249144484-f5969c55e54e", creditUrl: "https://unsplash.com/photos/sunny-modern-apartment-living-room-with-balcony-and-kitchen-counter-eDKrWCFn8is" },
  "guide-assurance": { w: 2000, h: 1333, by: "My Spain Visa", alt: "Valise avec passeport et billet avant un départ à l’étranger", remote: "https://images.unsplash.com/photo-1741795850743-798cdf152542", creditUrl: "https://unsplash.com/photos/passport-and-ticket-ready-for-a-trip-Z0qtgIl25ow" },
  "guide-aides": { w: 2000, h: 1333, by: "Numbers On Your Tip", alt: "Calculatrice, pièces et carnet pour préparer un budget", remote: "https://images.unsplash.com/photo-1789551479810-96e50efdeebb", creditUrl: "https://unsplash.com/photos/calculator-and-notebook-on-beige-surface--tb6j_YMNmg" },
  "guide-cv": { w: 2000, h: 1333, by: "Julio Lopez", alt: "Étudiante qui prépare sa candidature à un bureau", remote: "https://images.unsplash.com/photo-1759984782211-3a02ca78e6ac", creditUrl: "https://unsplash.com/photos/a-young-woman-studying-and-writing-notes-at-a-desk-Juj-Mi2b0DA" },
  "guide-entretien": { w: 2000, h: 1333, by: "Mina Rad", alt: "Deux personnes échangent autour d’un bureau lors d’un entretien", remote: "https://images.unsplash.com/photo-1686771416317-b964cc4e0002", creditUrl: "https://unsplash.com/photos/a-man-sitting-at-a-desk-talking-to-a-woman-FAWfiEh096E" },
  "guide-lettre": { w: 2000, h: 3555, by: "Yen Vu", alt: "Un bureau le soir : notes adhésives, livres, surligneurs et ordinateur portable ouvert", creditUrl: "https://unsplash.com/photos/desk-with-open-book-laptop-and-study-materials-HNjWq8WPyoY" },
  "guide-relance": { w: 2000, h: 1125, by: "Vitaly Gariev", alt: "Un étudiant relit son mail sur son ordinateur portable, un carnet ouvert à côté", creditUrl: "https://unsplash.com/photos/man-working-on-a-laptop-at-a-desk-l_pGKO3rVx4" },
  "guide-relance-suivi": { w: 2000, h: 3035, by: "Jakub Żerdzicki", alt: "Des mains notent une liste dans un carnet, à côté d'un ordinateur portable et d'un téléphone", creditUrl: "https://unsplash.com/photos/hands-writing-in-notebook-near-laptop-and-phone-C9HUHreoPc0" },
  "guide-convention": { w: 2000, h: 1333, by: "Stefan Vibes", alt: "Main qui signe un document avec un stylo noir", remote: "https://images.unsplash.com/photo-1790009335466-e22d0aaea94c", creditUrl: "https://unsplash.com/photos/person-signing-document-on-table-S4Dv5FWxan8" },
};
