// Fiche métier : pompier. Modèle des fiches : src/metiers.mjs.
import { SMIC, eur } from "../../data/salaires.mjs";
import { commun, guidesEleves } from "../../data/sources-metiers.mjs";

export default ({ ext, table }) => {
  const S = {
    ...commun(ext),
    onisep: ext("https://www.onisep.fr/ressources/univers-metier/metiers/sapeur-pompier-sapeuse-pompiere", "Onisep, fiche métier sapeur-pompier"),
    volontaire: ext("https://www.service-public.gouv.fr/particuliers/vosdroits/F72", "Service-Public, sapeur-pompier volontaire"),
    jsp: ext("https://www.service-public.gouv.fr/particuliers/vosdroits/F16047", "Service-Public, jeunes sapeurs-pompiers"),
    grille: ext("https://jobpublic.fr/blog/grille-indiciaire-sapeur-pompier-professionnel-2026", "JobPublic, grille des sapeurs-pompiers professionnels 2026"),
    effectifs: ext("https://questions.assemblee-nationale.fr/dyn/17/questions/QANR5L17QE18197.pdf", "Assemblée nationale, réponse à la question écrite n° 18197"),
    rci: ext("https://rci.fm/guadeloupe/infos/Societe/Dans-les-coulisses-du-quotidien-des-sapeurs-pompiers-en-Guadeloupe", "RCI, le quotidien d'une caserne en Guadeloupe"),
  };
  // Traitement de base, puis avec l'indemnité de feu (25 % du traitement).
  const feu = (b) => eur(b * 1.25);
  return {
    slug: "pompier", quiz: "pompier", nom: "Pompier", de: "de pompier", un: "un pompier",
    photo: "metier-pompier", published: "2026-12-30", modified: "2026-12-30",
    title: "Pompier : métier, salaire, concours, journée | Stagavis",
    h1: "Devenir pompier : le métier, le salaire et les concours",
    description: "Le métier de pompier expliqué simplement : une vraie garde, volontaire ou professionnel, le concours, le salaire en 2026 et l'âge pour débuter.",
    lead: "On imagine le feu. En vrai, un pompier passe surtout du temps à secourir des personnes, à s'entraîner et à vérifier son matériel. Voici à quoi ressemble une garde, et les trois façons de porter la tenue.",
    faits: [
      ["Pour commencer", "Dès 11 ans environ", "jeunes sapeurs-pompiers"],
      ["Pour être volontaire", "16 ans", "avec l'accord d'un parent"],
      ["Pour en faire son métier", "Concours, dès 18 ans", "avec le brevet ou un CAP"],
      ["Salaire débutant", `Environ ${feu(1801.74)} brut par mois`, "indemnité de feu comprise"],
    ],
    brief: `Un pompier ou une pompière porte secours aux personnes, éteint les incendies et intervient sur les accidents et les inondations. En France, la grande majorité sont volontaires : 200 961 sur 258 641 à la fin de 2025. Pour en faire son métier, il faut réussir un concours, ouvert dès 18 ans avec le brevet ou un CAP. Un professionnel débute à environ ${feu(1801.74)} brut par mois, indemnité de feu comprise. On peut commencer très jeune, avec les jeunes sapeurs-pompiers, vers 11 ans.`,
    metier: `
<p>Un malaise dans une cuisine, une chute dans un escalier, un accident de voiture, un feu de poubelle, une cave inondée : un pompier répond à tout cela. Il donne les premiers soins, met les gens à l'abri, dégage une victime, puis nettoie et range pour être prêt à repartir (${S.onisep}).</p>
<p>Il fait aussi de la prévention, par exemple en visitant une école ou un hôpital pour vérifier que l'on peut en sortir vite.</p>
<h3>Volontaire, professionnel, militaire : trois statuts</h3>
${table("Les trois façons d'être pompier", ["Statut", "Ce que c'est", "Où"], [
      ["Volontaire", "Un engagement à côté des études ou d'un métier, indemnisé.", "Partout, surtout dans les petites villes"],
      ["Professionnel", "Un métier à plein temps, dans la fonction publique.", "Casernes des départements"],
      ["Militaire", "Un contrat avec l'armée.", "Paris et sa petite couronne, Marseille"],
    ])}
<p>Fin 2025, la France comptait 258 641 sapeurs-pompiers, dont 200 961 volontaires et 44 303 professionnels (${S.effectifs}).</p>`,
    journeeIntro: `<p>Un professionnel travaille par gardes de 12 ou 24 heures, suivies de repos. Voici le début d'une garde tel que l'a raconté un officier du service d'incendie de Guadeloupe à la radio RCI, puis ce qui peut remplir la suite.</p>`,
    etapes: [
      ["8 h", "Prendre la garde", "L'équipe qui part raconte sa nuit : interventions, matériel abîmé, engin en panne. Chacun reçoit son rôle."],
      ["Juste après", "Vérifier les engins et le matériel", "Oxygène, tuyaux, trousses de soin, moteur. Ce qui manque ici manquera devant une victime."],
      ["Ensuite", "Sport et entraînement", "Un réveil musculaire, puis des mises en situation : sauver quelqu'un d'un étage, ranimer, utiliser une échelle."],
      ["À tout moment", "L'alarme", "Tout s'arrête. L'équipe s'habille, part, intervient, puis fait un compte rendu et remet le matériel en état."],
      ["Le soir et la nuit", "Rester prêt", "On mange ensemble, puis on se repose en restant prêt à partir. La nuit peut être calme ou coupée plusieurs fois."],
    ],
    journeeApres: `<p>En France, les services d'incendie et de secours partent en intervention toutes les 6 secondes (${S.onisep}). Mais une même caserne connaît des jours très pleins et d'autres presque vides.</p>
<h3>Et quand on est volontaire ?</h3>
<p>Tu indiques tes disponibilités. Quand tu es d'astreinte, tu portes un appareil d'alerte et tu rejoins la caserne dès qu'il sonne, au milieu d'un repas ou d'une nuit.</p>
<p>Sources : ${S.rci} ; ${S.onisep}.</p>`,
    lieux: `
<p>Les professionnels travaillent dans les casernes des départements. À Paris, dans la petite couronne et à Marseille, ce sont des militaires.</p>
<h3>Les spécialités</h3>
<ul>
<li><b>Milieu périlleux</b> : falaises, puits, grues.</li>
<li><b>Plongée et sauvetage aquatique</b>.</li>
<li><b>Équipe avec un chien</b>, pour retrouver des personnes.</li>
<li><b>Risques chimiques ou radioactifs</b>.</li>
<li><b>Sauvetage et déblaiement</b>, après un effondrement ou un séisme.</li>
<li><b>Feux de forêt</b>, avec des renforts envoyés d'un département à l'autre.</li>
</ul>
<p>Des pompiers travaillent aussi dans des aéroports, des usines ou de grands immeubles. Source : ${S.onisep}.</p>`,
    oui: ["Tu veux aider des gens dans leur pire moment", "Tu aimes le sport et tu t'y tiens", "Tu sais obéir vite, puis réfléchir en équipe", "Tu gardes la tête claire dans le bruit", "La vie de groupe te plaît"],
    non: ["Tu cherches surtout l'adrénaline : la plupart des sorties sont des malaises et des chutes", "Tu supportes mal de voir souffrir", "Les règles et la hiérarchie t'agacent", "Tu as un problème de santé qui interdit l'effort : une visite médicale est obligatoire"],
    plus: [
      ["Un sens évident", "Peu de métiers sont aussi clairement utiles."],
      ["L'équipe", "On mange, on s'entraîne et on part ensemble. Les liens sont forts."],
      ["Une vie active", "Le sport fait partie du temps de travail."],
      ["Des repos longs", "Une garde de 12 ou 24 heures est suivie d'une période de repos."],
      ["On peut essayer sans tout quitter", "Le volontariat permet de vivre le métier à côté de ses études."],
    ],
    moins: [
      ["Le danger", "Même calculé, il fait partie du travail."],
      ["Les images qui restent", "Accidents, décès, détresse : il faut accepter d'en parler et de se faire aider."],
      ["Un concours sélectif", "Les postes ouverts chaque année sont limités, et réussir le concours ne garantit pas d'être recruté tout de suite."],
      ["Un salaire de base bas", "Ce sont les indemnités qui le font monter."],
      ["Les nuits et les fêtes", "Une garde peut tomber à Noël ou le jour de ton anniversaire."],
    ],
    apprend: `
<ul>
<li><b>Les gestes qui sauvent</b> : utiles toute la vie, partout.</li>
<li><b>Le sang-froid</b> : faire une chose après l'autre quand tout va vite.</li>
<li><b>La confiance</b> : compter sur l'autre, et qu'il puisse compter sur toi.</li>
<li><b>La rigueur</b> : vérifier son matériel tous les jours, même quand rien ne se passe.</li>
<li><b>Parler à quelqu'un qui a peur</b>.</li>
</ul>
<p>Une expérience de volontaire est appréciée dans le soin, la sécurité, l'armée, la police et l'enseignement du sport.</p>`,
    devenir: `
${table("À quel âge et comment commencer", ["Âge", "La porte d'entrée", "Ce qu'il faut"], [
      ["Dès 11 ans environ", "Jeunes sapeurs-pompiers", "Savoir nager, certificat médical ; l'âge change selon le département"],
      ["Dès 16 ans", "Volontaire", "Accord écrit d'un parent avant 18 ans, être en bonne condition"],
      ["Dès 18 ans", "Concours de caporal", "Le brevet, un CAP ou plus"],
      ["Après un bac + 2", "Concours de lieutenant", "Un diplôme de niveau bac + 2"],
      ["Après un bac + 3", "Concours de capitaine", "Une licence ou plus"],
    ])}
<h3>Avant 16 ans : les jeunes sapeurs-pompiers</h3>
<p>Une ou deux fois par semaine, ou le week-end, tu apprends les gestes de secours et tu fais du sport avec des pompiers. La formation mène à un brevet national. À Paris et dans les Hauts-de-Seine, la Seine-Saint-Denis et le Val-de-Marne, il faut avoir au moins 14 ans et la nationalité française. Les inscriptions se font au printemps ou à la rentrée (${S.jsp}).</p>
<h3>Devenir volontaire</h3>
<p>Tu t'engages pour 5 ans, renouvelables, après une visite médicale. La formation de base dure de 10 à 30 jours, étalés dans le temps, et tu touches une indemnité pour tes interventions (${S.volontaire}, vérifié le 1er novembre 2026). Le service civique, de 18 à 25 ans, existe aussi.</p>
<h3>Passer professionnel</h3>
<p>Le concours de caporal comporte des épreuves écrites, du sport et un entretien. Une fois reçu, tu es inscrit sur une liste : il faut encore qu'un département te recrute. Un accès sans concours, au grade de sapeur, est réservé aux volontaires et aux jeunes sapeurs-pompiers qui ont 3 ans d'activité et la formation de base. Les places y sont peu nombreuses (${S.onisep}).</p>
<h3>Pompier militaire</h3>
<p>Pour Paris et Marseille, on ne passe pas ce concours : on s'engage dans l'armée. Les centres de recrutement des armées, les Cirfa, donnent les conditions.</p>`,
    salaire: `
<p>Un professionnel a un salaire de base fixé par une grille, auquel s'ajoute une indemnité de feu de 25 %. Quand la base est sous le Smic (${eur(SMIC.mois)} brut), un complément comble l'écart.</p>
${table("Salaire brut par mois d'un pompier professionnel en 2026", ["Grade", "Base, du début à la fin", "Avec l'indemnité de feu"], [
      ["Sapeur, au début", eur(1801.74), feu(1801.74)],
      ["Caporal", `${eur(1806.66)} à ${eur(2092.18)}`, `${feu(1806.66)} à ${feu(2092.18)}`],
      ["Caporal-chef", `${eur(1836.2)} à ${eur(2353.09)}`, `${feu(1836.2)} à ${feu(2353.09)}`],
    ])}
<p>Source : ${S.grille} ; la dernière colonne est notre calcul, sans le complément jusqu'au Smic.</p>
<h3>Ce qui s'ajoute</h3>
<ul>
<li><b>Une indemnité de responsabilité</b> : à partir de 6 % pour un sapeur.</li>
<li><b>Les spécialités</b> : 4, 7 ou 10 % selon la spécialité.</li>
<li><b>Le logement</b> : jusqu'à 10 %, selon le département.</li>
</ul>
<h3>Et un volontaire ?</h3>
<p>Il n'a pas de salaire, mais une indemnité pour chaque heure d'intervention ou de garde, selon son grade. Ce n'est pas un revenu sur lequel on peut compter pour vivre.</p>`,
    debouches: `
<p>Il n'y a pas de chiffre d'embauches à donner ici : les recrutements dépendent des concours et du budget de chaque département. Avec 44 303 professionnels pour 200 961 volontaires, la concurrence est réelle. Avoir déjà été volontaire aide beaucoup : tu connais la caserne, et elle te connaît.</p>
<h3>Comment évoluer</h3>
<ol>
<li><b>Sapeur, puis caporal</b> : équipier.</li>
<li><b>Sergent, puis adjudant</b> : tu diriges une équipe, puis un engin.</li>
<li><b>Lieutenant, capitaine</b> : tu commandes une opération ou une caserne, par concours ou par promotion.</li>
<li><b>Spécialiste</b> : plongeur, conducteur de chien, secours en montagne.</li>
</ol>
<h3>Et si le concours ne marche pas ?</h3>
<p>Reste volontaire et regarde les métiers voisins : ambulancier, agent de sécurité incendie, secouriste, sauveteur en mer. Beaucoup de volontaires gardent les deux vies toute leur carrière.</p>`,
    tester: `
<p>Le vrai test, ce sont les jeunes sapeurs-pompiers ou le volontariat. En attendant, passe la formation aux premiers secours : elle dure une journée et elle est utile dans tous les cas.</p>
<h3>Ton stage de 3e ou de 2de chez les pompiers</h3>
<p>Chaque département a ses règles, et les places partent vite. Écris au service départemental d'incendie et de secours, le SDIS, plusieurs mois avant, et parles-en à la caserne la plus proche. Tu verras surtout le matériel, l'entraînement et les bureaux : un élève ne part pas en intervention comme un pompier. Les règles des mineurs en stage s'appliquent (${S.eleve}).</p>
${guidesEleves}`,
    ou: ["Service d'incendie et de secours de ton département", "Caserne la plus proche", "Association de secourisme, comme la Croix-Rouge", "Service de sécurité d'un grand magasin ou d'un hôpital", "Mairie, service prévention"],
    questions: ["Quelle est l'intervention la plus fréquente ici ?", "Comment faites-vous après une intervention difficile ?", "Avez-vous été volontaire avant ?", "Comment votre famille vit-elle les gardes ?", "Qu'auriez-vous aimé savoir avant le concours ?"],
    testerApres: "",
    proches: [
      ["infirmier", "Infirmier", "Soigner dans la durée, avec un diplôme en 3 ans et beaucoup d'emplois."],
      ["policier", "Policier", "Protéger aussi, avec la loi comme outil."],
      ["ambulancier", "Ambulancier", "Transporter et secourir, après une formation courte."],
      ["agent-de-securite-incendie", "Agent de sécurité incendie", "La prévention du feu dans un magasin, un hôpital ou une tour."],
      ["militaire", "Militaire", "L'engagement et la vie d'équipe, avec beaucoup de métiers différents."],
    ],
    faq: [
      ["À quel âge peut-on devenir pompier ?", "On peut entrer chez les jeunes sapeurs-pompiers vers 11 ans, selon le département, et devenir volontaire à 16 ans avec l'accord écrit d'un parent. Pour en faire son métier, le concours est ouvert à partir de 18 ans. À Paris et en petite couronne, les jeunes sapeurs-pompiers doivent avoir au moins 14 ans."],
      ["Combien gagne un pompier professionnel ?", `Un débutant touche environ ${feu(1801.74)} brut par mois : ${eur(1801.74)} de base et 25 % d'indemnité de feu. Un caporal va jusqu'à ${feu(2092.18)} et un caporal-chef jusqu'à ${feu(2353.09)}. Les spécialités, les responsabilités et parfois le logement s'ajoutent.`],
      ["Quel diplôme faut-il pour être pompier ?", "Le brevet des collèges ou un CAP suffit pour passer le concours de caporal, dès 18 ans. Pour devenir officier, il faut un bac + 2 pour le concours de lieutenant et un bac + 3 pour celui de capitaine. Aucun diplôme n'est demandé pour être volontaire."],
      ["Quelle différence entre pompier volontaire et professionnel ?", "Ils font les mêmes interventions. Le professionnel est un agent public à plein temps, recruté sur concours. Le volontaire a un autre métier ou fait des études, et il s'engage pour 5 ans, contre une indemnité. En France, plus des trois quarts des pompiers sont volontaires."],
      ["Quels sont les horaires d'un pompier ?", "Les professionnels font des gardes de 12 ou 24 heures, suivies de repos. Ils travaillent donc aussi la nuit, le week-end et les jours fériés. Les volontaires choisissent leurs disponibilités et rejoignent la caserne quand leur appareil d'alerte sonne."],
      ["Faut-il être très sportif pour être pompier ?", "Il faut une bonne condition physique, vérifiée par une visite médicale, et des épreuves de sport font partie du concours. L'endurance, la natation et le gainage comptent autant que la force. L'entraînement continue ensuite pendant toute la carrière, sur le temps de garde."],
      ["Peut-on faire son stage de 3e chez les pompiers ?", "Oui, si le service de ton département en propose. Écris plusieurs mois avant, car les places sont peu nombreuses. Tu découvres le matériel, l'entraînement et l'organisation, sans intervenir. Si c'est complet, demande à une association de secourisme ou au service de sécurité d'un hôpital."],
    ],
  };
};
