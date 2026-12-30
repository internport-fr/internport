// Fiche métier : électricien. Modèle des fiches : src/metiers.mjs.
import { SMIC, eur } from "../../data/salaires.mjs";
import { commun, bmo, auMoinsSmic, tableApprenti, guidesEleves } from "../../data/sources-metiers.mjs";

export default ({ ext, table }) => {
  const S = {
    ...commun(ext),
    onisep: ext("https://www.onisep.fr/ressources/univers-metier/metiers/electricien-installateur-electricienne-installatrice", "Onisep, fiche métier électricien installateur"),
    cap: ext("https://www.onisep.fr/ressources/univers-formation/formations/lycees/cap-electricien", "Onisep, CAP électricien"),
    choose: ext("https://www.chooseandconnect.com/explorer-metiers/electricien-du-batiment", "Choose & Connect, électricien du bâtiment"),
    grille: ext("https://www.ffbatiment.fr/actualites-batiment/actualite/nouvelle-grille-des-salaires-en-region-centre-val-de-loire-applicable-au-1er-octobre-2026", "Fédération française du bâtiment, grille du Centre-Val de Loire"),
    inrs: ext("https://www.inrs.fr/risques/electriques/ce-qu-il-faut-retenir.html", "INRS, les risques électriques"),
    sp: ext("https://entreprendre.service-public.gouv.fr/vosdroits/F38552", "Service-Public, conditions pour être électricien"),
  };
  const B = bmo(10795, 6645);
  return {
    slug: "electricien", quiz: "elec", nom: "Électricien", de: "d'électricien", un: "un électricien",
    photo: "metier-electricien", published: "2026-12-30", modified: "2026-12-30",
    title: "Électricien : métier, salaire, études, journée | Stagavis",
    h1: "Devenir électricien : le métier, le salaire et les études",
    description: "Le métier d'électricien expliqué simplement : la vraie journée sur un chantier, la sécurité, le CAP et le bac pro, le salaire en 2026 et comment le tester.",
    lead: "Lire un plan, tirer des câbles, brancher, tester, et voir la lumière s'allumer. L'électricien est de tous les chantiers. Voici sa journée, ses études, son salaire et la règle qui passe avant tout : couper le courant.",
    faits: [
      ["Diplôme d'entrée", "CAP, en 2 ans", "ou bac pro, en 3 ans"],
      ["Salaire débutant", `${eur(SMIC.mois)} à ${eur(2500)} brut`, "par mois, selon l'Onisep"],
      ["Embauches prévues en 2026", B.n, "dans le bâtiment"],
      ["Jugées difficiles", `${B.pct} %`, "par les employeurs"],
    ],
    brief: `Un électricien ou une électricienne installe, raccorde et dépanne l'électricité des maisons, des immeubles et des entreprises. Il s'occupe aussi du réseau informatique, des alarmes et des bornes de recharge. Le CAP électricien se prépare en 2 ans après la 3e, le bac pro en 3 ans. Un débutant gagne de ${eur(SMIC.mois)} à ${eur(2500)} brut par mois selon l'Onisep. Le bâtiment prévoit ${B.n} embauches d'ouvriers électriciens en 2026, dont ${B.pct} % jugées difficiles. On peut ensuite diriger des chantiers ou s'installer.`,
    metier: `
<p>L'électricien commence par lire. Un plan lui dit où passent les câbles, où vont les prises, quel tableau alimente quelle pièce. Ensuite il repère, perce, fixe les gaines, tire les fils, pose les appareils et raccorde. À la fin, il teste tout avant de remettre le courant (${S.onisep}).</p>
<p>Il ne pose pas que des prises : câbles informatiques, vidéosurveillance, alarmes, chauffage, panneaux solaires et bornes pour voitures électriques font partie du métier.</p>
<h3>Installer ou dépanner ?</h3>
<ul>
<li><b>Installer</b> : des chantiers neufs ou en rénovation, plusieurs jours ou plusieurs mois au même endroit, en équipe.</li>
<li><b>Dépanner</b> : plusieurs clients par jour, une panne différente à chaque fois, souvent seul.</li>
<li><b>Entretenir</b> : dans une usine, un hôpital ou les transports, pour que rien ne s'arrête.</li>
</ul>`,
    journeeIntro: `<p>Sur un chantier, l'électricien avance avec les autres métiers : il passe après le maçon et avant le peintre. Voici une journée dans un appartement en rénovation. L'heure de départ dépend de l'entreprise et de la distance du chantier.</p>`,
    etapes: [
      ["Le matin, au dépôt", "Charger et faire le point", "Câbles, gaines, outils, tableau : tu vérifies que rien ne manque. Le chef dit ce qui doit être fini ce soir."],
      ["En arrivant", "Lire le plan et couper le courant", "Tu repères les emplacements avec l'équipe. Puis tu coupes, et tu vérifies que c'est vraiment coupé."],
      ["Dans la matinée", "Passer les gaines et tirer les câbles", "Percer, fixer, tirer à deux. C'est la partie la plus physique, souvent à genoux ou bras levés."],
      ["L'après-midi", "Raccorder ou dépanner", "Tu branches les prises et le tableau. Un autre jour, tu pars chez un particulier dont le disjoncteur saute."],
      ["Avant de partir", "Tester, ranger, expliquer", "Tu mesures, tu contrôles, tu nettoies. Si le client est là, tu lui montres comment ça marche."],
    ],
    journeeApres: `<p>On travaille en général du lundi au vendredi. En dépannage, certaines entreprises demandent des astreintes : tu restes joignable le soir ou le week-end. Dans une grande entreprise, un chantier peut durer plusieurs mois loin de chez toi.</p>
<p>Sources : ${S.onisep} ; ${S.choose}.</p>`,
    lieux: `${table("Où travailler comme électricien", ["Où", "Ce que tu y fais", "Le rythme"], [
      ["Artisan ou petite entreprise", "Un peu de tout : rénovation, neuf, dépannage.", "En journée, contact avec les clients"],
      ["Grande entreprise du bâtiment", "Immeubles, bureaux, hôpitaux.", "Longs chantiers, déplacements"],
      ["Usine", "Entretien des machines et des installations.", "En journée ou par équipes"],
      ["EDF, SNCF, RATP", "Réseaux, gares, matériel.", "Parfois la nuit ou le week-end"],
      ["Énergies renouvelables", "Panneaux solaires, bornes de recharge.", "En extérieur, sur les toits"],
    ])}
<p>Source : ${S.onisep}.</p>`,
    oui: ["Tu aimes comprendre comment ça marche", "Tu es méthodique : tu fais les choses dans l'ordre", "Tu préfères bouger que rester assis", "Tu respectes une règle de sécurité même si tu es pressé", "Le bricolage t'attire"],
    non: ["Tu fais les choses vite et tu vérifies après", "Tu as le vertige ou mal aux genoux", "Tu veux travailler toujours au même endroit", "Tu distingues mal certaines couleurs : parles-en au médecin, car les fils ont un code couleur"],
    plus: [
      ["Du travail partout", `${B.n} embauches prévues en 2026 pour les ouvriers électriciens du bâtiment, dont ${B.pct} % jugées difficiles (${S.bmo}).`],
      ["Un résultat visible", "Le soir, la lumière marche, et c'est toi qui l'as fait."],
      ["Un métier qui bouge", "Solaire, voiture électrique, maison connectée : il y a toujours à apprendre."],
      ["Des jours variés", "Un appartement le lundi, un magasin le mercredi."],
      ["L'installation à ton compte", "Possible avec un CAP, et la demande est là."],
    ],
    moins: [
      ["Le danger du courant", `Les accidents électriques sont rares, mais très graves (${S.inrs}). La sécurité n'est jamais une option.`],
      ["Le corps", "Bras en l'air, à genoux, dans la poussière ou le froid."],
      ["Les déplacements", "Le chantier peut être loin, et il change souvent."],
      ["La pression des délais", "Quand un métier prend du retard, tous les suivants courent."],
      ["Des normes qui changent", "Il faut se former pendant toute sa carrière."],
    ],
    apprend: `
<ul>
<li><b>La logique</b> : chercher une panne, c'est éliminer les causes une par une.</li>
<li><b>La lecture de plans</b>, utile dans tout le bâtiment et l'industrie.</li>
<li><b>La rigueur</b> : un seul fil mal serré peut provoquer un incendie.</li>
<li><b>La prévention</b> : penser au risque avant d'agir.</li>
<li><b>Expliquer</b> : parler simplement d'une chose technique à un client.</li>
</ul>
<p>Ces bases ouvrent la maintenance, la domotique, les ascenseurs, la climatisation et les énergies renouvelables.</p>`,
    devenir: `
${table("Les diplômes de l'électricité", ["Diplôme", "Après", "Durée", "Pour quoi faire"], [
      ["CAP électricien", "La 3e", "2 ans", "Travailler sur un chantier"],
      ["Bac pro métiers de l'électricité (MELEC)", "La 3e", "3 ans", "Chantiers plus techniques, ou études"],
      ["BP électricien", "Un CAP", "2 ans", "Devenir très qualifié"],
      ["CS technicien en énergies renouvelables", "Un CAP ou un bac pro", "1 an", "Te spécialiser dans le solaire"],
      ["BTS électrotechnique", "Un bac", "2 ans", "Encadrer, étudier des projets"],
    ])}
<h3>CAP ou bac pro ?</h3>
<p>Choisis le <b>CAP</b> si tu veux travailler vite, surtout en apprentissage. Il comprend 14 semaines de stage quand on le prépare au lycée (${S.cap}). Choisis le <b>bac pro</b> si tu hésites encore à poursuivre des études : il ouvre le BTS. Dans les deux cas, l'apprentissage est très courant.</p>
<h3>L'habilitation électrique</h3>
<p>Avant de travailler sur une installation, il faut une formation à la sécurité et une habilitation donnée par l'employeur (${S.inrs}). Ce n'est pas un diplôme de plus : c'est l'autorisation de faire telle ou telle tâche.</p>
<h3>En reconversion</h3>
<p>Des titres professionnels permettent d'apprendre le métier en formation pour adultes. Commence par quelques jours en entreprise (${S.immersion}) : tu sauras vite si tu aimes le chantier.</p>`,
    salaire: `
<p>L'Onisep indique de ${eur(SMIC.mois)} à ${eur(2500)} brut par mois pour un débutant. Dans le bâtiment, les minimums sont fixés région par région, selon un niveau appelé « coefficient ». Voici l'exemple d'une région.</p>
${table("Exemple : minimums du Centre-Val de Loire, entreprises de plus de 10 salariés, au 1er octobre 2026", ["Niveau", "Brut par mois"], [
      ["Ouvrier débutant (150)", auMoinsSmic(1867.02)],
      ["Ouvrier (170)", auMoinsSmic(1885)],
      ["Ouvrier professionnel (185)", eur(1936)],
      ["Compagnon professionnel (210)", eur(2080)],
      ["Compagnon professionnel (230)", eur(2202)],
      ["Maître ouvrier (250)", eur(2322)],
      ["Maître ouvrier, chef d'équipe (270)", eur(2448)],
    ])}
<p>Source : ${S.grille}. Ta région a sa propre grille. Et ce sont des minimums : quand les candidats manquent, beaucoup se négocie.</p>
<h3>Ce qui s'ajoute</h3>
<ul>
<li><b>Les repas et les trajets</b> : des indemnités existent pour les ouvriers du bâtiment.</li>
<li><b>Les heures supplémentaires</b> et les astreintes.</li>
<li><b>Le véhicule</b>, parfois prêté par l'entreprise.</li>
</ul>
<h3>En apprentissage</h3>
${tableApprenti(table)}
<p>Le bâtiment prévoit parfois mieux que ce minimum : demande au centre de formation. À lire aussi : <a href="/guides/stage-ou-alternance">Stage ou alternance</a>.</p>`,
    debouches: `
<p>Le métier recrute, et les entreprises cherchent des gens polyvalents (${S.onisep}). En 2026, ${B.pct} % des embauches prévues d'ouvriers électriciens du bâtiment sont jugées difficiles (${S.bmo}). La rénovation des logements, le solaire et les bornes de recharge ajoutent du travail.</p>
<h3>Comment évoluer</h3>
<ol>
<li><b>Électricien</b> : tu deviens autonome.</li>
<li><b>Chef d'équipe</b> : tu organises le travail de quelques personnes.</li>
<li><b>Chef de chantier</b> : tu gères les délais, le matériel et le budget.</li>
<li><b>Spécialiste</b> : ascenseurs, climatisation, domotique, solaire.</li>
<li><b>À ton compte</b>, comme artisan.</li>
</ol>
<h3>S'installer : les conditions</h3>
<p>Il faut un diplôme du métier, comme le CAP ou le BP, ou 3 ans d'expérience reconnus par la chambre de métiers (${S.sp}, vérifié le 21 février 2026). Ajoute une assurance pour les travaux : elle est indispensable avant le premier chantier.</p>`,
    tester: `
<p>Bricole chez toi, mais sans toucher à l'électricité de la maison. Un petit montage à piles, une lampe de bureau en kit ou un club de robotique suffit pour voir si la logique te plaît.</p>
<h3>Ton stage de 3e ou de 2de chez un électricien</h3>
<p>Un artisan peut hésiter à emmener un élève sur un chantier : c'est normal, il y a des risques. Propose d'observer, de préparer le matériel, de suivre un dépannage. Tu ne touches ni aux fils, ni aux machines, ni aux échafaudages (${S.eleve}). Mets de bonnes chaussures et demande quels équipements on te prête.</p>
${guidesEleves}`,
    ou: ["Artisan électricien de ta commune", "Service technique de la mairie", "Service entretien d'un hôpital ou d'un lycée", "Magasin de matériel électrique", "Entreprise de panneaux solaires"],
    questions: ["Quelle est la panne la plus étrange que vous ayez vue ?", "Comment vérifiez-vous que le courant est coupé ?", "Préférez-vous les chantiers neufs ou la rénovation ?", "Qu'est-ce qui a changé depuis vos débuts ?", "Que regardez-vous chez un apprenti ?"],
    testerApres: "",
    proches: [
      ["plombier", "Plombier chauffagiste", "L'eau et le chauffage : même logique, mêmes chantiers, autres outils."],
      ["mecanicien-automobile", "Mécanicien automobile", "Chercher la panne aussi, dans un atelier, avec beaucoup d'électronique."],
      ["technicien-de-maintenance", "Technicien de maintenance", "Garder des machines en marche dans une usine."],
      ["installateur-panneaux-solaires", "Installateur de panneaux solaires", "L'électricité en plein air, sur les toits."],
      ["domoticien", "Domoticien", "La maison connectée, entre l'électricité et l'informatique."],
    ],
    faq: [
      ["Quel diplôme faut-il pour être électricien ?", "Le CAP électricien, en 2 ans après la 3e, suffit pour travailler. Le bac pro métiers de l'électricité et de ses environnements connectés dure 3 ans et permet de continuer en BTS. Des formations pour adultes existent aussi, avec des titres professionnels."],
      ["Combien gagne un électricien débutant ?", `De ${eur(SMIC.mois)} à ${eur(2500)} brut par mois, selon l'Onisep. Dans le bâtiment, le minimum dépend de la région et du niveau. Les repas, les trajets, les heures supplémentaires et les astreintes peuvent s'ajouter.`],
      ["Le métier d'électricien est-il dangereux ?", "Le courant peut tuer, mais les accidents sont rares quand les règles sont suivies : couper, vérifier, se protéger. Une habilitation est obligatoire avant d'intervenir. Les autres risques sont ceux des chantiers : chutes, coupures, mauvaises postures."],
      ["CAP ou bac pro pour devenir électricien ?", "Le CAP est plus court et très pratique : bien pour travailler vite. Le bac pro prend un an de plus, va plus loin en technique et ouvre le BTS. Tu peux aussi commencer par un CAP puis ajouter un BP ou une spécialité."],
      ["Un électricien travaille-t-il le week-end ?", "Rarement sur les chantiers, qui tournent surtout du lundi au vendredi. En dépannage, dans l'industrie ou les transports, il peut y avoir des astreintes, des nuits ou des week-ends, payés en plus. Pose la question avant de signer."],
      ["Peut-on s'installer comme électricien sans diplôme ?", "Oui, avec 3 ans d'expérience effective dans le métier, à faire reconnaître par la chambre de métiers. Sinon, il faut un CAP, un BP ou un diplôme équivalent en électricité. Une assurance pour les travaux est aussi nécessaire."],
      ["Que fait-on en stage de 3e chez un électricien ?", "On observe un chantier ou un dépannage, on aide à préparer le matériel et on apprend à lire un plan simple. On ne touche ni aux fils, ni aux machines. Prévois des chaussures solides et des vêtements qui ne craignent rien."],
    ],
  };
};
