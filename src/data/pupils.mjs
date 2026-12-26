// Rubrique « 3e et 2de » (/stage-3e-seconde) : idées de lieux par centre d'intérêt, dates et sources officielles.
// Les lieux sont des pistes générales, pas une liste d'entreprises partenaires.

// Stage de seconde : dates revues chaque année par le ministère. À mettre à jour dès l'annonce des dates 2028.
export const SECONDE = { year: 2027, dates: "du 14 au 25 juin 2027", short: "14 au 25 juin 2027" };

const ext = (href, label) => `<a href="${href}" target="_blank" rel="noopener">${label}</a>`;
export const SRC = {
  edu2: ext("https://www.education.gouv.fr/reussir-au-lycee/un-stage-en-juin-pour-les-eleves-de-seconde-generale-et-technologique-461817", "ministère de l’Éducation nationale, le stage de seconde"),
  edu3: ext("https://www.education.gouv.fr/le-stage-de-3e-8192", "ministère de l’Éducation nationale, le stage de 3e"),
  scol2: ext("https://eduscol.education.gouv.fr/5457/la-sequence-d-observation-en-milieu-professionnel-somp-en-classe-de-seconde-du-lycee-general-et-technologique", "Éduscol, la séquence d’observation en seconde"),
  scol3: ext("https://eduscol.education.gouv.fr/5226/sequence-d-observation-en-milieu-professionnel-pour-les-eleves-des-classes-de-troisieme", "Éduscol, la séquence d’observation en 3e"),
  sp: ext("https://www.service-public.gouv.fr/particuliers/vosdroits/F1882", "Service-Public, stages des moins de 16 ans (fiche vérifiée le 21 octobre 2025)"),
  bo: ext("https://www.education.gouv.fr/bo/2024/Hebdo29/MENE2407449C", "Bulletin officiel du 18 juillet 2024"),
  dnb: ext("https://www.education.gouv.fr/bo/2026/Hebdo4/MENE2623228N", "Bulletin officiel, épreuves du brevet à compter de 2027"),
  cidj: ext("https://www.cidj.com/s-orienter/au-college/trouver-son-stage-de-3e-quand-on-n-a-pas-de-reseau-c-est-possible", "CIDJ, trouver son stage de 3e sans réseau"),
  un: ext("https://1eleve1stage.education.gouv.fr/", "1élève1stage"),
  spUn: ext("https://www.service-public.gouv.fr/particuliers/actualites/A18028", "Service-Public, 12 février 2026"),
  annuaire: ext("https://annuaire-entreprises.data.gouv.fr/", "l’Annuaire des Entreprises"),
};

// [id, centre d'intérêt, lieux où demander, une question à poser sur place]
export const IDEAS = [
  ["animaux", "Les animaux", ["Clinique vétérinaire", "Refuge ou association", "Centre équestre", "Élevage ou ferme", "Animalerie, toilettage"], "Quelle partie du métier les gens ne voient jamais ?"],
  ["cuisine", "La cuisine", ["Boulangerie, pâtisserie", "Restaurant", "Traiteur", "Cantine ou cuisine centrale", "Producteur local"], "À quelle heure commence votre journée, et pourquoi ?"],
  ["sport", "Le sport", ["Club ou association sportive", "Salle de sport", "Magasin de sport", "Piscine ou service des sports de la mairie", "Kinésithérapeute"], "Combien de temps passez-vous à organiser, par rapport au terrain ?"],
  ["numerique", "L’informatique et les jeux", ["Magasin de réparation", "Agence web", "Service informatique d’une mairie", "Studio de jeu vidéo", "Fablab"], "Sur quel problème avez-vous passé le plus de temps cette semaine ?"],
  ["creation", "Le dessin, la mode, la déco", ["Agence de graphisme", "Imprimerie", "Atelier de couture", "Architecte ou décorateur", "Fleuriste"], "Comment passez-vous de la demande du client au résultat ?"],
  ["soin", "La santé et aider les autres", ["Pharmacie", "Cabinet dentaire ou d’infirmiers", "Maison de retraite", "Opticien", "Association d’aide"], "Qu’est-ce qui est le plus difficile avec les patients ou les résidents ?"],
  ["manuel", "Fabriquer et réparer", ["Garage auto ou moto", "Atelier de vélos", "Menuiserie", "Électricien ou plombier", "Usine ou atelier de production"], "Comment avez-vous appris votre métier ?"],
  ["enfants", "Les enfants", ["École maternelle ou primaire", "Crèche", "Centre de loisirs", "Ludothèque", "Bibliothèque jeunesse"], "Comment préparez-vous une journée avec un groupe ?"],
  ["droit", "La justice et la sécurité", ["Cabinet d’avocats", "Étude de notaire", "Mairie", "Police municipale ou gendarmerie", "Pompiers"], "À quoi ressemble une journée où il ne se passe rien d’exceptionnel ?"],
  ["nature", "La nature", ["Ferme", "Pépinière, jardinerie", "Espaces verts de la mairie", "Parc naturel", "Association pour l’environnement"], "Qu’est-ce qui change dans votre travail selon la saison ?"],
  ["medias", "L’écriture, la musique, la vidéo", ["Journal ou radio locale", "Librairie", "Salle de spectacle", "Photographe", "Service communication d’une mairie"], "Combien de personnes travaillent sur ce que le public voit ?"],
  ["commerce", "Vendre, organiser, voyager", ["Commerce du quartier", "Agence de voyages", "Hôtel", "Agence immobilière", "Supermarché"], "Comment savez-vous si une journée a été bonne ?"],
];
