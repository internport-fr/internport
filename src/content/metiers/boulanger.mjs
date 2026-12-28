// Fiche métier : boulanger. Modèle des fiches : src/metiers.mjs.
import { SMIC, H_MOIS, APPRENTI, eur, eur2 } from "../../data/salaires.mjs";

export default ({ ext, table }) => {
  const S = {
    onisep: ext("https://www.onisep.fr/ressources/univers-metier/metiers/boulanger-boulangere", "Onisep, fiche métier boulanger"),
    cap: ext("https://www.onisep.fr/ressources/univers-formation/formations/lycees/cap-boulanger", "Onisep, CAP boulanger"),
    bac: ext("https://www.onisep.fr/ressources/univers-formation/formations/lycees/bac-pro-boulangerie-patisserie-option-a-boulangerie", "Onisep, bac pro boulangerie pâtisserie"),
    sp: ext("https://entreprendre.service-public.gouv.fr/vosdroits/F38497", "Service-Public, conditions pour être boulanger"),
    smic: ext("https://www.service-public.gouv.fr/particuliers/vosdroits/F2300", "Service-Public, montant du Smic"),
    app: ext("https://www.service-public.gouv.fr/particuliers/vosdroits/F2918", "Service-Public, contrat d'apprentissage"),
    mineur: ext("https://www.service-public.gouv.fr/particuliers/vosdroits/F2216", "Service-Public, durée du travail des moins de 18 ans"),
    nuit: ext("https://code.travail.gouv.fr/code-du-travail/r3163-3", "Code du travail, article R3163-3"),
    eleve: ext("https://www.service-public.gouv.fr/particuliers/vosdroits/F1882", "Service-Public, stages des moins de 16 ans"),
    ccn: ext("https://travail-industrie.com/outils/conventions-collectives/boulangerie-artisanale-idcc-843", "détail de la convention, article par article"),
    ccnOff: ext("https://code.travail.gouv.fr/contribution/843-quel-est-le-salaire-minimum", "Code du travail numérique, salaire minimum en boulangerie artisanale"),
    bmo: ext("https://www.francetravail.org/opendata/enquete-besoins-en-main-doeuvre.html?type=article", "France Travail, enquête Besoins en main-d'œuvre 2026"),
    inrs: ext("https://www.inrs.fr/metiers/commerce-service/boulangerie-patisserie.html", "INRS, les risques du métier en boulangerie"),
    cnbpf: ext("https://boulangerie.org/wp-content/uploads/DP-FDP-2025.pdf", "Confédération nationale de la boulangerie-pâtisserie, dossier 2025"),
    unesco: ext("https://ich.unesco.org/fr/RL/les-savoir-faire-artisanaux-et-la-culture-de-la-baguette-de-pain-01883", "Unesco"),
    jt: ext("https://www.youschool.fr/metiers-de-bouche/boulanger/journee-type-boulanger", "YouSchool, la journée type d'un boulanger"),
    mapa: ext("https://www.mapa-assurances.fr/boulangerie/journee-type", "MAPA, une journée en boulangerie"),
    immersion: ext("https://immersion-facile.beta.gouv.fr/", "Immersion Facilitée"),
  };
  // Grille nationale de la boulangerie artisanale (avenant n° 139, 1er janvier 2026), en euros bruts par heure.
  const mois = (h) => eur(h <= SMIC.heure ? SMIC.mois : h * H_MOIS);
  const grille = [
    ["Sans diplôme", SMIC.heure], ["CAP, à l'embauche", 12.53], ["CAP, après un an", 12.78],
    ["Tu sais tenir tous les postes, ou BP", 13.31], ["Brevet de maîtrise, ou tu coordonnes l'équipe", 13.54], ["Adjoint du patron", 14.59],
  ];
  // Enquête BMO 2026 : somme des bassins d'emploi du fichier officiel, métier « Boulangers, pâtissiers ».
  const BMO = { projets: 14465, difficiles: 7723 };
  const bmoPct = Math.round((BMO.difficiles / BMO.projets) * 100);

  return {
    slug: "boulanger", quiz: "boulange", nom: "Boulanger", de: "de boulanger", un: "un boulanger",
    photo: "metier-boulanger", published: "2026-12-28", modified: "2026-12-28",
    title: "Boulanger : métier, salaire, études, avantages | Stagavis",
    h1: "Devenir boulanger : le métier, le salaire et les études",
    description: "Le métier de boulanger expliqué simplement : la journée type, les avantages et inconvénients, le CAP, le salaire en 2026, l'évolution et comment le tester.",
    lead: "Faire du pain de ses mains, tôt le matin, et voir les gens repartir avec. Voici à quoi ressemble vraiment le métier, ce qu'il paie, et comment y entrer après la 3e, après le bac ou plus tard.",
    faits: [
      ["Diplôme d'entrée", "CAP, en 2 ans"],
      ["Salaire débutant", `${eur(SMIC.mois)} brut par mois`],
      ["Début de journée", "Vers 4 h du matin"],
      ["Embauches prévues en 2026", BMO.projets.toLocaleString("fr-FR").replace(/\s/g, " "), "boulangers et pâtissiers"],
    ],
    brief: `Un boulanger ou une boulangère fabrique du pain et des viennoiseries : il pétrit la pâte, la laisse lever, la façonne et la cuit, plusieurs fois par jour. La journée commence souvent vers 4 h du matin, week-ends compris. Pour entrer dans le métier, le diplôme de base est le CAP boulanger, en 2 ans après la 3e, le plus souvent en apprentissage. Un débutant gagne environ le Smic : ${eur(SMIC.mois)} brut par mois, soit ${eur(SMIC.net)} net. Les employeurs ont du mal à recruter, et un boulanger qualifié peut ouvrir sa propre boutique.`,
    metier: `
<p>Le boulanger transforme de la farine, de l'eau, du sel et de la levure (ou du levain) en pain. Il fait aussi des croissants, des brioches et souvent des sandwichs, des pizzas ou des quiches. Dans une petite boutique, il passe parfois du fournil, la pièce où l'on fabrique le pain, au comptoir quand il y a du monde.</p>
<p>S'il est patron, il ajoute un deuxième métier au premier : commander les matières premières, suivre les ventes, tenir les comptes et diriger une équipe (${S.onisep}).</p>
<h3>Boulanger ou pâtissier : quelle différence ?</h3>
<p>Le boulanger travaille surtout des pâtes qui lèvent : pains, croissants, brioches. Le pâtissier fait des gâteaux, des crèmes, des entremets et des décors. Beaucoup de boutiques font les deux, mais ce sont deux CAP différents.</p>
<h3>Tout le monde ne peut pas s'appeler « boulangerie »</h3>
<p>Pour utiliser ce nom, il faut pétrir, faire lever, mettre en forme et cuire le pain sur le lieu de vente, sans jamais congeler la pâte ni le pain. Sinon, l'amende peut aller jusqu'à 300 000 € (${S.sp}, fiche vérifiée le 21 février 2026). Un magasin qui réchauffe du pain livré n'est donc pas une boulangerie. Si tu cherches un stage ou un patron, vérifie ce point : c'est là que tu apprendras tout le métier.</p>`,
    journeeIntro: `<p>Le boulanger ne fait pas un pain après l'autre : il mène plusieurs pâtes en même temps. Pendant qu'une lève, une autre est mise en forme et une troisième cuit. Selon l'Onisep, il sort ainsi 3 à 10 fournées par jour. Voici un exemple de journée en boulangerie artisanale ; les heures changent d'une boutique à l'autre.</p>`,
    etapes: [
      ["Vers 4 h", "Lancer le four et les premières cuissons", "Certaines boulangeries préparent les premières pâtes la veille : elles sont prêtes à cuire à l'arrivée. Ailleurs, tout commence par le pétrissage. Pendant que la première pâte lève, tu lances la suivante."],
      ["De 5 h à 7 h", "Remplir la boutique", "Baguettes, pains spéciaux, croissants : tout doit être prêt pour l'ouverture, souvent vers 7 h. C'est le moment le plus intense."],
      ["De 7 h à 11 h", "Enchaîner les fournées", "Tu cuis en plusieurs fois pour avoir du pain frais toute la matinée. Entre deux fournées, tu fais les commandes et les sandwichs, ou tu aides à la vente."],
      ["En fin de matinée", "Préparer le lendemain", "Tu prépares ce qui peut l'être pour le jour suivant, tu vérifies les stocks de farine et de beurre, puis tu nettoies les machines et le sol."],
      ["L'après-midi", "Repos, ou deuxième service", "Le salarié du matin a fini. Dans certaines boutiques, quelqu'un cuit encore pour la sortie des bureaux."],
    ],
    journeeApres: `<p>Avec des pâtes préparées la veille, on peut commencer un peu plus tard. Un patron, lui, reste souvent pour la boutique, les commandes et les papiers, parfois jusqu'à la fermeture. Pose la question en entretien : c'est ce qui change le plus d'une maison à l'autre.</p>
<h3>Les étapes d'une fournée</h3>
<p>Peser, pétrir, laisser lever, diviser et donner la forme, laisser lever encore, entailler, cuire, laisser refroidir. Compte environ 5 heures par fournée, d'où l'intérêt d'en mener plusieurs à la fois.</p>
<p>Sources : ${S.onisep} ; ${S.jt} ; ${S.mapa}.</p>`,
    lieux: `${table("Les trois grands lieux de travail", ["Où", "Ce que tu y fais", "Le rythme"], [
      ["Boulangerie artisanale", "Tout, de la pesée à la cuisson. Souvent seul au fournil ou avec un apprenti.", "Très tôt le matin, week-ends et jours fériés"],
      ["Boulangerie industrielle", "Tu règles et tu surveilles les machines, tu contrôles la fabrication.", "En équipe, à horaires tournants"],
      ["Grande surface", "Un travail plus limité : le pain arrive souvent précuit.", "Horaires plus légers"],
    ])}
<p>L'artisanat compte environ 35 000 boulangeries-pâtisseries, 178 100 emplois salariés et 32 280 apprentis en France (${S.cnbpf}). Il y a donc presque toujours une boulangerie près de chez toi pour poser tes questions.</p>
<p>Source pour les lieux et les rythmes : ${S.onisep}.</p>`,
    oui: ["Tu aimes fabriquer avec tes mains et voir le résultat le jour même", "Te lever tôt ne te fait pas peur, et tu sais te coucher tôt", "Tu es précis : tu suis une recette au gramme et à la minute", "Tu tiens debout longtemps et tu supportes la chaleur", "Tu te vois un jour à la tête de ta boutique"],
    non: ["Tes week-ends et tes soirées avec tes amis comptent beaucoup", "Tu as de l'asthme ou une allergie à la farine : parles-en d'abord à un médecin", "Tu as des problèmes de dos", "Tu t'ennuies quand il faut refaire les mêmes gestes chaque jour"],
    plus: [
      ["Le métier recrute", `En 2026, les employeurs prévoient ${BMO.projets.toLocaleString("fr-FR").replace(/\s/g, " ")} embauches de boulangers et de pâtissiers, et en jugent ${bmoPct} % difficiles à réaliser (${S.bmo}).`],
      ["On y entre vite, sans le bac", "Un CAP de 2 ans suffit, et l'apprentissage te paie pendant que tu apprends."],
      ["Le résultat est concret", "Le pain que tu fais la nuit est mangé le jour même. Tu vois tout de suite si c'est réussi."],
      ["Tu peux devenir ton patron", "Avec un CAP, tu as le droit d'ouvrir une boulangerie."],
      ["Ça s'exporte", "Le pain français est réputé, et la culture de la baguette est inscrite au patrimoine de l'" + S.unesco + ". L'Onisep cite les États-Unis, l'Amérique du Sud et le Japon."],
    ],
    moins: [
      ["Les horaires", "Début vers 4 h, travail le week-end et les jours fériés. Le reste de ta vie doit suivre ce rythme."],
      ["Un métier physique", `Debout, dans la chaleur, avec des charges à porter : l'INRS cite les douleurs au dos, les brûlures et les chutes (${S.inrs}).`],
      ["La farine dans l'air", "C'est la première cause d'asthme professionnel, selon l'INRS. Une bonne aspiration et des gestes propres réduisent le risque."],
      ["Un salaire de départ modeste", "Proche du Smic les premières années, avant les majorations de nuit et du dimanche."],
      ["À ton compte, de longues journées", "La fabrication le matin, la boutique et la gestion ensuite."],
    ],
    apprend: `
<ul>
<li><b>La précision</b> : quelques grammes de sel ou quelques degrés de trop, et la fournée est ratée.</li>
<li><b>L'organisation</b> : pendant qu'une pâte lève, une autre cuit. Tu apprends à mener plusieurs choses à la fois.</li>
<li><b>La régularité</b> : refaire aussi bien le mardi que le samedi, même fatigué.</li>
<li><b>L'hygiène et la sécurité</b> : des règles strictes, utiles dans tous les métiers de l'alimentation.</li>
<li><b>Le contact</b> : écouter les clients, travailler avec l'équipe de vente, transmettre à un apprenti.</li>
<li><b>La gestion</b> : prix, stocks, commandes, si tu montes en responsabilité.</li>
</ul>
<p>Rien n'est perdu si tu changes de voie : ces réflexes servent en cuisine, en pâtisserie, dans l'industrie alimentaire et dans le commerce.</p>`,
    devenir: `
<p>Le chemin le plus simple est le CAP boulanger, en apprentissage. Les autres diplômes servent à te spécialiser, à encadrer ou à mieux gérer ton entreprise.</p>
${table("Les diplômes de la boulangerie", ["Diplôme", "Après", "Durée", "Pour quoi faire"], [
      ["CAP boulanger", "La 3e", "2 ans", "Apprendre le métier et travailler tout de suite"],
      ["CS boulangerie spécialisée ou techniques du tour", "Un CAP", "1 an", "Te perfectionner : pains spéciaux, pâtes feuilletées"],
      ["Bac pro boulangerie pâtisserie", "La 3e", "3 ans", "Avoir le niveau bac et pouvoir encadrer"],
      ["BP boulanger", "Un CAP", "2 ans", "Devenir très qualifié et préparer ton installation"],
      ["BM (brevet de maîtrise)", "Un diplôme et de l'expérience", "2 ans", "Diriger une entreprise, niveau bac + 2"],
    ])}
<h3>Après la 3e</h3>
<p>Deux façons de préparer le CAP. En <b>apprentissage</b> : tu signes un contrat avec un boulanger, tu alternes entre le fournil et le centre de formation, et tu es payé. En <b>lycée professionnel</b> : tu restes élève, avec 16 semaines de stage sur les deux ans (${S.cap}). L'apprentissage est possible dès 16 ans, ou dès 15 ans si tu as fini ta 3e.</p>
<p>Bon à savoir : avant 18 ans, un apprenti boulanger peut commencer à 4 h au plus tôt, et seulement si l'inspection du travail l'a autorisé (${S.nuit}). Il peut aussi travailler le dimanche, avec deux jours de repos d'affilée dans la semaine (${S.mineur}).</p>
<h3>Après le bac ou un autre diplôme</h3>
<p>Tu n'as pas à repartir de zéro. Si tu as déjà un diplôme de niveau égal ou supérieur au CAP, tu es en général dispensé des matières générales, et certains centres proposent le CAP en un an. Demande au centre de formation quelles matières tu gardes.</p>
<h3>En reconversion</h3>
<p>L'apprentissage est ouvert jusqu'à 29 ans révolus, avec des exceptions au-delà (${S.app}). Plus tard, tu peux passer par la formation continue ou t'inscrire à l'examen en candidat libre. Avant de quitter ton travail, passe quelques jours dans un fournil : le site public ${S.immersion} aide à trouver une entreprise d'accueil et à remplir la convention.</p>
<p>Sources pour les diplômes : ${S.onisep}, ${S.bac}.</p>`,
    salaire: `
<p>Un boulanger débutant gagne ${eur(SMIC.mois)} brut par mois pour 35 heures, soit environ ${eur(SMIC.net)} net : c'est le Smic (${S.smic}, au ${SMIC.depuis}). Le salaire monte ensuite avec le diplôme et l'autonomie.</p>
${table("Salaire minimum en boulangerie artisanale en 2026, pour 35 heures par semaine", ["Ta situation", "Brut par heure", "Brut par mois"], grille.map(([k, h]) => [k, eur2(h), mois(h)]))}
<p>Ce sont des minimums : un patron peut payer plus, et le manque de candidats te donne un argument pour négocier. En Île-de-France et dans les Bouches-du-Rhône, la grille est plus élevée. À vérifier au début de 2027 : une nouvelle grille est signée presque chaque année.</p>
<h3>Ce qui s'ajoute</h3>
<ul>
<li><b>La nuit</b> : 25 % de plus pour chaque heure entre 20 h et 6 h.</li>
<li><b>Le dimanche</b> : 20 % de plus, qui s'ajoutent à la majoration de nuit.</li>
<li><b>La prime de fin d'année</b> : 4,75 % du salaire brut de 2026, puis 5 % en 2027, après un an dans l'entreprise.</li>
</ul>
<p>Sources : convention collective de la boulangerie artisanale, avenant n° 139 du 14 janvier 2026 (${S.ccnOff}) ; ${S.ccn}.</p>
<h3>En apprentissage</h3>
${table(`Salaire minimum brut par mois d'un apprenti (Smic au ${SMIC.depuis})`, ["Âge", "1re année", "2e année"], APPRENTI.map(([a, x, y]) => [a, eur((SMIC.mois * x) / 100), eur((SMIC.mois * y) / 100)]))}
<p>Les règles complètes sont dans notre guide <a href="/guides/stage-ou-alternance">Stage ou alternance</a>.</p>
<h3>À son compte</h3>
<p>Un patron n'a pas de salaire fixe. Ce qu'il garde dépend des ventes, du loyer, des salaires et du remboursement de son prêt. Méfie-toi des chiffres moyens que tu lis en ligne : ils changent beaucoup d'une boutique à l'autre.</p>`,
    debouches: `
<p>Le travail ne manque pas. L'Onisep parle de crise du recrutement, à cause du manque de personnes formées et des départs à la retraite. L'enquête de France Travail le confirme : ${bmoPct} % des embauches prévues en 2026 sont jugées difficiles par les employeurs (${S.bmo}).</p>
<h3>Comment évoluer</h3>
<ol>
<li><b>Ouvrier boulanger</b> : tu apprends à tenir chaque poste, de la pesée au four.</li>
<li><b>Responsable de fabrication</b> : tu organises le fournil, dans une grande boutique, une usine ou une grande surface.</li>
<li><b>Patron</b> : tu reprends une boulangerie ou tu en ouvres une.</li>
<li><b>Autres voies</b> : formateur, boulanger d'essai chez un meunier (il teste les farines), technico-commercial chez un fabricant de fours ou de pétrins, ou départ à l'étranger.</li>
</ol>
<h3>Ouvrir sa boulangerie : les conditions</h3>
<p>Le métier est réglementé. Il faut un CAP, un BEP ou un bac pro de la spécialité, ou bien 3 ans d'expérience dans le métier, reconnus par la chambre de métiers et de l'artisanat (${S.sp}). Il faut aussi un local, du matériel et presque toujours un prêt. Quelques années comme salarié avant de te lancer t'apprennent aussi à gérer une équipe et des stocks.</p>`,
    tester: `
<p>Quelques jours dans un fournil en disent plus que n'importe quelle fiche. Tu sauras vite si le rythme te convient.</p>
<h3>Ton stage de 3e ou de 2de en boulangerie</h3>
<p>Il y a une boulangerie dans presque tous les quartiers, donc plusieurs portes où frapper. Tu observes, tu peux aider à de petites tâches, mais tu n'as pas le droit d'utiliser les machines comme le pétrin ou le four, et la semaine ne dépasse pas 35 heures, à 7 heures par jour (${S.eleve}). Le bon moment pour demander : en début d'après-midi, quand la boutique est calme. Jamais le samedi matin.</p>
<p>Pour la suite : <a href="/guides/stage-de-3e">le guide du stage de 3e</a>, <a href="/guides/stage-de-seconde">celui du stage de seconde</a> et <a href="/guides/lettre-motivation-stage-3e-seconde">des modèles de lettre</a>.</p>`,
    ou: ["Boulangerie artisanale de ton quartier", "Pâtisserie ou chocolaterie", "Rayon boulangerie d'un supermarché", "Moulin ou minoterie"],
    questions: ["À quelle heure vous couchez-vous pour tenir le rythme ?", "Quelle étape ratez-vous encore de temps en temps ?", "Que faites-vous du pain invendu ?", "Qu'est-ce que vous auriez aimé savoir avant de vous installer ?", "Si vous embauchiez un apprenti demain, que regarderiez-vous en premier ?"],
    testerApres: `<h3>Côté vente</h3>
<p>Un job étudiant au comptoir montre l'autre moitié du métier : les clients, les heures de pointe, les commandes. Lis le témoignage publié sur <a href="/entreprises/mie-caline">la Mie Câline, à Bayonne</a>.</p>`,
    proches: [
      ["patissier", "Pâtissier", "Gâteaux, crèmes et décors. Plus de création et de finition, moins de pâtes qui lèvent."],
      ["chocolatier", "Chocolatier-confiseur", "Bonbons, tablettes, moulages. Un travail de précision, très chargé à Noël et à Pâques."],
      ["cuisinier", "Cuisinier", "Le même goût de fabriquer, avec un travail en soirée plutôt qu'à l'aube."],
      ["boucher", "Boucher", "Un autre artisan de l'alimentation, avec beaucoup de conseil au client."],
      ["fromager", "Fromager", "Choisir, affiner et vendre : moins de fabrication, plus de contact."],
    ],
    faq: [
      ["Quel diplôme faut-il pour devenir boulanger ?", "Le CAP boulanger, qui se prépare en 2 ans après la 3e, le plus souvent en apprentissage. Tu peux aussi faire un bac pro boulangerie pâtisserie en 3 ans. Après un CAP, un brevet professionnel en 2 ans permet de se perfectionner et de préparer son installation."],
      ["Combien gagne un boulanger en 2026 ?", `Un débutant gagne environ le Smic, soit ${eur(SMIC.mois)} brut par mois (${eur(SMIC.net)} net). En boulangerie artisanale, le minimum passe à ${mois(12.78)} brut un an après l'embauche avec un CAP, et à ${mois(13.31)} brut quand on sait tenir tous les postes. Les heures de nuit et du dimanche sont payées en plus.`],
      ["À quelle heure se lève un boulanger ?", "La journée commence en général vers 4 h du matin en boulangerie artisanale, donc le réveil sonne encore plus tôt. Les horaires sont plus légers dans les grandes surfaces, où le pain arrive précuit, et tournants dans l'industrie. Un apprenti de moins de 18 ans ne peut pas commencer avant 4 h, et il faut une autorisation."],
      ["Peut-on devenir boulanger sans diplôme ?", "Oui, comme salarié : un patron qualifié peut t'embaucher et te former, sous son contrôle. Pour t'installer, il faut soit un diplôme de la spécialité, soit 3 ans d'expérience dans le métier, à faire reconnaître par la chambre de métiers et de l'artisanat. Le CAP reste la voie la plus sûre, car il fait aussi monter ton salaire."],
      ["Est-ce un métier d'avenir ?", `Oui pour l'emploi : les employeurs prévoient ${BMO.projets.toLocaleString("fr-FR").replace(/\s/g, " ")} embauches de boulangers et de pâtissiers en 2026, et en jugent ${bmoPct} % difficiles à réaliser. S'installer reste un projet d'entreprise, avec un prêt et des risques : il se prépare avec plusieurs années d'expérience.`],
      ["Quelle est la différence entre un boulanger et un pâtissier ?", "Le boulanger travaille surtout des pâtes qui lèvent : pain, baguette, croissant, brioche. Le pâtissier fait des gâteaux, des entremets, des crèmes et des décors. Ce sont deux CAP différents, et rien n'empêche de passer l'un puis l'autre pour tout proposer dans sa boutique."],
      ["Peut-on faire son stage de 3e dans une boulangerie ?", "Oui, avec une convention signée avant le premier jour. Tu observes et tu peux aider un peu, sans toucher aux machines. Tu fais 7 heures par jour au maximum. Demande directement en boutique à une heure calme, en début d'après-midi, avec tes dates écrites sur un papier."],
    ],
  };
};
