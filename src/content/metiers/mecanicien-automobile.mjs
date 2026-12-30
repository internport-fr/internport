// Fiche métier : mécanicien automobile. Modèle des fiches : src/metiers.mjs.
import { SMIC, eur } from "../../data/salaires.mjs";
import { commun, bmo, auMoinsSmic, tableApprenti, guidesEleves } from "../../data/sources-metiers.mjs";

export default ({ ext, table }) => {
  const S = {
    ...commun(ext),
    onisep: ext("https://www.onisep.fr/ressources/univers-metier/metiers/technicien-technicienne-automobile", "Onisep, fiche métier technicien automobile"),
    cap: ext("https://www.onisep.fr/ressources/univers-formation/formations/lycees/cap-maintenance-des-vehicules-option-a-voitures-particulieres", "Onisep, CAP maintenance des véhicules"),
    etudiant: ext("https://www.letudiant.fr/metiers/secteur/automobile/mecanicien-reparateur.html", "L'Étudiant, mécanicien réparateur"),
    grille: ext("https://www.juristique.org/conventionnel/salaires-services-automobile-2026", "Juristique, salaires des services de l'automobile 2026"),
    inrs: ext("https://www.inrs.fr/metiers/commerce-service/garage.html", "INRS, les risques dans un garage"),
    sp: ext("https://entreprendre.service-public.gouv.fr/vosdroits/F39056", "Service-Public, conditions pour être réparateur automobile"),
  };
  const B = bmo(19495, 14080);
  return {
    slug: "mecanicien-automobile", quiz: "meca", nom: "Mécanicien automobile", de: "de mécanicien automobile", un: "un mécanicien automobile",
    photo: "metier-mecanicien-automobile", published: "2026-12-30", modified: "2026-12-30",
    title: "Mécanicien automobile : métier, salaire, études | Stagavis",
    h1: "Devenir mécanicien automobile : métier, salaire et études",
    description: "Le métier de mécanicien auto expliqué simplement : la vraie journée au garage, le CAP et le bac pro, le salaire en 2026, l'électrique et comment le tester.",
    lead: "Un bruit bizarre, un voyant allumé, un client pressé. Le mécanicien écoute, branche sa valise de diagnostic et cherche. Voici le métier d'aujourd'hui, entre la clé et l'ordinateur.",
    faits: [
      ["Diplôme d'entrée", "CAP, en 2 ans", "ou bac pro, en 3 ans"],
      ["Salaire débutant", `${eur(SMIC.mois)} brut par mois`, "au minimum"],
      ["Embauches prévues en 2026", B.n, "mécaniciens de véhicules"],
      ["Jugées difficiles", `${B.pct} %`, "par les employeurs"],
    ],
    brief: `Un mécanicien ou une mécanicienne automobile entretient les voitures, trouve l'origine d'une panne et la répare. Le métier s'appelle aussi technicien automobile, car l'électronique y prend beaucoup de place. Il faut un CAP maintenance des véhicules, en 2 ans, ou un bac pro, en 3 ans. Le salaire minimum est de ${eur(SMIC.mois)} brut par mois pour un débutant, et il monte avec la qualification. Le métier recrute : ${B.n} embauches prévues en 2026, dont ${B.pct} % jugées difficiles.`,
    metier: `
<p>Le cœur du métier, c'est l'enquête. Le conducteur décrit un symptôme, le mécanicien examine la voiture, branche un appareil de diagnostic, fait des tests, puis donne la cause. Ensuite viennent le devis, la commande des pièces, le démontage, la réparation, l'essai sur route et l'explication au client (${S.onisep}).</p>
<p>Il fait aussi beaucoup d'entretien : vidange, freins, pneus, courroie, climatisation, préparation au contrôle technique.</p>
<h3>Mécanicien ou technicien ?</h3>
<p>On dit souvent mécanicien pour les réparations courantes, et technicien pour les pannes complexes, surtout électroniques. Dans un petit garage, c'est la même personne. Le <b>carrossier</b>, lui, répare la tôle et la peinture.</p>
<h3>Et avec la voiture électrique ?</h3>
<p>Il y a moins de vidanges, mais toujours des freins, des pneus, des suspensions et beaucoup d'électronique. Travailler sur ces voitures demande une formation à la sécurité électrique. Pour un jeune, c'est plutôt une chance : peu d'anciens l'ont apprise à l'école.</p>`,
    journeeIntro: `<p>Dans un atelier, la journée suit le planning, mais une panne plus longue que prévu peut tout décaler. Voici une journée dans un garage qui reçoit des particuliers.</p>`,
    etapes: [
      ["Le matin", "Répartir les voitures", "Le chef d'équipe donne les missions du jour. Tu lis la fiche de chaque voiture et tu vérifies que les pièces sont arrivées."],
      ["Ensuite", "Chercher la panne", "Tu écoutes, tu regardes, tu branches la valise de diagnostic. Un voyant peut avoir dix causes différentes."],
      ["Fin de matinée", "Devis et accord du client", "Tu listes les pièces et le temps de travail. Rien ne se répare sans l'accord du client."],
      ["L'après-midi", "Démonter, réparer, régler", "Freins, embrayage, capteur, courroie. Tu suis les valeurs du constructeur, pas ton intuition."],
      ["Avant de rendre la clé", "Essai et explications", "Tu roules, tu contrôles, tu nettoies. Puis tu expliques la facture avec des mots simples."],
    ],
    journeeApres: `<p>Certains garages ouvrent le samedi et font du dépannage. Dans un centre auto ou de réparation rapide, tu enchaînes beaucoup de petites opérations. Dans un garage de quartier, tu suis une voiture du début à la fin.</p>
<p>Sources : ${S.onisep} ; ${S.etudiant}.</p>`,
    lieux: `${table("Où travailler comme mécanicien", ["Où", "Ce que tu y fais", "Ce qui change"], [
      ["Garage de quartier", "Toutes les marques, contact avec les clients.", "Autonomie, variété"],
      ["Concession d'une marque", "Voitures récentes, pannes électroniques.", "Matériel de pointe, formations"],
      ["Centre auto, réparation rapide", "Pneus, freins, vidanges.", "Rythme soutenu, samedis"],
      ["Entreprise avec une flotte", "Utilitaires, bus, voitures de location.", "Horaires réguliers ou par équipes"],
      ["Compétition, voitures anciennes", "Mécanique de précision.", "Très peu de places"],
    ])}
<p>Source : ${S.onisep}.</p>`,
    oui: ["Tu veux comprendre pourquoi ça ne marche pas", "Tu aimes travailler avec tes mains et un écran", "Tu es patient devant un problème qui résiste", "Tu es soigneux : une vis oubliée compte", "Tu sais expliquer sans prendre les gens de haut"],
    non: ["Tu aimes les belles voitures, mais pas la mécanique", "Les ordinateurs t'ennuient", "Tu as mal au dos ou la peau très fragile", "Tu n'aimes pas avoir les mains sales"],
    plus: [
      ["Beaucoup d'offres", `${B.n} embauches prévues en 2026, dont ${B.pct} % jugées difficiles (${S.bmo}).`],
      ["Une compétence qui sert tous les jours", "Tu sauras entretenir ta voiture et celle de tes proches."],
      ["Un métier qui se renouvelle", "Électrique, hybride, aides à la conduite : on apprend sans cesse."],
      ["La satisfaction de trouver", "Une panne que personne n'avait comprise, et qui disparaît."],
      ["Plusieurs directions possibles", "Expert, réceptionnaire, chef d'atelier, moto, poids lourd, compétition."],
    ],
    moins: [
      ["Les postures", `Penché, accroupi, bras levés : l'INRS cite aussi les charges et les chutes (${S.inrs}).`],
      ["Les produits", "Huiles, solvants, gaz : il faut des gants et un atelier bien aéré."],
      ["La pression du temps", "Chaque réparation a une durée prévue, et le client attend sa voiture."],
      ["Des petits garages fragiles", "Ceux qui ne suivent pas l'électronique ont du mal, prévient l'Onisep."],
      ["L'outillage et la formation", "Il faut se remettre à niveau régulièrement."],
    ],
    apprend: `
<ul>
<li><b>Le diagnostic</b> : partir d'un symptôme et remonter à la cause.</li>
<li><b>L'électronique</b> : plus de 20 % des fonctions d'une voiture en dépendent (${S.onisep}).</li>
<li><b>La rigueur</b> : des freins mal montés mettent des vies en danger.</li>
<li><b>La relation client</b> : expliquer une facture sans perdre la confiance.</li>
<li><b>L'organisation</b> : mener plusieurs voitures en même temps.</li>
</ul>
<p>Ces bases servent aussi en maintenance industrielle, dans l'aéronautique, le matériel agricole ou les ascenseurs.</p>`,
    devenir: `
${table("Les diplômes de la mécanique auto", ["Diplôme", "Après", "Durée", "Pour quoi faire"], [
      ["CAP maintenance des véhicules, option voitures", "La 3e", "2 ans", "Entretien et réparations courantes"],
      ["Bac pro maintenance des véhicules", "La 3e", "3 ans", "Diagnostic, pannes plus complexes"],
      ["BTS maintenance des véhicules", "Un bac", "2 ans", "Pannes difficiles, encadrement"],
      ["Licence pro services de l'automobile", "Un bac + 2", "1 an", "Diriger un atelier ou un service"],
    ])}
<h3>CAP ou bac pro ?</h3>
<p>Le <b>CAP</b> mène vite au garage : 12 semaines de stage si tu le prépares au lycée (${S.cap}), bien plus en apprentissage. Le <b>bac pro</b> va plus loin dans l'électronique et le diagnostic, là où se trouvent les postes les mieux payés. Il existe aussi des options moto et poids lourd.</p>
<h3>Choisir son garage d'apprentissage</h3>
<p>Pose trois questions : qui va me former, sur quelles voitures, et avec quel matériel de diagnostic ? Un garage bien équipé t'apprend un métier d'avenir. Un garage qui te laisse aux pneus pendant deux ans, non.</p>
<h3>En reconversion</h3>
<p>Le CAP et des titres professionnels se préparent aussi à l'âge adulte. Fais d'abord quelques jours d'immersion (${S.immersion}) : aimer sa voiture et réparer celles des autres sont deux choses différentes.</p>`,
    salaire: `
<p>La convention des services de l'automobile fixe un minimum par échelon. Les trois premiers sont sous le Smic : tu es donc payé au Smic, ${eur(SMIC.mois)} brut par mois (${S.smic}).</p>
${table("Salaire minimum en garage en 2026, pour 35 heures", ["Échelon", "Brut par mois"], [
      ["1 à 3, débutant", auMoinsSmic(1888)],
      ["4", eur(1912)],
      ["6", eur(1965)],
      ["8", eur(2045)],
      ["10", eur(2153)],
      ["12, technicien très qualifié", eur(2259)],
      ["Agent de maîtrise", `${eur(2241)} à ${eur(2831)}`],
    ])}
<p>Source : ${S.grille}.</p>
<h3>Et en vrai ?</h3>
<p>L'Anfa, l'organisme de formation du secteur, donne un salaire moyen en réparation automobile de 28 300 € brut par an pour les hommes et de 25 700 € pour les femmes. Un responsable d'équipe gagne de 32 200 à 37 400 € par an (chiffres cités par ${S.etudiant}). L'écart entre hommes et femmes est réel : compare avec la grille avant de signer.</p>
<h3>En apprentissage</h3>
${tableApprenti(table)}
<p>À lire aussi : <a href="/guides/stage-ou-alternance">Stage ou alternance</a>.</p>`,
    debouches: `
<p>Les garages peinent à recruter : ${B.pct} % des embauches prévues en 2026 sont jugées difficiles (${S.bmo}). Les profils à l'aise avec l'électronique sont les plus recherchés. L'Onisep prévient en revanche que les petits garages sans réseau doivent s'adapter ou disparaître (${S.onisep}).</p>
<h3>Comment évoluer</h3>
<ol>
<li><b>Mécanicien</b> : entretien et réparations courantes.</li>
<li><b>Technicien</b> : diagnostic et pannes complexes.</li>
<li><b>Réceptionnaire</b> : accueil, devis, suivi des clients.</li>
<li><b>Responsable d'atelier</b> : équipe, planning, qualité.</li>
<li><b>À ton compte</b>, avec une formation en gestion.</li>
</ol>
<h3>Ouvrir son garage : les conditions</h3>
<p>Il faut un diplôme du métier, comme le CAP, ou 3 ans d'expérience reconnus par la chambre de métiers (${S.sp}, vérifié le 21 février 2026). Le matériel et le local coûtent cher : beaucoup commencent par reprendre un garage ou rejoindre un réseau.</p>`,
    tester: `
<p>Commence par un vélo. Démonter un dérailleur, changer une chambre à air, régler des freins : si tu aimes chercher et recommencer, c'est bon signe. Les ateliers associatifs de réparation de vélos accueillent souvent des bénévoles.</p>
<h3>Ton stage de 3e ou de 2de dans un garage</h3>
<p>Tu observes un diagnostic, tu ranges, tu aides à l'accueil, tu suis une voiture du début à la fin. Tu ne passes pas sous un pont élévateur en marche, et tu n'utilises ni machine ni produit (${S.eleve}). Mets des chaussures fermées et des vêtements qui ne craignent pas la graisse.</p>
${guidesEleves}`,
    ou: ["Garage de ton quartier", "Concession d'une marque", "Centre auto", "Atelier de réparation de vélos ou de motos", "Garage municipal ou dépôt de bus"],
    questions: ["Quelle panne vous a donné le plus de mal ?", "Quelle part de votre travail se fait à l'ordinateur ?", "Réparez-vous des voitures électriques ?", "Comment annoncez-vous un gros devis à un client ?", "Que regardez-vous chez un apprenti ?"],
    testerApres: "",
    proches: [
      ["electricien", "Électricien", "Chercher la panne aussi, mais dans les bâtiments."],
      ["carrossier", "Carrossier peintre", "Redonner sa forme et sa couleur à une voiture."],
      ["mecanicien-moto", "Mécanicien moto", "La même logique, sur deux roues."],
      ["technicien-cycle", "Technicien cycle", "Vélos classiques et électriques, en plein essor."],
      ["mecanicien-poids-lourds", "Mécanicien poids lourds", "Camions et bus, avec des pièces plus grosses."],
    ],
    faq: [
      ["Quel diplôme faut-il pour être mécanicien automobile ?", "Le CAP maintenance des véhicules, option voitures particulières, en 2 ans après la 3e. Le bac pro, en 3 ans, apprend davantage le diagnostic et l'électronique. On peut continuer avec un BTS en 2 ans pour traiter les pannes les plus difficiles ou encadrer une équipe."],
      ["Combien gagne un mécanicien automobile en 2026 ?", `Au minimum ${eur(SMIC.mois)} brut par mois au début, ${eur(2045)} à l'échelon 8 et ${eur(2259)} à l'échelon 12. Le salaire moyen en réparation automobile est de 28 300 € brut par an pour les hommes et de 25 700 € pour les femmes, selon l'Anfa.`],
      ["La voiture électrique va-t-elle supprimer le métier ?", "Elle le change. Il y a moins d'entretien du moteur, mais toujours des freins, des pneus, des suspensions et beaucoup d'électronique. Les mécaniciens formés à la sécurité électrique sont recherchés. Choisis une formation et un garage qui travaillent déjà sur ces voitures."],
      ["CAP ou bac pro pour la mécanique ?", "Le CAP est plus court et très pratique, idéal en apprentissage. Le bac pro dure un an de plus et apprend mieux le diagnostic électronique, ce qui aide pour évoluer. Tu peux commencer par un CAP et continuer ensuite."],
      ["Quels sont les horaires d'un mécanicien ?", "En général, des journées complètes du lundi au vendredi, avec parfois le samedi selon le garage. Le rythme dépend du nombre de voitures. Le dépannage peut demander des soirs ou des week-ends. Demande le planning avant de signer."],
      ["Peut-on ouvrir un garage sans diplôme ?", "Oui, si l'on justifie de 3 ans d'expérience effective dans la réparation automobile, à faire reconnaître par la chambre de métiers. Sinon, il faut un CAP ou un diplôme équivalent. Il faut aussi prévoir un local aux normes, des assurances et du matériel."],
      ["Que fait-on en stage de 3e dans un garage ?", "On observe les diagnostics et les réparations, on range l'atelier et on aide à l'accueil. Les machines, les produits et le travail sous une voiture sont interdits aux élèves. C'est un bon moyen de voir la place de l'électronique dans le métier."],
    ],
  };
};
