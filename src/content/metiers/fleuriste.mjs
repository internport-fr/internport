// Fiche métier : fleuriste. Modèle des fiches : src/metiers.mjs.
import { SMIC, eur } from "../../data/salaires.mjs";
import { commun, auMoinsSmic, tableApprenti, guidesEleves } from "../../data/sources-metiers.mjs";

export default ({ ext, table }) => {
  const S = {
    ...commun(ext),
    onisep: ext("https://www.onisep.fr/ressources/univers-metier/metiers/fleuriste", "Onisep, fiche métier fleuriste"),
    cap: ext("https://www.onisep.fr/ressources/univers-formation/formations/lycees/cap-fleuriste", "Onisep, CAP fleuriste"),
    cidj: ext("https://www.cidj.com/s-orienter/metiers/fleuriste", "CIDJ, fiche métier fleuriste"),
    ccn: ext("https://travail-industrie.com/outils/conventions-collectives/fleuristes-animaux-familiers-salaires-dimanche-droits-idcc-1978", "convention collective des fleuristes, grille au 1er août 2026"),
    regl: ext("https://propulsebyca.fr/idees-business/fleuriste/reglementation-fleuriste", "Propulse by CA, la réglementation du fleuriste en 2026"),
  };
  return {
    slug: "fleuriste", quiz: "fleurs", nom: "Fleuriste", de: "de fleuriste", un: "un fleuriste",
    photo: "metier-fleuriste", published: "2026-12-30", modified: "2026-12-30",
    title: "Fleuriste : métier, salaire, études, avantages | Stagavis",
    h1: "Devenir fleuriste : le métier, le salaire et les études",
    description: "Le métier de fleuriste expliqué simplement : la vraie journée en boutique, les avantages et inconvénients, le CAP, le salaire en 2026 et comment le tester.",
    lead: "Un bouquet pour un rendez-vous, une couronne pour un enterrement, trente tables pour un mariage, parfois le même jour. Voici le métier derrière la vitrine, avec le froid, les seaux et les dimanches.",
    faits: [
      ["Diplôme d'entrée", "CAP, en 2 ans"],
      ["Salaire débutant", `${eur(SMIC.mois)} brut par mois`],
      ["Température de la boutique", "13 °C en moyenne"],
      ["Postes à pourvoir", "1 000 à 1 300 par an", "selon l'Onisep"],
    ],
    brief: `Un ou une fleuriste achète des fleurs et des plantes, les entretient, compose des bouquets et conseille les clients. C'est un métier à la fois manuel, artistique et commerçant, avec une boutique fraîche, des charges à porter et du travail le week-end. Le diplôme de base est le CAP fleuriste, en 2 ans après la 3e. Un débutant gagne environ le Smic, ${eur(SMIC.mois)} brut par mois. Aucun diplôme n'est obligatoire pour ouvrir une boutique, et la plupart des fleuristes finissent par travailler à leur compte.`,
    metier: `
<p>Une fleur coupée vit quelques jours. Tout le métier tourne autour de cette idée : acheter juste assez, garder au frais, recouper, changer l'eau, vendre au bon moment. Un fleuriste connaît près de 300 noms de fleurs et de plantes, et les soins de chacune (${S.onisep}).</p>
<p>Il compose aussi pour les grands moments : mariages, naissances, deuils. Il faut donc savoir écouter. Quelqu'un qui vient pour des obsèques n'attend pas la même chose que quelqu'un qui prépare une demande en mariage.</p>
<h3>Artiste, vendeur ou jardinier ?</h3>
<p>Les trois à la fois. On passe plus de temps qu'on ne croit à nettoyer des seaux, effeuiller des tiges et tenir la caisse. La création vient au milieu de tout ça.</p>`,
    journeeIntro: `<p>La journée suit la vie des fleurs : elles arrivent tôt, elles boivent, puis elles partent en bouquets. Voici le déroulé d'une boutique de quartier.</p>`,
    etapes: [
      ["À l'aube", "Acheter les fleurs", "Le patron va chez le grossiste ou au marché spécialisé, ou bien il reçoit sa livraison. Il choisit selon la saison, les prix et les commandes."],
      ["Avant l'ouverture", "Préparer les tiges", "Tu déballes, tu coupes, tu retires les feuilles du bas et tu mets dans l'eau propre. Tu écartes les fleurs fanées et tu refais la vitrine."],
      ["Le matin", "Les commandes du jour", "Bouquets à livrer, couronne pour une cérémonie, centres de table : tu travailles avec une heure de départ en tête."],
      ["L'après-midi", "Les clients", "On te donne un budget et une occasion, tu proposes. Entre deux ventes, tu arroses les plantes, tu rempotes, tu réponds au téléphone."],
      ["Le soir", "Fermer et compter", "La boutique ferme rarement avant 19 h 30. Ensuite, tu ranges, tu nettoies et tu notes ce qu'il faudra racheter demain."],
    ],
    journeeApres: `<h3>Quelques jours changent tout</h3>
<p>La Saint-Valentin, le 1er mai, la fête des Mères, la Toussaint et Noël font une bonne partie de l'année. Ces semaines-là, on prépare de grandes quantités à l'avance, et les congés attendent.</p>
<p>Sources : ${S.onisep} ; ${S.cidj}.</p>`,
    lieux: `${table("Où travailler comme fleuriste", ["Où", "Ce que tu y fais", "Le rythme"], [
      ["Boutique de quartier", "Tout : achat, entretien, bouquets, vente, livraisons.", "Du matin au soir, week-ends compris"],
      ["Magasin d'une chaîne", "Beaucoup de vente, avec des bouquets déjà définis.", "Horaires d'ouverture larges"],
      ["Jardinerie ou grande surface", "Un rayon à tenir, surtout des plantes.", "Plus régulier"],
      ["Atelier événementiel", "Mariages, hôtels, plateaux photo : de grandes installations.", "Irrégulier, parfois la nuit"],
    ])}
<p>Les petits commerces emploient plus de 85 % des salariés du métier (${S.onisep}).</p>`,
    oui: ["Tu as le sens des couleurs et des formes", "Tu aimes parler avec toutes sortes de gens", "Travailler avec les mains dans l'eau ne te gêne pas", "Tu es à l'aise avec l'idée de vendre", "Tu rêves d'avoir un jour ta boutique"],
    non: ["Tu es allergique au pollen", "Tu es frileux : il fait souvent 13 °C", "Tu veux garder tes samedis et tes dimanches", "Tu cherches un salaire qui monte vite"],
    plus: [
      ["Un travail créatif chaque jour", "Aucun bouquet n'est tout à fait le même, et les saisons changent la palette."],
      ["De vrais échanges", "Les gens viennent pour une raison qui compte. Tu participes à leurs grands moments."],
      ["L'indépendance est possible", "Aucun diplôme n'est obligatoire pour s'installer, et c'est l'évolution la plus courante selon l'Onisep."],
      ["Des week-ends garantis", "La convention prévoit au moins 11 week-ends libres par an pour les salariés (" + S.ccn + ")."],
      ["Des savoirs qui durent", "Botanique, couleurs, vente : utiles aussi en jardinerie, en décoration et dans l'événementiel."],
    ],
    moins: [
      ["Le froid et l'humidité", "On garde la boutique fraîche pour les fleurs, pas pour toi."],
      ["Les mains souffrent", "Eau, terre, épines, sécateur : coupures et peau sèche font partie du métier."],
      ["Le dimanche n'est pas payé plus", "Dans cette branche, il est compensé par des week-ends garantis, pas par une majoration."],
      ["Peu de postes", "1 000 à 1 300 par an dans toute la France : il faut parfois être prêt à bouger."],
      ["Un produit fragile", "Ce qui n'est pas vendu est jeté. Un patron y pense tous les matins."],
    ],
    apprend: `
<ul>
<li><b>Composer</b> : équilibrer des couleurs, des hauteurs, des matières.</li>
<li><b>Écouter</b> : comprendre une demande en trois questions.</li>
<li><b>Vendre</b> : proposer sans forcer, tenir un budget.</li>
<li><b>Acheter juste</b> : prévoir la demande, éviter les pertes.</li>
<li><b>Connaître le vivant</b> : noms, saisons, soins, maladies.</li>
</ul>
<p>Ce mélange de création et de commerce ouvre vers la décoration, le visuel de vitrine, l'événementiel ou la jardinerie.</p>`,
    devenir: `
<p>Aucun diplôme n'est imposé, mais le CAP fleuriste est celui que les employeurs attendent.</p>
${table("Les diplômes de la fleuristerie", ["Diplôme", "Après", "Durée", "Pour quoi faire"], [
      ["CAP fleuriste", "La 3e", "2 ans", "Apprendre les techniques et la vente"],
      ["Bac pro technicien conseil vente, univers jardinerie", "La 3e", "3 ans", "Travailler en jardinerie, avoir le bac"],
      ["BP fleuriste", "Un CAP", "2 ans", "Devenir très qualifié, diriger une boutique"],
      ["BTM ou BM fleuriste", "Un diplôme et de l'expérience", "Selon le centre", "Te perfectionner et gérer une entreprise"],
    ])}
<h3>Après la 3e</h3>
<p>En <b>apprentissage</b>, tu passes la plus grande partie du temps en boutique et tu es payé. En <b>lycée professionnel</b>, tu fais 14 semaines de stage sur les deux ans (${S.cap}). Choisis bien ta boutique : dans certaines, un apprenti fait surtout des bouquets ; dans d'autres, surtout de la caisse.</p>
<h3>Après le bac ou en reconversion</h3>
<p>Le CAP peut se préparer en un an après un autre CAP. Des adultes le passent chaque année après une première carrière. Fais d'abord une immersion en février ou en mai, quand la boutique tourne à plein : le site public ${S.immersion} peut t'aider.</p>
<p>Sources : ${S.onisep} ; ${S.cidj}.</p>`,
    salaire: `
<p>Un fleuriste salarié débute au Smic : ${eur(SMIC.mois)} brut par mois pour 35 heures, soit ${eur(SMIC.net)} net (${S.smic}). La grille de la branche monte ensuite par petits pas.</p>
${table("Salaire minimum d'un fleuriste salarié, pour 35 heures", ["Ta situation", "Coefficient", "Brut par mois"], [
      ["Sans diplôme", "110", auMoinsSmic(1882.18)],
      ["Avec un CAP", "210", eur(1913.55)],
      ["CAP et environ 2 ans d'expérience", "310", eur(1944.91)],
      ["Avec un BP", "410", eur(1976.29)],
      ["Très qualifié", "430", eur(2059.93)],
      ["Responsable", "510", eur(2159.27)],
    ])}
<p>S'y ajoute une prime d'ancienneté, de 3 % après trois ans dans l'entreprise. Source : ${S.ccn}, accord du 10 mars 2026.</p>
<h3>En apprentissage</h3>
${tableApprenti(table)}
<p>Les règles complètes : <a href="/guides/stage-ou-alternance">Stage ou alternance</a>.</p>
<h3>À son compte</h3>
<p>Le revenu dépend du quartier, du loyer et des fleurs perdues. Une bonne gestion compte autant qu'un beau bouquet.</p>`,
    debouches: `
<p>Entre 1 000 et 1 300 postes sont à pourvoir chaque année, surtout dans de petites boutiques (${S.onisep}). C'est peu à l'échelle du pays : une bonne expérience d'apprentissage et la possibilité de changer de ville font la différence.</p>
<h3>Comment évoluer</h3>
<ol>
<li><b>Employé fleuriste</b> : préparation, bouquets, vente.</li>
<li><b>Fleuriste qualifié</b> : tu prends en charge les mariages, les deuils et les grandes commandes.</li>
<li><b>Responsable</b> de boutique ou de rayon.</li>
<li><b>À ton compte</b> : boutique, atelier sans vitrine ou franchise.</li>
<li><b>Autres voies</b> : décoration d'événements, conseil en jardinerie, enseignement.</li>
</ol>
<h3>Ouvrir sa boutique : ce qu'il faut savoir</h3>
<p>Le métier n'est pas réglementé : aucun diplôme n'est exigé pour s'installer (${S.regl}). Le budget, lui, varie beaucoup : le CIDJ cite environ 20 000 € dans un village et jusqu'à 300 000 € en ville (${S.cidj}). Travaille d'abord quelques années chez quelqu'un d'autre, surtout pour apprendre à acheter.</p>`,
    tester: `
<p>Choisis une vraie semaine de travail, pas la plus calme. C'est en voyant les seaux et les livraisons que tu sauras.</p>
<h3>Ton stage de 3e ou de 2de chez un fleuriste</h3>
<p>Tu peux observer, aider à nettoyer les tiges ou à ranger, sous contrôle et sans machine, pendant 7 heures par jour au maximum (${S.eleve}). Passe en boutique un mardi ou un mercredi matin. Évite la semaine de la Saint-Valentin et celle de la fête des Mères pour demander. Prévois un pull et des chaussures fermées.</p>
${guidesEleves}`,
    ou: ["Fleuriste de quartier", "Jardinerie", "Marché aux fleurs ou grossiste", "Décorateur de mariages", "Service des espaces verts de ta ville"],
    questions: ["Quelle part de vos fleurs jetez-vous ?", "Comment préparez-vous la fête des Mères ?", "Combien de temps passez-vous vraiment à composer ?", "Quelle demande vous a le plus marqué ?", "Que faut-il savoir avant d'ouvrir une boutique ?"],
    testerApres: "",
    proches: [
      ["jardinier-paysagiste", "Jardinier-paysagiste", "Les plantes en grand et en plein air, avec moins de vente."],
      ["horticulteur", "Horticulteur", "Faire pousser les fleurs que le fleuriste achète."],
      ["decorateur", "Décorateur", "Composer un espace entier : couleurs, meubles, lumière."],
      ["wedding-planner", "Organisateur de mariages", "Coordonner tous les métiers du grand jour, fleuriste compris."],
      ["vendeur", "Vendeur", "Le même contact avec les clients, dans tous les domaines."],
    ],
    faq: [
      ["Quel diplôme faut-il pour devenir fleuriste ?", "Le CAP fleuriste, en 2 ans après la 3e, est le diplôme de référence. Il n'est pas obligatoire, mais les employeurs le demandent souvent. Un brevet professionnel en 2 ans permet ensuite de devenir très qualifié et de diriger une boutique."],
      ["Combien gagne un fleuriste ?", `Un salarié débute au Smic, soit ${eur(SMIC.mois)} brut par mois. Avec un CAP, le minimum de la branche est de ${eur(1913.55)} brut, et de ${eur(1976.29)} avec un BP. Pour un fleuriste à son compte, il n'y a pas de salaire fixe : tout dépend de la boutique.`],
      ["Peut-on ouvrir une boutique de fleurs sans diplôme ?", "Oui, le métier n'est pas réglementé : aucun diplôme n'est exigé pour s'installer. En pratique, il vaut mieux avoir travaillé plusieurs années en boutique, car savoir acheter, conserver et fixer un prix est aussi important que savoir composer."],
      ["Quels sont les horaires d'un fleuriste ?", "La journée commence souvent tôt, avec l'achat ou la livraison des fleurs, et la boutique ferme rarement avant 19 h 30. Le samedi, le dimanche et les jours de fête sont travaillés. Les salariés ont au moins 11 week-ends garantis par an."],
      ["Faut-il être doué en dessin pour être fleuriste ?", "Non. Il faut un œil pour les couleurs et l'équilibre, et ça s'apprend avec des règles simples et beaucoup de pratique. L'écoute du client, la rapidité et la résistance au froid comptent autant que le talent artistique."],
      ["Est-ce un métier d'avenir ?", "Les postes existent mais restent peu nombreux : entre 1 000 et 1 300 par an selon l'Onisep. Les chances sont meilleures avec un bon apprentissage, de la mobilité et une double compétence, par exemple l'événementiel ou la jardinerie."],
      ["Comment demander un stage de 3e chez un fleuriste ?", "Va directement en boutique un matin de semaine, avec tes dates et le nom de ton collège. Dis pourquoi ce métier t'attire en une phrase. Évite les semaines de fêtes. La convention doit être signée avant ton arrivée."],
    ],
  };
};
