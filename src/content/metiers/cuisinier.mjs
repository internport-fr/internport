// Fiche métier : cuisinier. Modèle des fiches : src/metiers.mjs.
import { SMIC, eur, eur2, H_MOIS } from "../../data/salaires.mjs";
import { commun, bmo, moisDe, tableApprenti, guidesEleves } from "../../data/sources-metiers.mjs";

export default ({ ext, table }) => {
  const S = {
    ...commun(ext),
    onisep: ext("https://www.onisep.fr/ressources/univers-metier/metiers/cuisinier-cuisiniere", "Onisep, fiche métier cuisinier"),
    cap: ext("https://www.onisep.fr/ressources/univers-formation/formations/lycees/cap-cuisine", "Onisep, CAP cuisine"),
    tristan: ext("https://www.onisep.fr/portraits-de-pros/creativite/tristan-seneze-cuisinier-au-restaurant-du-tribunal-mortagne-au-perche-61", "Onisep, portrait de Tristan Senèze, cuisinier"),
    jt: ext("https://www.youschool.fr/metiers-de-bouche/cuisinier/comment-travaille-un-cuisinier/", "YouSchool, comment travaille un cuisinier"),
    grille: ext("https://www.juristique.org/conventionnel/salaires-hcr-hotels-cafes-restaurants-2026", "grille des hôtels, cafés et restaurants 2026"),
    ccn: ext("https://travail-industrie.com/outils/conventions-collectives/hotels-tourisme-salaires-primes-idcc-1979", "détail de la convention des hôtels, cafés et restaurants"),
    inpi: ext("https://www.inpi.fr/annuaire-activites-et-professions/restauration-traditionnelle", "INPI, règles pour ouvrir un restaurant"),
    hyg: ext("https://entreprendre.service-public.gouv.fr/vosdroits/F32189", "Service-Public, formation à l'hygiène alimentaire"),
  };
  const B = bmo(51475, 29534);
  return {
    slug: "cuisinier", quiz: "cuisine", nom: "Cuisinier", de: "de cuisinier", un: "un cuisinier",
    photo: "metier-cuisinier", published: "2026-12-30", modified: "2026-12-30",
    title: "Cuisinier : métier, salaire, études, horaires | Stagavis",
    h1: "Devenir cuisinier : le métier, le salaire et les études",
    description: "Le métier de cuisinier expliqué simplement : la journée en cuisine, les horaires en coupure, le CAP, le salaire en 2026, l'évolution et comment le tester.",
    lead: "Une cuisine, c'est du calme le matin et une course à midi. Voici la vraie journée, les horaires dont on ne te parle pas toujours, le salaire et le chemin de commis à chef.",
    faits: [
      ["Diplôme d'entrée", "CAP, en 2 ans"],
      ["Salaire débutant", `${eur(SMIC.mois)} brut par mois`],
      ["Horaires", "Midi et soir, souvent en coupure"],
      ["Embauches prévues en 2026", B.n, "cuisiniers, dont 24 676 saisonniers"],
    ],
    brief: `Un cuisinier ou une cuisinière prépare les plats d'un restaurant, d'un hôtel ou d'une cantine : il réceptionne les produits, prépare les bases, puis cuit et dresse les assiettes pendant le service. On débute comme commis, avec un CAP cuisine en 2 ans après la 3e. Au restaurant, on travaille midi et soir, avec une coupure l'après-midi, et souvent le week-end. Le salaire de départ est proche du Smic, ${eur(SMIC.mois)} brut par mois, mais l'emploi ne manque pas : ${B.n} embauches sont prévues en 2026.`,
    metier: `
<p>Cuisiner, c'est surtout préparer. Avant qu'une assiette parte en salle, il a fallu commander, vérifier la livraison, éplucher, tailler, faire les sauces et ranger chaque élément à portée de main. Le service, lui, dure deux heures : on assemble, on cuit et on envoie, dans l'ordre des commandes.</p>
<h3>Commis, chef de partie, second, chef : qui fait quoi ?</h3>
<ul>
<li><b>Le commis</b> apprend : il épluche, taille et prépare les bases.</li>
<li><b>Le chef de partie</b> s'occupe d'un poste : les viandes, les poissons, les entrées, les desserts.</li>
<li><b>Le second</b> remplace le chef et organise l'équipe.</li>
<li><b>Le chef</b> compose la carte, choisit les produits, calcule les coûts et dirige.</li>
</ul>
<p>Plus la maison est grande, plus les rôles sont séparés. Dans un petit restaurant, le chef est souvent seul avec un commis, et tout le monde fait tout (${S.onisep}).</p>`,
    journeeIntro: `<p>Dans un restaurant, la journée a deux sommets : le service de midi et celui du soir. Tout le reste sert à les préparer. Voici un exemple avec coupure, le rythme le plus courant en restauration classique.</p>`,
    etapes: [
      ["Vers 9 h", "Recevoir et ranger les livraisons", "Tu contrôles la fraîcheur et la température, tu ranges au froid, et tu regardes les réservations avec le chef."],
      ["De 9 h 30 à midi", "La mise en place", "Tailler les légumes, préparer les sauces, portionner les viandes. À la fin, chaque chose est à sa place : une bonne mise en place fait un bon service."],
      ["De midi à 15 h", "Le service", "Les commandes arrivent presque toutes ensemble. Tu cuis, tu dresses, tu réponds aux annonces du chef. Puis tu nettoies ton poste."],
      ["De 15 h à 18 h", "La coupure", "Tu rentres chez toi, tu fais une sieste ou du sport. Si tu habites loin, ce temps est vite perdu."],
      ["De 18 h à 23 h", "Le service du soir", "Même scénario : préparation, coup de feu, nettoyage, et la liste des produits à commander pour demain."],
    ],
    journeeApres: `<h3>On peut cuisiner avec des horaires de bureau</h3>
<p>Dans une cantine, un hôpital ou un restaurant d'entreprise, on travaille plutôt de 7 h à 15 h, sans coupure, et souvent sans le soir. Les quantités sont plus grandes et la carte moins libre. C'est une vraie option si tu aimes la cuisine mais pas les soirées de travail.</p>
<p>Sources : ${S.jt} ; ${S.tristan}.</p>`,
    lieux: `${table("Où travailler comme cuisinier", ["Où", "Ce que tu y fais", "Le rythme"], [
      ["Restaurant traditionnel ou brasserie", "Une carte courte ou longue, avec des plats du jour.", "Midi et soir, souvent en coupure"],
      ["Restaurant gastronomique", "Une grande précision, un poste très spécialisé.", "Longues journées, forte exigence"],
      ["Hôtel", "Petits-déjeuners, restaurant, banquets.", "Équipes du matin et du soir"],
      ["Cantine, hôpital, entreprise", "De grandes quantités, des menus équilibrés.", "En journée, peu de week-ends"],
      ["Saison à la mer ou à la montagne", "Un rythme fort sur quelques mois, souvent avec un logement.", "Été ou hiver"],
    ])}
<p>Source : ${S.onisep}. Tu peux aussi lire les <a href="/experiences">témoignages de stages et de jobs</a> publiés sur Stagavis avant de choisir.</p>`,
    oui: ["Tu aimes le travail d'équipe, quand chacun compte sur l'autre", "La pression te réveille au lieu de te bloquer", "Tu goûtes, tu compares, tu es curieux des produits", "Tu es organisé et tu ranges au fur et à mesure", "Travailler quand les autres sortent ne te gêne pas"],
    non: ["Tes soirées et tes week-ends sont sacrés", "Tu supportes mal qu'on te parle vite et fort pendant un service", "Tu n'aimes pas la chaleur, le bruit et l'espace réduit", "Tu as des problèmes de dos ou de jambes"],
    plus: [
      ["Du travail partout", `${B.n} embauches de cuisiniers prévues en 2026, et ${B.pct} % jugées difficiles : un cuisinier sérieux trouve vite (${S.bmo}).`],
      ["On grimpe avec l'expérience", "De commis à chef de partie, puis second : ce que tu sais faire compte plus que tes diplômes."],
      ["Tu peux partir", "Une saison en station, un hôtel à l'étranger : le savoir-faire voyage bien. Voir <a href=\"/destinations\">les destinations</a>."],
      ["Tu es nourri", "La convention prévoit le repas, ou une indemnité de 4,39 € à la place (" + S.ccn + ")."],
      ["Un savoir pour la vie", "Tu sauras cuisiner bien, vite et pour peu cher, quoi que tu fasses ensuite."],
    ],
    moins: [
      ["La coupure", "Ta journée de travail peut s'étaler de 9 h à 23 h, avec un trou au milieu."],
      ["Les soirs, les week-ends, les fêtes", "Ce sont les moments où les restaurants sont pleins."],
      ["Ni prime de nuit ni prime de coupure", "La convention nationale n'en prévoit pas. Demande ce que l'entreprise ajoute (" + S.ccn + ")."],
      ["Un travail physique", "Debout, dans la chaleur, avec un risque de coupures et de brûlures."],
      ["Des ambiances inégales", "Certaines cuisines sont dures. Un essai et un échange avec l'équipe en disent long."],
    ],
    apprend: `
<ul>
<li><b>S'organiser</b> : préparer son poste avant d'en avoir besoin.</li>
<li><b>Travailler sous pression</b> : garder les idées claires quand vingt commandes arrivent.</li>
<li><b>Communiquer court</b> : annoncer, répondre, prévenir.</li>
<li><b>Gérer un budget</b> : acheter juste, jeter peu, calculer le coût d'une assiette.</li>
<li><b>Respecter l'hygiène</b> : températures, dates, nettoyage.</li>
</ul>
<p>Tout cela se raconte très bien en entretien, même pour un autre métier : tenir un service, c'est savoir travailler en équipe.</p>`,
    devenir: `
<p>Le CAP cuisine est le diplôme de base, et l'apprentissage la voie la plus fréquente (${S.onisep}).</p>
${table("Les diplômes de la cuisine", ["Diplôme", "Après", "Durée", "Pour quoi faire"], [
      ["CAP cuisine", "La 3e", "2 ans", "Débuter comme commis"],
      ["CS desserts de restaurant ou restauration collective", "Un CAP", "1 an", "Te spécialiser"],
      ["Bac pro métiers de la restauration, option cuisine", "La 3e", "3 ans", "Avoir le bac et monter plus vite"],
      ["Bac techno STHR", "La 2de", "2 ans", "Garder des études longues ouvertes"],
      ["BP arts de la cuisine", "Un CAP et 2 ans de métier", "2 ans", "Devenir très qualifié"],
      ["BTS management en hôtellerie restauration", "Le bac", "2 ans", "Gérer une cuisine ou un établissement"],
    ])}
<h3>Après la 3e</h3>
<p>En <b>apprentissage</b>, tu travailles dans une cuisine et tu es payé. En <b>lycée professionnel</b>, tu apprends dans le restaurant de l'école, avec 14 semaines de stage (${S.cap}). Si tu veux garder la possibilité de faire des études longues, regarde la voie technologique STHR après une 2de.</p>
<h3>Après le bac</h3>
<p>Tu peux viser un BTS, ou un CAP si tu veux d'abord apprendre le geste : certains centres le proposent en un an. Notre conseil : passe par la cuisine avant la gestion, tu dirigeras mieux une équipe dont tu connais le travail.</p>
<h3>En reconversion</h3>
<p>C'est un métier où l'on entre à tout âge. Commence par une immersion de quelques jours (${S.immersion}) ou par des extras le week-end : le corps te dira vite si le rythme passe.</p>`,
    salaire: `
<p>Un commis débute au Smic ou juste au-dessus : ${eur(SMIC.mois)} brut par mois pour 35 heures, soit ${eur(SMIC.net)} net (${S.smic}). La convention des hôtels, cafés et restaurants fixe des minimums par niveau, révisés au 1er novembre 2026.</p>
${table("Salaire minimum dans les hôtels, cafés et restaurants, pour 35 heures", ["Niveau", "Brut par heure", "Brut par mois"], [
      ["Niveau I", "12,31 à 12,47 €", moisDe(12.47)],
      ["Niveau II", "12,58 à 13,43 €", `${eur(12.58 * H_MOIS)} à ${eur(13.43 * H_MOIS)}`],
      ["Niveau III", "13,59 à 14,28 €", `${eur(13.59 * H_MOIS)} à ${eur(14.28 * H_MOIS)}`],
      ["Niveau IV (agent de maîtrise)", "14,69 à 15,71 €", `${eur(14.69 * H_MOIS)} à ${eur(15.71 * H_MOIS)}`],
      ["Niveau V (cadre)", `${eur2(18.8)} et plus`, `${eur(18.8 * H_MOIS)} et plus`],
    ])}
<p>Aucun texte ne dit « un commis est niveau I » : le niveau dépend de ce que tu fais vraiment. Vérifie-le sur ton contrat. Source : ${S.grille}, avenant du 4 juin 2026.</p>
<h3>Combien gagne un chef ?</h3>
<p>L'Onisep indique entre 2 500 et 3 250 € brut par mois dans un restaurant traditionnel, 3 000 à 4 000 € dans une brasserie ou un hôtel-restaurant, et de 3 250 à 8 000 € dans un restaurant étoilé (${S.onisep}). Ce sont des salaires de chef, pas de débutant.</p>
<h3>Regarde les heures, pas seulement le salaire</h3>
<p>Beaucoup de contrats sont à 39 heures ou plus. Les heures au-delà de 35 sont payées davantage : demande combien sont prévues et comment elles sont comptées. Un cuisinier ne peut pas dépasser 11 heures de travail par jour (${S.ccn}).</p>
<h3>En apprentissage</h3>
${tableApprenti(table)}
<p>Plus de détails dans <a href="/guides/stage-ou-alternance">Stage ou alternance</a>.</p>`,
    debouches: `
<p>La cuisine est l'un des métiers qui recrutent le plus : ${B.n} embauches prévues en 2026, dont près de la moitié pour une saison (${S.bmo}). Tu peux donc choisir ta région, et même changer souvent.</p>
<h3>Comment évoluer</h3>
<ol>
<li><b>Commis</b> : tu passes d'un poste à l'autre pour tout apprendre.</li>
<li><b>Chef de partie</b> : tu es responsable d'un poste.</li>
<li><b>Second</b> : tu diriges quand le chef n'est pas là.</li>
<li><b>Chef</b> : la carte, l'équipe et les comptes.</li>
<li><b>Autres voies</b> : chef à domicile, formateur, directeur de restauration, ou ton propre restaurant.</li>
</ol>
<h3>Ouvrir son restaurant : les conditions</h3>
<p>Aucun diplôme n'est exigé pour ouvrir un restaurant (${S.inpi}). Une personne de l'équipe doit avoir suivi une formation à l'hygiène alimentaire, de 14 heures au minimum (${S.hyg}). Pour servir de l'alcool, il faut en plus une licence. Le plus dur n'est pas le papier : c'est la gestion.</p>`,
    tester: `
<p>Un service complet t'apprendra plus qu'une semaine d'explications. Demande à voir un midi du début à la fin.</p>
<h3>Ton stage de 3e ou de 2de en cuisine</h3>
<p>Vise un restaurant proche de chez toi, ou une cantine si tu veux des horaires simples. Tu observes et tu peux aider à des tâches faciles, sans machine, 7 heures par jour au maximum (${S.eleve}). Appelle ou passe entre 15 h et 17 h : à midi, personne ne te répondra.</p>
${guidesEleves}`,
    ou: ["Restaurant traditionnel", "Hôtel-restaurant", "Cantine de ton collège ou de ton lycée", "Cuisine d'un hôpital ou d'une maison de retraite", "Traiteur"],
    questions: ["À quoi ressemble votre vie en dehors du restaurant ?", "Quelle erreur de débutant voyez-vous le plus souvent ?", "Combien d'heures faites-vous vraiment par semaine ?", "Que préparez-vous ici, et qu'achetez-vous déjà prêt ?", "Comment savez-vous qu'un commis est prêt à monter ?"],
    testerApres: `<h3>Le job d'été, un bon test</h3>
<p>Plonge, aide de cuisine, extra : un été en cuisine te montre le rythme et te fait un premier contact. Notre guide <a href="/guides/trouver-un-stage">Trouver un stage</a> explique comment en faire une porte d'entrée.</p>`,
    proches: [
      ["patissier", "Pâtissier", "Le sucré, plus de précision et des journées qui commencent très tôt."],
      ["boulanger", "Boulanger", "Fabriquer la nuit et le matin, avec des soirées libres."],
      ["traiteur", "Traiteur", "Cuisiner pour des événements, avec beaucoup d'organisation."],
      ["serveur", "Serveur", "L'autre côté du passe : le client, la mémoire et le sourire."],
      ["dieteticien", "Diététicien", "Parler d'alimentation et de santé, en journée et sans fourneaux."],
    ],
    faq: [
      ["Quel diplôme faut-il pour être cuisinier ?", "Le CAP cuisine, en 2 ans après la 3e, suffit pour débuter comme commis. Le bac pro métiers de la restauration dure 3 ans et aide à monter plus vite. On peut aussi être embauché sans diplôme et apprendre sur place, car le métier manque de bras."],
      ["Combien gagne un cuisinier en 2026 ?", `Un débutant gagne environ ${eur(SMIC.mois)} brut par mois pour 35 heures. Avec de l'expérience, les minimums de la convention vont d'environ ${eur(12.58 * H_MOIS)} à ${eur(15.71 * H_MOIS)} brut avant le statut cadre. Un chef gagne entre 2 500 et 3 250 € brut dans un restaurant traditionnel, selon l'Onisep.`],
      ["Quels sont les horaires d'un cuisinier ?", "Au restaurant, on travaille souvent de 9 h à 15 h, puis de 18 h à 23 h, avec une coupure l'après-midi. En cantine ou en entreprise, la journée va plutôt de 7 h à 15 h. La durée ne peut pas dépasser 11 heures par jour pour un cuisinier."],
      ["Quelle est la différence entre un commis et un cuisinier ?", "Le commis débute : il prépare les bases et apprend à chaque poste. Le cuisinier confirmé, ou chef de partie, est responsable d'un type de plats et travaille seul. Le passage de l'un à l'autre dépend de tes progrès, pas d'une durée fixe."],
      ["Peut-on être cuisinier sans travailler le soir ?", "Oui. Les cantines scolaires, les hôpitaux, les maisons de retraite et les restaurants d'entreprise travaillent surtout en journée. On y prépare de grandes quantités, avec une carte moins libre, mais avec des soirées et souvent des week-ends à soi."],
      ["Faut-il un diplôme pour ouvrir un restaurant ?", "Non, aucun diplôme de cuisine n'est obligatoire. Il faut qu'une personne de l'établissement ait suivi une formation à l'hygiène alimentaire de 14 heures, et avoir une licence pour vendre de l'alcool. Quelques années d'expérience restent la meilleure préparation."],
      ["Comment demander un stage de 3e en cuisine ?", "Passe au restaurant entre 15 h et 17 h, en dehors des services, avec tes dates écrites et le nom de ton collège. Demande à parler au chef. Précise que tu viens observer. La convention doit être signée avant le premier jour."],
    ],
  };
};
