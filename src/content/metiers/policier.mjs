// Fiche métier : policier (gardien de la paix). Modèle des fiches : src/metiers.mjs.
import { eur } from "../../data/salaires.mjs";
import { commun, guidesEleves } from "../../data/sources-metiers.mjs";

export default ({ ext, table }) => {
  const S = {
    ...commun(ext),
    onisep: ext("https://www.onisep.fr/ressources/univers-metier/metiers/gardien-gardienne-de-la-paix", "Onisep, fiche métier gardien de la paix"),
    concours: ext("https://www.police-nationale.interieur.gouv.fr/nous-rejoindre/nos-voies-dacces/devenir-policier/gpx/ext", "Police nationale, concours externe de gardien de la paix"),
    grille: ext("https://salaireclair.fr/blog/salaire-policier-france-2026", "SalaireClair, grille de la Police nationale"),
    etudiant: ext("https://www.letudiant.fr/metiers/metiers---portraits-de-pros/metiers-de-la-police-descente-au-commissariat.html", "L'Étudiant, reportage au commissariat de Versailles"),
  };
  return {
    slug: "policier", quiz: "police", nom: "Policier", de: "de policier", un: "un policier",
    photo: "metier-policier", published: "2026-12-30", modified: "2026-12-30",
    title: "Policier : métier, salaire, concours, journée | Stagavis",
    h1: "Devenir policier : le métier, le salaire et le concours",
    description: "Le métier de policier expliqué simplement : une vraie journée de gardien de la paix, le concours, la formation payée, le salaire et les inconvénients.",
    lead: "Entre la série télé et le commissariat, il y a un écart : beaucoup d'écoute, beaucoup d'écrit, et des horaires qui tournent. Voici le quotidien d'un gardien de la paix et les étapes pour le devenir.",
    faits: [
      ["Diplôme d'entrée", "Le bac, puis un concours"],
      ["Formation", "12 mois d'école payés", "puis 12 mois de stage"],
      ["Salaire débutant", `${eur(2372)} brut par mois`, "indemnité de police comprise"],
      ["Âge", "De 17 à 44 ans", "au moment du concours"],
    ],
    brief: `Un policier ou une policière protège les personnes, fait respecter la loi et porte assistance. Le premier métier de la Police nationale est celui de gardien de la paix : il représente les deux tiers des effectifs. Il faut le bac, la nationalité française et réussir un concours, puis suivre 12 mois d'école et 12 mois de stage, payés. Un gardien de la paix débute à environ ${eur(2372)} brut par mois, indemnité de police comprise. Les horaires tournent, de nuit comme de jour.`,
    metier: `
<p>Un gardien de la paix patrouille, répond aux appels au 17, sépare des gens qui se battent, reçoit une plainte, constate un cambriolage, règle la circulation. Il passe aussi une part importante de son temps à écrire : chaque intervention doit être racontée avec précision, car un juge peut la lire (${S.onisep}).</p>
<h3>Des métiers très différents sous le même uniforme</h3>
<ul>
<li><b>Police secours</b> : les urgences du quotidien.</li>
<li><b>Police judiciaire</b> : enquêtes, surveillances, auditions.</li>
<li><b>CRS</b> : manifestations, plages, montagne, autoroutes.</li>
<li><b>Police aux frontières</b> : aéroports, gares, contrôles.</li>
<li><b>Brigade anticriminalité</b> : la délinquance prise sur le fait.</li>
</ul>
<h3>Police nationale, police municipale, gendarmerie</h3>
<p>La <b>Police nationale</b> dépend de l'État et travaille surtout en ville. La <b>police municipale</b> dépend du maire. Les <b>gendarmes</b> sont des militaires, plutôt présents à la campagne. Les missions se ressemblent, mais les concours sont différents. Cette fiche parle surtout de la Police nationale.</p>`,
    journeeIntro: `<p>Il n'y a pas une journée type, mais des équipes qui se relaient. Voici une prise de service de l'après-midi, construite à partir du reportage de L'Étudiant sur Typhaine, gardienne de la paix à Versailles. Le reste varie d'un jour à l'autre.</p>`,
    etapes: [
      ["12 h 50", "L'appel", "Le chef de brigade fait l'appel et répartit les missions : patrouille, accueil, surveillance des gardes à vue. L'équipe du matin, elle, commence à 4 h 50."],
      ["Ensuite", "S'équiper et vérifier", "Uniforme, gilet, arme, radio, véhicule. Chaque élément est contrôlé avant de sortir."],
      ["L'après-midi", "Patrouiller et répondre aux appels", "Une dispute, un vol, un accident, une personne perdue. Tu parles beaucoup plus que tu ne cours."],
      ["Entre deux", "Écrire", "Procès-verbal, main courante, compte rendu. Un mot mal choisi peut fragiliser toute une affaire."],
      ["En fin de service", "Rendre compte et passer le relais", "Tu ranges ton arme et tu transmets les dossiers en cours. Une intervention qui dure peut te retenir plus tard."],
    ],
    journeeApres: `<p>À Versailles, au moment du reportage, les équipes travaillaient 4 jours puis se reposaient 2 jours. Ce rythme fait tomber les repos n'importe quel jour de la semaine. Il change selon les services.</p>
<p>Sources : ${S.etudiant} ; ${S.onisep}.</p>`,
    lieux: `${table("Où travailler comme policier", ["Où", "Ce que tu y fais", "Le rythme"], [
      ["Commissariat", "Patrouille, accueil, plaintes, gardes à vue.", "Par équipes, jour ou nuit"],
      ["Police judiciaire", "Enquêtes, surveillances, arrestations.", "Suit les affaires, parfois très tard"],
      ["CRS", "Maintien de l'ordre, plages, montagne, routes.", "Déplacements fréquents"],
      ["Frontières", "Contrôles en gare, en aéroport, au port.", "Par équipes"],
      ["Unités spécialisées", "Raid, motards, équipes avec un chien, cybercriminalité.", "Après quelques années et une sélection"],
    ])}
<p>Le premier poste dépend de ton classement à la sortie de l'école. Prépare-toi à partir loin de chez toi. Source : ${S.onisep}.</p>`,
    oui: ["Tu veux être utile à des gens que tu ne connais pas", "Tu restes calme quand on te provoque", "Tu es honnête, même quand personne ne regarde", "Tu aimes travailler en équipe", "Tu écris clairement"],
    non: ["Tu cherches surtout le pouvoir ou l'action", "Tu veux rester dans ta région dès le premier poste", "Tu supportes mal les règles et la hiérarchie", "Tu as du mal à dormir avec des horaires qui changent"],
    plus: [
      ["Une formation payée", "Tu touches un salaire dès l'école, avec un hébergement gratuit."],
      ["La sécurité de l'emploi", "Un gardien de la paix titulaire est fonctionnaire."],
      ["Plein de métiers possibles", "On peut passer de la patrouille à l'enquête, à la montagne ou au numérique."],
      ["La cohésion", "On travaille en équipe, et on compte les uns sur les autres."],
      ["Des promotions accessibles", "Avec l'expérience et les concours internes, on peut devenir officier."],
    ],
    moins: [
      ["Le danger et la violence", "Agressions, accidents, morts : cela marque."],
      ["Les horaires", "Nuits, week-ends, jours fériés, rappels en cas d'événement."],
      ["L'éloignement", "Le premier poste est rarement choisi."],
      ["Le regard des autres", "L'uniforme rassure certains et en énerve d'autres."],
      ["Les papiers", "Beaucoup de procédures à rédiger, parfois plus que de terrain."],
    ],
    apprend: `
<ul>
<li><b>Apaiser</b> : faire baisser la tension avec des mots.</li>
<li><b>Observer et retenir</b> : un détail, une plaque, une heure.</li>
<li><b>Écrire juste</b> : des faits, pas des impressions.</li>
<li><b>Connaître le droit</b> : ce que tu peux faire, et ce que tu n'as pas le droit de faire.</li>
<li><b>Garder ta maîtrise</b> : la force est un dernier recours.</li>
</ul>
<p>Ces acquis servent dans la sécurité privée, la justice, la prévention, les douanes et la gestion de crise.</p>`,
    devenir: `
${table("Les niveaux d'entrée dans la Police nationale", ["Métier", "Diplôme", "Ce que tu fais"], [
      ["Policier adjoint", "Aucun diplôme imposé, dès 18 ans", "Tu aides les gardiens de la paix, sous contrat"],
      ["Gardien de la paix", "Bac et concours", "Terrain, enquêtes, accueil"],
      ["Officier", "Bac + 3 et concours", "Tu diriges des équipes et des enquêtes"],
      ["Commissaire", "Bac + 5 et concours", "Tu diriges un service"],
    ])}
<h3>Le concours de gardien de la paix</h3>
<p>Conditions principales : avoir de 17 à moins de 45 ans, le bac, la nationalité française et un casier compatible. Le concours comprend :</p>
<ol>
<li><b>Des écrits</b> : un cas pratique de 2 heures, un questionnaire d'une heure et des tests psychologiques.</li>
<li><b>Du sport</b> : un parcours et un test d'endurance.</li>
<li><b>Un oral</b> de 25 minutes devant un jury.</li>
</ol>
<p>Pour la première session de 2027, les inscriptions ferment le <b>18 janvier 2027 à 18 h</b> (${S.concours}). Vérifie toujours les dates sur le site officiel.</p>
<h3>L'école, puis le terrain</h3>
<p>La formation dure 12 mois en école nationale de police, puis 12 mois de stage sur le terrain (${S.onisep}). Tu t'engages à rester 5 ans. Si tu pars avant, tu peux devoir rembourser une partie de ta formation : lis bien ce point avant de signer.</p>
<h3>Faut-il faire du droit avant ?</h3>
<p>Ce n'est pas obligatoire. Une licence de droit aide si tu vises officier ou commissaire. Pour gardien de la paix, travaille surtout ton français, ton endurance et ta culture générale sur la police.</p>`,
    salaire: `
<p>Le salaire comprend un traitement de base et une indemnité propre aux policiers, égale à 28,5 % de ce traitement pour un gardien de la paix.</p>
${table("Salaire brut par mois d'un gardien de la paix, indemnité de police comprise", ["Étape", "Brut par mois"], [
      ["Élève à l'école", eur(2018)],
      ["Premier échelon", eur(2372)],
      ["4e échelon", eur(2448)],
      ["7e échelon", eur(2682)],
      ["10e échelon", eur(3005)],
      ["13e et dernier échelon", eur(3365)],
      ["Brigadier-chef", `${eur(2594)} à ${eur(3574)}`],
    ])}
<p>Un titulaire débutant touche environ 1 830 € nets par mois, sans les nuits, les dimanches et les aides liées à la région. Source : ${S.grille}. Les montants viennent d'un site qui reprend les grilles officielles : fais-toi confirmer ta fiche de paie au recrutement.</p>
<h3>Ce qui s'ajoute</h3>
<ul>
<li><b>Les nuits, dimanches et jours fériés</b>.</li>
<li><b>Le supplément familial</b>, si tu as des enfants.</li>
<li><b>Des primes</b> selon le poste et la région.</li>
</ul>`,
    debouches: `
<p>Les recrutements dépendent des places ouvertes par l'État, et elles changent d'une session à l'autre. À la session de mars 2026, 752 personnes ont été admises au concours externe (${S.onisep}). Un échec n'est pas la fin : tu peux te préparer mieux et revenir à une autre session.</p>
<h3>Comment évoluer</h3>
<ol>
<li><b>Gardien de la paix</b> : tu découvres le terrain.</li>
<li><b>Brigadier-chef, puis major</b> : tu encadres une équipe.</li>
<li><b>Spécialiste</b> : motard, enquêteur, montagne, équipe avec un chien, Raid.</li>
<li><b>Officier, puis commissaire</b> : par concours interne, après plusieurs années.</li>
</ol>
<h3>Et si tu n'es pas pris ?</h3>
<p>Regarde la police municipale, la gendarmerie, les douanes, la surveillance pénitentiaire ou le métier de policier adjoint, qui permet d'entrer sans le bac et de préparer le concours de l'intérieur.</p>`,
    tester: `
<p>À partir de 18 ans, la réserve permet de découvrir le métier : une formation de quelques semaines, puis des missions encadrées (${S.onisep}). Avant, va aux portes ouvertes et aux forums, et pose des questions à de vrais policiers.</p>
<h3>Ton stage de 3e ou de 2de au commissariat</h3>
<p>Certains services accueillent des élèves. Demande très tôt, plusieurs mois avant, au commissariat ou à la police municipale de ta commune : une vérification peut être faite et les places sont rares. Tu verras l'accueil, les bureaux, le matériel, parfois un entraînement. Tu ne participes à aucune intervention, et tout ce que tu entends reste confidentiel. Les règles des mineurs en stage s'appliquent (${S.eleve}).</p>
${guidesEleves}`,
    ou: ["Police municipale de ta commune", "Commissariat, par courrier au chef de service", "Gendarmerie", "Tribunal : une audience publique est ouverte à tous", "Association d'aide aux victimes"],
    questions: ["Quelle est la part d'écrit dans votre journée ?", "Comment restez-vous calme quand on vous insulte ?", "Où avez-vous été envoyé pour votre premier poste ?", "Qu'est-ce qui vous a le plus surpris à l'école de police ?", "Quel service aimeriez-vous rejoindre ensuite ?"],
    testerApres: "",
    proches: [
      ["pompier", "Pompier", "Secourir en équipe, sans la mission de faire respecter la loi."],
      ["gendarme", "Gendarme", "Des missions proches, avec un statut militaire et un logement de fonction."],
      ["policier-municipal", "Policier municipal", "La sécurité d'une ville, au service du maire."],
      ["surveillant-penitentiaire", "Surveillant pénitentiaire", "Encadrer des personnes détenues, avec un concours accessible."],
      ["avocat", "Avocat", "Le droit aussi, mais du côté de la défense, après de longues études."],
    ],
    faq: [
      ["Quel diplôme faut-il pour devenir policier ?", "Le bac, pour passer le concours externe de gardien de la paix. Un policier adjoint peut être recruté sans diplôme, dès 18 ans. Pour devenir officier, il faut un bac + 3, et un bac + 5 pour commissaire. Dans tous les cas, il y a une sélection et une enquête administrative."],
      ["Combien gagne un policier débutant ?", `Un gardien de la paix au premier échelon gagne environ ${eur(2372)} brut par mois, indemnité de police comprise, soit près de 1 830 € nets. Pendant l'école, un élève touche environ ${eur(2018)} brut. Les nuits, les dimanches et certaines primes s'ajoutent.`],
      ["Quel âge faut-il avoir pour le concours ?", "Il faut avoir au moins 17 ans et moins de 45 ans pour le concours externe de gardien de la paix. Des exceptions existent pour l'âge maximum, par exemple selon la situation familiale. Vérifie ta situation sur le site de recrutement de la Police nationale."],
      ["Combien de temps dure la formation de policier ?", "Deux ans : 12 mois dans une école nationale de police, puis 12 mois de stage sur le terrain. La formation est payée, et l'hébergement à l'école est gratuit. En échange, tu t'engages à travailler au moins 5 ans pour la Police nationale."],
      ["Peut-on choisir sa ville quand on devient policier ?", "Pas vraiment au début. Tu choisis parmi les postes proposés, selon ton classement à la sortie de l'école. Prépare-toi à partir loin de chez toi. Une mutation est possible plus tard, avec de l'ancienneté."],
      ["Quelle différence entre policier et gendarme ?", "Le policier est un civil, fonctionnaire, qui travaille surtout en ville. Le gendarme est un militaire, souvent logé dans sa caserne, qui couvre surtout les campagnes et les petites villes. Les missions se ressemblent : prévention, secours, enquêtes. Les concours sont séparés."],
      ["Peut-on faire son stage de 3e dans la police ?", "C'est possible dans certains commissariats et dans des polices municipales. Il faut s'y prendre plusieurs mois avant, car les places sont rares. Tu observes l'accueil, les bureaux et le matériel, sans aller en intervention. La gendarmerie et les tribunaux sont de bonnes solutions de secours."],
    ],
  };
};
