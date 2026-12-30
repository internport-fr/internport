// Fiche métier : pâtissier. Modèle des fiches : src/metiers.mjs.
import { SMIC, eur } from "../../data/salaires.mjs";
import { commun, bmo, moisDe, tableApprenti, guidesEleves } from "../../data/sources-metiers.mjs";

export default ({ ext, table }) => {
  const S = {
    ...commun(ext),
    onisep: ext("https://www.onisep.fr/ressources/univers-metier/metiers/patissier-patissiere", "Onisep, fiche métier pâtissier"),
    cap: ext("https://www.onisep.fr/ressources/univers-formation/formations/lycees/cap-patissier", "Onisep, CAP pâtissier"),
    jt: ext("https://www.youschool.fr/metiers-de-bouche/patissier/comment-travaille-un-patissier/", "YouSchool, comment travaille un pâtissier"),
    nuit: ext("https://code.travail.gouv.fr/code-du-travail/r3163-3", "Code du travail, article R3163-3"),
    grille: ext("https://www.juristique.org/conventionnel/salaires-patisserie-juin-2026", "grille de la pâtisserie au 1er juin 2026"),
    inpi: ext("https://www.inpi.fr/annuaire-activites-et-professions/patissier", "INPI, règles pour s'installer comme pâtissier"),
    inrs: ext("https://www.inrs.fr/metiers/commerce-service/boulangerie-patisserie.html", "INRS, les risques en boulangerie-pâtisserie"),
  };
  const B = bmo(14465, 7723);
  return {
    slug: "patissier", quiz: "boulange", nom: "Pâtissier", de: "de pâtissier", un: "un pâtissier",
    photo: "metier-patissier", published: "2026-12-30", modified: "2026-12-30",
    title: "Pâtissier : métier, salaire, études, avantages | Stagavis",
    h1: "Devenir pâtissier : le métier, le salaire et les études",
    description: "Le métier de pâtissier expliqué simplement : la vraie journée, les avantages et inconvénients, le CAP, le salaire en 2026 et comment le tester.",
    lead: "Des éclairs alignés, une pièce montée pour un mariage, cinquante bûches la veille de Noël. Derrière la vitrine, un métier précis, matinal et très répétitif. Voici ce qu'il demande et comment y entrer.",
    faits: [
      ["Diplôme d'entrée", "CAP, en 2 ans"],
      ["Salaire débutant", `${eur(SMIC.mois)} brut par mois`],
      ["Début de journée", "Entre 4 h et 6 h"],
      ["Embauches prévues en 2026", B.n, "boulangers et pâtissiers"],
    ],
    brief: `Un pâtissier ou une pâtissière fabrique des desserts : gâteaux, tartes, entremets, petits fours, souvent aussi des viennoiseries, des glaces ou des chocolats. Dans l'artisanat, la journée débute entre 4 h et 6 h, et les fêtes sont les moments les plus chargés. Le diplôme de base est le CAP pâtissier, en 2 ans après la 3e. Un débutant gagne environ le Smic, soit ${eur(SMIC.mois)} brut par mois. On peut travailler en boutique, en restaurant, en grande surface ou en usine, puis ouvrir sa propre pâtisserie.`,
    metier: `
<p>Le pâtissier transforme du beurre, du sucre, des œufs et de la farine en desserts. Il prépare les pâtes, cuit, monte les crèmes, assemble et décore. Il suit une recette au gramme près, puis refait le même gâteau, à l'identique, des dizaines de fois.</p>
<p>Il travaille pour la vitrine du jour et pour les commandes : anniversaires, mariages, baptêmes. Une partie du métier consiste donc à prévoir : un entremets vendu le samedi se prépare en plusieurs fois, sur plusieurs jours (${S.onisep}).</p>
<h3>Pâtissier en boutique ou en restaurant : deux rythmes</h3>
<p>En boutique, tout doit être prêt pour l'ouverture. En restaurant, le pâtissier dresse des desserts à l'assiette, minute par minute, pendant le service. Le premier se lève tôt, le second finit tard.</p>
<h3>Et la création, dans tout ça ?</h3>
<p>Elle existe, mais elle arrive après. Les premières années servent à apprendre les bases et à aller vite sans perdre en qualité. Inventer sa propre gamme, c'est surtout le travail du chef ou du patron.</p>`,
    journeeIntro: `<p>Un gâteau ne se fait pas d'une traite : le biscuit, la crème, le montage et le glaçage sont séparés par des temps de froid. Le pâtissier avance donc sur plusieurs desserts en même temps. Voici une journée en boutique artisanale ; les heures varient d'une maison à l'autre.</p>`,
    etapes: [
      ["Entre 4 h et 6 h", "Allumer les fours et lancer les pâtes", "Tu regardes les commandes du jour, tu cuis ce qui a été préparé la veille et tu sors les gâteaux du froid."],
      ["Avant l'ouverture", "Monter et décorer la vitrine", "Garnir les choux, glacer les éclairs, poser les fruits sur les tartes. C'est le moment le plus minuté : la boutique ouvre, que tu sois prêt ou non."],
      ["Dans la matinée", "Les commandes et les dernières cuissons", "Les gâteaux d'anniversaire partent, tu écris les prénoms au chocolat, tu remplis les trous de la vitrine."],
      ["Vers midi", "Prendre de l'avance", "Tu prépares les biscuits, les mousses et les crèmes des jours suivants, puis tu les mets au froid ou au congélateur."],
      ["En début d'après-midi", "Nettoyer et compter", "Plans de travail, machines, sol, étiquettes et stocks. La journée finit souvent vers 14 ou 15 h."],
    ],
    journeeApres: `<h3>Les semaines qui ne ressemblent pas aux autres</h3>
<p>Noël, Pâques, la Saint-Valentin : les jours où les autres font la fête sont ceux où tu travailles le plus. L'Onisep le dit clairement : l'activité intense de Noël et de Pâques oblige à travailler les week-ends et les jours fériés.</p>
<p>Sources : ${S.onisep} ; ${S.jt}.</p>`,
    lieux: `${table("Où travailler comme pâtissier", ["Où", "Ce que tu y fais", "Le rythme"], [
      ["Pâtisserie ou boulangerie-pâtisserie", "Toute la gamme, en petite équipe, avec les commandes des clients.", "Tôt le matin, week-ends compris"],
      ["Restaurant ou hôtel", "Les desserts à l'assiette, dressés pendant le service.", "Midi et soir, avec souvent une coupure"],
      ["Traiteur", "Des buffets et des pièces pour de grands événements.", "Selon les réceptions"],
      ["Grande surface ou usine", "De grandes séries, avec des machines.", "Horaires plus réguliers ou en équipe"],
    ])}
<p>L'atelier du pâtissier s'appelle le laboratoire. Il est propre, frais, plein de fours et de chambres froides, et souvent sans fenêtre : visite-le avant de signer. Source : ${S.onisep}.</p>`,
    oui: ["Tu aimes la précision : peser, chronométrer, recommencer", "Tu es fier quand dix pièces sont parfaitement identiques", "Tu es du matin, ou prêt à le devenir", "Tu aimes dessiner, décorer, assembler des couleurs", "Tu sais rester calme quand tout le monde est pressé"],
    non: ["Tu tiens à passer Noël et Pâques en famille", "Tu improvises plus que tu ne suis une recette", "Rester debout toute la journée te fait mal au dos", "Tu veux créer tes propres gâteaux dès la première année"],
    plus: [
      ["Un métier qui recrute", `${B.n} embauches de boulangers et de pâtissiers prévues en 2026, dont ${B.pct} % jugées difficiles par les employeurs (${S.bmo}).`],
      ["Un résultat qui se voit", "Tu poses ton travail en vitrine, et tu vois les gens le choisir."],
      ["Plusieurs vies possibles", "Boutique, palace, usine, traiteur, chocolaterie : le même CAP ouvre toutes ces portes."],
      ["Des après-midi libres", "En boutique, la journée de fabrication finit tôt."],
      ["Une porte vers l'étranger", "La pâtisserie française est réputée, et l'Onisep cite l'expatriation parmi les pistes."],
    ],
    moins: [
      ["Les horaires", "Début avant l'aube en boutique, fin tardive en restaurant, et du travail le week-end."],
      ["La répétition", "Beaucoup de gestes identiques, surtout les premières années."],
      ["Le corps fatigue", `Station debout, plaques à porter, brûlures, poussière de farine qui peut provoquer de l'asthme (${S.inrs}).`],
      ["Un départ proche du Smic", "Le salaire monte avec la responsabilité, assez lentement."],
      ["Une image trompeuse", "Les émissions de télévision montrent la création. Le quotidien, c'est surtout de la production."],
    ],
    apprend: `
<ul>
<li><b>La rigueur</b> : une crème ratée de deux degrés ne se rattrape pas.</li>
<li><b>L'anticipation</b> : penser au samedi dès le mercredi.</li>
<li><b>La vitesse propre</b> : aller vite en gardant un poste rangé.</li>
<li><b>Le sens du détail</b> : une ligne droite, un glaçage lisse, un prénom sans faute.</li>
<li><b>Le calcul</b> : passer une recette de 6 à 80 parts, estimer un coût.</li>
</ul>
<p>Ces réflexes servent aussi en cuisine, en chocolaterie, dans l'industrie alimentaire et partout où l'on fabrique avec soin.</p>`,
    devenir: `
<p>Le CAP pâtissier est la porte d'entrée. On le complète souvent par une année de spécialité ou par un diplôme plus long.</p>
${table("Les diplômes de la pâtisserie", ["Diplôme", "Après", "Durée", "Pour quoi faire"], [
      ["CAP pâtissier", "La 3e", "2 ans", "Apprendre les bases et travailler"],
      ["CS pâtisserie de boutique, desserts de restaurant ou techniques du tour", "Un CAP", "1 an", "Te spécialiser vite"],
      ["Bac pro boulangerie pâtisserie, option pâtisserie", "La 3e", "3 ans", "Avoir le bac et viser l'encadrement"],
      ["BTM pâtissier-confiseur-glacier-traiteur", "Un CAP", "2 ans", "Devenir très qualifié"],
      ["BM (brevet de maîtrise)", "Un diplôme et de l'expérience", "2 ans", "Diriger une entreprise"],
    ])}
<h3>Après la 3e</h3>
<p>En <b>apprentissage</b>, tu es salarié d'une pâtisserie et tu vas au centre de formation par périodes. En <b>lycée professionnel</b>, tu restes élève, avec 14 semaines de stage (${S.cap}). La première voie est payée et te met tout de suite dans le rythme ; la seconde laisse plus de temps pour apprendre sans pression.</p>
<p>Avant 18 ans, on ne commence pas avant 4 h, et seulement dans une entreprise autorisée par l'inspection du travail (${S.nuit}).</p>
<h3>Après le bac ou un autre CAP</h3>
<p>Le CAP peut se préparer en un an après un autre CAP (${S.cap}). Beaucoup de boulangers le passent pour maîtriser les deux métiers.</p>
<h3>En reconversion</h3>
<p>Le CAP pâtissier attire beaucoup d'adultes. Avant de payer une formation, passe quelques jours en vrai laboratoire : le site public ${S.immersion} aide à trouver une entreprise. Faire des gâteaux chez soi et en faire 80 avant 8 h sont deux choses différentes.</p>
<p>Source pour les diplômes : ${S.onisep}.</p>`,
    salaire: `
<p>Un pâtissier débutant gagne environ le Smic : ${eur(SMIC.mois)} brut par mois pour 35 heures, soit ${eur(SMIC.net)} net (${S.smic}, au ${SMIC.depuis}). La convention collective de la pâtisserie fixe ensuite un minimum selon le niveau.</p>
${table("Salaire minimum en pâtisserie artisanale en 2026, pour 35 heures par semaine", ["Niveau dans la grille", "Brut par heure", "Brut par mois"], [
      ["Coefficient 160", "12,47 €", moisDe(12.47)], ["Coefficient 165", "12,54 €", "1 902 €"], ["Coefficient 170", "12,69 €", "1 924 €"],
      ["Coefficient 175", "12,77 €", "1 937 €"], ["Coefficient 180", "12,91 €", "1 958 €"], ["Coefficient 185", "13,31 €", "2 019 €"], ["Coefficient 190", "13,62 €", "2 066 €"],
    ])}
<p>Le coefficient est écrit sur ta fiche de paie et sur ton contrat. Demande-le avant de signer : c'est lui qui fixe ton minimum. Source : ${S.grille}. Une boulangerie-pâtisserie applique souvent une autre convention, avec ses propres montants : on les donne dans <a href="/metiers/boulanger#salaire">la fiche boulanger</a>.</p>
<h3>En apprentissage</h3>
${tableApprenti(table)}
<p>Toutes les règles sont dans notre guide <a href="/guides/stage-ou-alternance">Stage ou alternance</a>.</p>
<h3>À son compte</h3>
<p>Le revenu d'un patron dépend des ventes, du loyer et des salaires qu'il paie. Aucun chiffre moyen ne te dira ce que gagnera ta boutique.</p>`,
    debouches: `
<p>Les boulangeries-pâtisseries embauchent le plus, mais les hôtels, les restaurants, la grande distribution et l'industrie cherchent aussi (${S.onisep}). En 2026, ${B.pct} % des embauches prévues de boulangers et de pâtissiers sont jugées difficiles (${S.bmo}).</p>
<h3>Comment évoluer</h3>
<ol>
<li><b>Ouvrier pâtissier</b> : tu tiens un poste, puis plusieurs.</li>
<li><b>Chef d'équipe ou responsable de laboratoire</b> : tu organises la production et tu formes les autres.</li>
<li><b>Chef pâtissier</b> dans un restaurant ou un hôtel : tu crées la carte des desserts.</li>
<li><b>Patron</b> : tu ouvres ou tu reprends une boutique.</li>
<li><b>Spécialiste</b> : chocolat, confiserie, glace, ou formateur.</li>
</ol>
<h3>Ouvrir sa pâtisserie : les conditions</h3>
<p>Le métier est réglementé. Pour t'installer, il te faut un CAP, un BEP ou un diplôme de niveau égal ou supérieur dans la spécialité, ou bien une expérience professionnelle suffisante dans le métier (${S.inpi}). Ajoute un local, des fours, des chambres froides et presque toujours un prêt.</p>`,
    tester: `
<p>Deux jours dans un laboratoire suffisent pour savoir si tu aimes la production, et pas seulement les gâteaux.</p>
<h3>Ton stage de 3e ou de 2de en pâtisserie</h3>
<p>Tu observes, tu peux aider à des tâches simples, sans toucher aux machines ni aux fours, dans la limite de 7 heures par jour (${S.eleve}). Évite de demander un stage pour les semaines de Noël et de Pâques : personne n'aura le temps de t'expliquer. Le bon moment pour passer en boutique : un après-midi de semaine.</p>
${guidesEleves}`,
    ou: ["Pâtisserie artisanale", "Boulangerie-pâtisserie de ton quartier", "Restaurant ou hôtel avec un pâtissier", "Traiteur", "Chocolaterie ou glacier"],
    questions: ["Quel gâteau vous a demandé le plus d'essais ?", "Combien de pièces faites-vous un samedi normal, et la veille de Noël ?", "Qu'est-ce qui est fait ici, et qu'est-ce qui arrive déjà prêt ?", "Quand avez-vous pu créer votre premier dessert ?", "Qu'est-ce qui fait partir les apprentis ?"],
    testerApres: "",
    proches: [
      ["boulanger", "Boulanger", "Pains et viennoiseries. Encore plus matinal, avec moins de décor."],
      ["chocolatier", "Chocolatier-confiseur", "Un travail au degré près, avec deux grandes saisons : Noël et Pâques."],
      ["cuisinier", "Cuisinier", "Le salé, le feu du service et des soirées de travail."],
      ["glacier", "Glacier", "Des recettes proches, avec un pic d'activité en été."],
      ["traiteur", "Traiteur", "Sucré et salé pour des réceptions, avec beaucoup de logistique."],
    ],
    faq: [
      ["Quel diplôme faut-il pour devenir pâtissier ?", "Le CAP pâtissier, en 2 ans après la 3e, ou en 1 an après un autre CAP. Tu peux aussi faire le bac pro boulangerie pâtisserie en 3 ans. Une année de spécialité existe ensuite pour la pâtisserie de boutique, les desserts de restaurant ou les pâtes feuilletées."],
      ["Combien gagne un pâtissier débutant ?", `Environ le Smic, soit ${eur(SMIC.mois)} brut par mois (${eur(SMIC.net)} net) pour 35 heures. Dans la pâtisserie artisanale, le minimum monte ensuite jusqu'à 2 066 € brut au coefficient 190. Un chef pâtissier négocie son salaire, qui dépend surtout de la maison.`],
      ["À quelle heure commence un pâtissier ?", "Dans l'artisanat, entre 4 h et 6 h du matin selon l'Onisep, pour que la vitrine soit prête à l'ouverture. En restaurant, la journée commence plus tard mais finit après le service du soir. En usine ou en grande surface, les horaires sont plus réguliers."],
      ["Quelle est la différence entre pâtissier et boulanger ?", "Le pâtissier fait des gâteaux, des crèmes, des entremets et des décors. Le boulanger travaille les pâtes qui lèvent : pain, baguette, croissant. Il y a un CAP pour chaque métier, et on peut passer le second en un an après le premier."],
      ["Peut-on devenir pâtissier sans diplôme ?", "Tu peux être embauché et formé sur place, mais ton salaire et ton évolution seront plus limités. Pour ouvrir ta propre pâtisserie, il faut un diplôme de la spécialité ou une expérience suffisante dans le métier. Le CAP peut aussi se passer en candidat libre."],
      ["Le métier de pâtissier est-il difficile ?", "Oui, physiquement : on travaille debout, tôt, et vite pendant les fêtes. Il faut aussi accepter la répétition. En échange, le résultat est visible tout de suite, les après-midi sont souvent libres en boutique et les offres d'emploi ne manquent pas."],
      ["Peut-on faire son stage de 3e chez un pâtissier ?", "Oui, avec une convention signée avant le premier jour. Tu regardes, tu poses des questions et tu aides à des tâches simples, sans toucher aux machines. Demande hors des périodes de fêtes, en passant à une heure calme."],
    ],
  };
};
