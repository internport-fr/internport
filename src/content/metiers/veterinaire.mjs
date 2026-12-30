// Fiche métier : vétérinaire. Modèle des fiches : src/metiers.mjs.
import { eur } from "../../data/salaires.mjs";
import { commun, bmo, guidesEleves } from "../../data/sources-metiers.mjs";

export default ({ ext, table }) => {
  const S = {
    ...commun(ext),
    onisep: ext("https://www.onisep.fr/ressources/univers-metier/metiers/veterinaire", "Onisep, fiche métier vétérinaire"),
    ecoles: ext("https://www.onisep.fr/formation/les-principaux-domaines-de-formation/les-ecoles-veterinaires", "Onisep, les écoles vétérinaires"),
    morgane: ext("https://www.letudiant.fr/metiers/metiers---portraits-de-pros/une-journee-avec-une-veterinaire-on-fait-tous-les-metiers-de-la-sante-a-la-fois.html", "L'Étudiant, une journée avec Morgane, vétérinaire"),
    ccn: ext("https://travail-industrie.com/outils/conventions-collectives/veterinaires-praticiens-salaries-grille-salaires-gardes-droits-idcc-2564", "convention des vétérinaires salariés, grille 2026"),
    exces: ext("https://www.letudiant.fr/etudes/ecole-ingenieur/former-plus-de-veterinaires-un-objectif-atteint-mais-des-defis-encore-a-relever.html", "L'Étudiant, former plus de vétérinaires"),
  };
  const B = bmo(1471, 1093);
  return {
    slug: "veterinaire", quiz: "veto", nom: "Vétérinaire", de: "de vétérinaire", un: "un vétérinaire",
    photo: "metier-veterinaire", published: "2026-12-30", modified: "2026-12-30",
    title: "Vétérinaire : études, salaire, journée type | Stagavis",
    h1: "Devenir vétérinaire : le métier, le salaire et les études",
    description: "Le métier de vétérinaire expliqué simplement : la vraie journée, les concours et le nombre de places, le salaire en 2026, les bons côtés et les plus durs.",
    lead: "Aimer les animaux ne suffit pas : il faut aussi aimer les sciences, les urgences et les conversations difficiles avec leurs maîtres. Voici le métier en vrai, et tous les chemins pour entrer en école.",
    faits: [
      ["Durée des études", "6 ans au minimum", "après le bac"],
      ["Salaire débutant", `${eur(2729.92)} brut par mois`, "minimum, à 35 heures"],
      ["Places en écoles publiques", "724 en 2026", "dont 280 juste après le bac"],
      ["Embauches prévues en 2026", B.n],
    ],
    brief: `Un ou une vétérinaire soigne et opère des animaux, conseille leurs propriétaires et surveille la santé des élevages. Il faut le diplôme d'État de docteur vétérinaire, en 6 ans au minimum après le bac, et une inscription à l'Ordre. L'entrée se joue sur concours : 724 places dans les quatre écoles publiques en 2026, dont 280 pour les élèves de terminale. Un vétérinaire salarié débute à ${eur(2729.92)} brut par mois au minimum. Le métier recrute, mais il demande des gardes et une vraie solidité émotionnelle.`,
    metier: `
<p>Un vétérinaire fait à lui seul le travail de plusieurs médecins : il examine, vaccine, fait des analyses et des radios, soigne les dents, opère, puis explique. Son patient ne dit pas où il a mal. Il faut donc observer, toucher, et poser les bonnes questions au propriétaire.</p>
<p>Il s'occupe aussi de nous : contrôler les élevages et les aliments, repérer une maladie qui peut passer de l'animal à l'humain (${S.onisep}).</p>
<h3>Chiens et chats, vaches ou chevaux ?</h3>
<ul>
<li><b>Animaux de compagnie</b> : chiens, chats, lapins, oiseaux, en cabinet ou en clinique. C'est l'exercice le plus courant.</li>
<li><b>Rurale</b> : bovins, moutons, cochons, directement à la ferme. Beaucoup de route et de grands gabarits.</li>
<li><b>Mixte</b> : les deux à la fois, à la campagne.</li>
<li><b>Équine</b> : chevaux seulement.</li>
<li><b>Sans clinique</b> : laboratoire, industrie, recherche, armée, services de l'État.</li>
</ul>
<p>Travailler dans un zoo ? C'est possible, mais l'Onisep prévient que ces emplois sont très rares.</p>`,
    journeeIntro: `<p>En clinique pour animaux de compagnie, la journée se partage souvent entre le bloc et la salle de consultation. Voici un exemple, inspiré de la journée de Morgane, jeune vétérinaire en Île-de-France suivie par L'Étudiant.</p>`,
    etapes: [
      ["En arrivant", "Voir les animaux hospitalisés", "Température, pansement, appétit, traitement. Tu appelles les propriétaires qui attendent des nouvelles depuis la veille."],
      ["Le matin", "Opérer", "Stérilisations, détartrages, parfois une chirurgie plus lourde. Opérer tôt laisse le temps de surveiller le réveil dans la journée."],
      ["Vers midi", "Résultats et papiers", "Analyses à lire, ordonnances, comptes rendus, devis. Une urgence peut tout décaler."],
      ["L'après-midi", "Une dizaine de consultations", "Vaccin, boiterie, contrôle, chat qui ne mange plus. Parfois une euthanasie : il faut soigner l'animal et accompagner la personne."],
      ["Le soir", "Transmettre, puis la garde", "Tu passes les consignes à l'équipe. Certains soirs et week-ends, tu restes joignable pour les urgences."],
    ],
    journeeApres: `<h3>À la campagne, la voiture remplace la salle d'attente</h3>
<p>Un vétérinaire rural passe d'une ferme à l'autre : un vêlage au petit matin, des prises de sang sur un troupeau, un conseil sur l'alimentation. Il travaille dehors, par tous les temps, avec des animaux qui pèsent dix fois son poids.</p>
<p>Sources : ${S.morgane} ; ${S.onisep}.</p>`,
    lieux: `${table("Où travailler comme vétérinaire", ["Où", "Ce que tu y fais", "Le rythme"], [
      ["Cabinet ou clinique", "Consultations, chirurgie, conseils.", "En journée, samedis et gardes"],
      ["Centre hospitalier vétérinaire", "Cas graves, spécialités, urgences.", "Jour et nuit, en équipe"],
      ["Campagne", "Élevages et animaux de compagnie.", "Beaucoup de route, gardes fréquentes"],
      ["Services de l'État, armée", "Contrôles sanitaires, épidémies, animaux militaires.", "Horaires plus réguliers"],
      ["Industrie, laboratoire, recherche", "Médicaments, alimentation animale, analyses.", "Horaires de bureau"],
    ])}
<p>Source : ${S.onisep}.</p>`,
    oui: ["Les sciences te plaisent vraiment, surtout la biologie", "Tu gardes la tête froide devant une blessure", "Tu es prêt à étudier au moins 6 ans", "Tu sais parler à des gens inquiets", "Tu aimes chercher la cause d'un problème"],
    non: ["Tu veux surtout passer du temps avec des animaux : d'autres métiers le permettent plus", "Tu supportes mal l'idée de l'euthanasie", "Tu tiens à ne jamais travailler le soir ou le week-end", "Tu es allergique aux poils"],
    plus: [
      ["Un métier utile et varié", "Dentiste, chirurgien, radiologue, conseiller : tout ça dans une même journée."],
      ["De l'emploi à la sortie", `98 % de taux d'emploi deux ans après l'école, selon l'enquête 2025 du ministère de l'Agriculture (${S.ecoles}).`],
      ["Beaucoup d'exercices possibles", "Ville, campagne, chevaux, recherche, santé publique : tu peux changer sans refaire tes études."],
      ["Un diplôme reconnu en Europe", "Il permet d'exercer dans tout l'espace européen."],
      ["La possibilité de s'associer", "Beaucoup de cliniques sont tenues par plusieurs vétérinaires qui partagent les frais et les gardes."],
    ],
    moins: [
      ["Une sélection forte", "724 places publiques pour tout le pays. Il faut un plan B solide."],
      ["La charge émotionnelle", "Annoncer une maladie, euthanasier, faire face à quelqu'un qui n'a pas les moyens de payer."],
      ["Les gardes", "Nuits, dimanches et jours fériés, surtout à la campagne."],
      ["Un salaire souvent surestimé", "Bon, mais loin de celui d'un médecin, pour des études longues."],
      ["Un marché qui peut changer", "Les écoles forment beaucoup plus de monde qu'avant : la directrice d'Oniris annonce un risque de surplus d'ici 2028 (" + S.exces + ")."],
    ],
    apprend: `
<ul>
<li><b>Observer</b> : comprendre un patient qui ne parle pas.</li>
<li><b>Décider</b> : choisir avec des informations incomplètes.</li>
<li><b>Expliquer</b> : rendre simple une maladie compliquée, sans mentir.</li>
<li><b>Garder ses distances</b> : être humain sans s'épuiser.</li>
<li><b>Gérer une petite entreprise</b> : devis, équipe, matériel.</li>
</ul>
<p>Cette formation scientifique ouvre aussi la recherche, l'industrie du médicament, l'alimentation et la santé publique.</p>`,
    devenir: `
<p>Il existe quatre écoles nationales : Maisons-Alfort, Lyon, Nantes et Toulouse. S'y ajoute une école privée, UniLaSalle, à Rouen. Il y a plusieurs portes d'entrée, et ne pas être pris à 18 ans ne ferme rien.</p>
${table("Nombre de places par voie d'entrée dans les écoles publiques", ["Voie", "Pour qui", "2026"], [
      ["Après le bac", "Élèves de terminale, une seule tentative", "280"],
      ["Prépa BCPST", "Bac + 2, biologie, chimie, physique, géologie", "268"],
      ["Licence", "Étudiants en sciences", "58"],
      ["BTS et BTSA", "Avec une classe préparatoire d'un an ensuite", "52"],
      ["BUT génie biologique", "Après 2 ou 3 ans", "46"],
      ["Prépa TB", "Bac + 2, voie technologique", "12"],
      ["Bac + 5 et ENS", "Médecins, pharmaciens, chercheurs", "8"],
    ])}
<h3>Pendant le lycée</h3>
<p>Le concours après le bac passe par Parcoursup : dossier, puis mini-entretiens. Spécialités recommandées : SVT ou biologie-écologie, avec physique-chimie ou mathématiques. Nouveauté : à partir de la session 2027, il s'ouvre aussi aux séries technologiques STL et STAV (${S.ecoles}).</p>
<h3>Après un bac + 2</h3>
<p>Tu peux tenter deux fois au maximum la plupart des autres voies. La prépa BCPST offre presque autant de places que la voie après le bac, et elle ouvre aussi les écoles d'agronomie.</p>
<h3>Combien ça coûte ?</h3>
<p>Dans les écoles publiques, les frais sont de 2 852 € par an en 2025-2026, et la formation est gratuite pour les boursiers. À UniLaSalle, il faut compter 14 300 € par an les trois premières années, puis 18 900 € (${S.ecoles}). Des étudiants partent aussi en Belgique, en Espagne ou en Roumanie : le diplôme européen est reconnu en France.</p>
<h3>Et sans faire 6 ans d'études ?</h3>
<p>L'auxiliaire vétérinaire accueille, assiste pendant les soins et surveille les animaux, avec une formation bien plus courte. C'est un métier à part entière, pas une étape obligatoire.</p>`,
    salaire: `
<p>La convention des vétérinaires salariés fixe des minimums clairs, revus au 1er janvier 2026.</p>
${table("Salaire minimum d'un vétérinaire salarié en 2026, pour 35 heures", ["Ton expérience", "Brut par mois"], [
      ["Élève en fin d'études, assistant", eur(2370.72)],
      ["Débutant, moins de 2 ans", eur(2729.92)],
      ["Plus de 2 ans", eur(3268.72)],
      ["Plus de 4 ans", eur(3771.6)],
      ["Spécialiste diplômé", eur(4310.4)],
    ])}
<p>Beaucoup de vétérinaires sont payés au forfait, avec un nombre de jours par an et non d'heures : le minimum d'un débutant est alors de ${eur(3268.72)} brut par mois pour 216 jours. Regarde bien ce qui est prévu pour les gardes (${S.ccn}).</p>
<h3>Et en vrai ?</h3>
<p>Le salaire net moyen des vétérinaires salariés était de 3 510 € par mois en 2023, et la moitié gagnait plus de 3 390 € (même source, chiffres de la Dares). Morgane, diplômée depuis un an, gagnait 2 900 € nets pour cinq jours par semaine (${S.morgane}).</p>
<h3>À son compte</h3>
<p>Un vétérinaire installé se paie avec ce qui reste après les salaires, le matériel et les locaux. Les revenus varient beaucoup selon la région et l'activité.</p>`,
    debouches: `
<p>Le métier recrute : ${B.n} embauches prévues en 2026, dont ${B.pct} % jugées difficiles (${S.bmo}). La demande porte surtout sur les animaux de compagnie, et sur les zones rurales qui manquent de praticiens (${S.onisep}).</p>
<p>Sois lucide pour la suite : le nombre de places a fortement augmenté depuis 2017, avec environ 840 étudiants par an. La directrice de l'école de Nantes prévoit qu'on passera du manque au surplus d'ici 2028 (${S.exces}). Accepter la campagne ou une spécialité restera un atout.</p>
<h3>Comment évoluer</h3>
<ol>
<li><b>Salarié</b> dans une clinique, pour gagner en assurance.</li>
<li><b>Spécialiste</b> : chirurgie, dermatologie, ophtalmologie, avec 3 ans d'études en plus.</li>
<li><b>Associé ou propriétaire</b> d'une clinique.</li>
<li><b>Santé publique, industrie, recherche ou enseignement</b>.</li>
</ol>
<h3>S'installer : les conditions</h3>
<p>Il faut le diplôme d'État et une inscription à l'Ordre national des vétérinaires. L'installation demande un gros investissement en matériel, ce qui explique que beaucoup s'associent (${S.onisep}).</p>`,
    tester: `
<p>Commence par une question simple : est-ce que tu supportes le sang, les odeurs et les mauvaises nouvelles ? Une semaine en clinique te le dira. La directrice de l'école de Nantes conseille elle-même aux lycéens de passer du temps dans des centres de soins (${S.exces}).</p>
<h3>Ton stage de 3e ou de 2de chez un vétérinaire</h3>
<p>Beaucoup d'élèves demandent, donc écris tôt, à plusieurs cliniques, et propose une période précise. Tu observes, tu peux aider à l'accueil ou au nettoyage, sans toucher aux produits ni aux appareils (${S.eleve}). Certaines cliniques n'acceptent pas les élèves au bloc : demande-le avant.</p>
${guidesEleves}`,
    ou: ["Clinique vétérinaire", "Vétérinaire rural", "Refuge ou SPA", "Centre équestre ou élevage", "Parc animalier"],
    questions: ["Quelle est la consultation la plus difficile que vous ayez eue ?", "Combien de gardes faites-vous par mois ?", "Que répondez-vous à quelqu'un qui ne peut pas payer ?", "Par quelle voie êtes-vous entré à l'école ?", "Si vous n'aviez pas été vétérinaire, qu'auriez-vous fait ?"],
    testerApres: "",
    proches: [
      ["auxiliaire-veterinaire", "Auxiliaire vétérinaire", "Au plus près des soins, avec une formation courte."],
      ["soigneur-animalier", "Soigneur animalier", "Le quotidien des animaux d'un parc, dehors toute l'année."],
      ["eleveur", "Éleveur", "Vivre avec un troupeau et diriger une ferme."],
      ["toiletteur", "Toiletteur", "Chiens et chats, contact avec les maîtres, installation rapide."],
      ["biologiste", "Biologiste", "Les sciences du vivant, en laboratoire ou sur le terrain."],
    ],
    faq: [
      ["Combien d'années d'études pour devenir vétérinaire ?", "Six ans après le bac par la voie directe : une première année commune, puis cinq ans d'école. Par une prépa, une licence, un BUT ou un BTS, il faut compter 7 ou 8 ans. Une spécialité, comme la chirurgie, ajoute environ trois ans."],
      ["Combien gagne un vétérinaire débutant ?", `Le minimum est de ${eur(2729.92)} brut par mois pour 35 heures en 2026, ou de ${eur(3268.72)} brut au forfait de 216 jours. Le salaire monte à ${eur(3268.72)} après 2 ans, puis à ${eur(3771.6)} après 4 ans, à 35 heures. Les gardes peuvent s'ajouter.`],
      ["Quel bac pour devenir vétérinaire ?", "Un bac général avec SVT ou biologie-écologie, et physique-chimie ou mathématiques. À partir de la session 2027, le concours après le bac s'ouvre aussi aux bacs technologiques STL et STAV. D'autres voies existent plus tard, par un BTS ou un BUT."],
      ["Est-ce difficile d'entrer en école vétérinaire ?", "Oui. Les quatre écoles publiques ont offert 724 places en 2026, dont 280 après le bac. On peut tenter la voie directe une seule fois, puis d'autres voies à bac + 2 ou plus. Prévois une formation qui te plaît même sans l'école au bout."],
      ["Quelle est la différence entre vétérinaire et auxiliaire vétérinaire ?", "Le vétérinaire pose le diagnostic, prescrit et opère, après au moins 6 ans d'études. L'auxiliaire accueille, prépare le matériel, aide pendant les soins et surveille les animaux, avec une formation plus courte. Les deux travaillent côte à côte."],
      ["Un vétérinaire travaille-t-il la nuit ?", "Parfois. Les urgences n'ont pas d'horaires, et des gardes sont organisées les nuits, les dimanches et les jours fériés. En ville, des cliniques d'urgence prennent souvent le relais. À la campagne, les praticiens se partagent les gardes."],
      ["Peut-on faire son stage de 3e chez un vétérinaire ?", "Oui, si la clinique accepte. Les demandes sont nombreuses : écris plusieurs mois avant, à plusieurs cabinets, et explique ce que tu veux voir. Tu observes les consultations et tu aides à de petites tâches, sans donner de soins."],
    ],
  };
};
