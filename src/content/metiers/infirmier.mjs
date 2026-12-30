// Fiche métier : infirmier. Modèle des fiches : src/metiers.mjs.
import { eur } from "../../data/salaires.mjs";
import { commun, bmo, guidesEleves } from "../../data/sources-metiers.mjs";

export default ({ ext, table }) => {
  const S = {
    ...commun(ext),
    onisep: ext("https://www.onisep.fr/ressources/univers-metier/metiers/infirmier-infirmiere", "Onisep, fiche métier infirmier"),
    reforme: ext("https://sante.gouv.fr/la-formation-en-soins-infirmiers", "ministère de la Santé, la formation en soins infirmiers"),
    grille: ext("https://jobpublic.fr/blog/grille-indiciaire-infirmier-hospitalier-2026-post-segur", "JobPublic, grille des infirmiers hospitaliers 2026"),
    jt: ext("https://www.infirmiers.com/forum/journee-type-d-une-infirmiere-hospitalier-t119151-45.html", "infirmiers.com, journées types racontées par des infirmières"),
  };
  const B = bmo(36491, 21901);
  return {
    slug: "infirmier", quiz: "infirmier", nom: "Infirmier", de: "d'infirmier", un: "un infirmier",
    photo: "metier-infirmier", published: "2026-12-30", modified: "2026-12-30",
    title: "Infirmier : études, salaire, journée type | Stagavis",
    h1: "Devenir infirmier : le métier, le salaire et les études",
    description: "Le métier d'infirmier expliqué simplement : la vraie journée à l'hôpital, les études en 3 ans, le salaire en 2026, l'évolution et comment le tester.",
    lead: "Entre 6 h 30 et 14 h, un infirmier d'hôpital soigne, surveille, rassure et note tout. Voici le déroulé heure par heure, ce que change la nouvelle formation, le salaire et les suites possibles.",
    faits: [
      ["Diplôme obligatoire", "Diplôme d'État, en 3 ans"],
      ["Salaire débutant à l'hôpital", `${eur(1944.5 + 241.21)} brut par mois`, "avant les primes de nuit et de dimanche"],
      ["Stages pendant les études", "66 semaines"],
      ["Embauches prévues en 2026", B.n, "infirmiers et sages-femmes"],
    ],
    brief: `Un infirmier ou une infirmière soigne des patients : prises de sang, perfusions, pansements, médicaments, surveillance. Il ou elle fait aussi le lien entre le malade, sa famille et les médecins. Il faut le diplôme d'État, en 3 ans après le bac, avec une admission sur Parcoursup. À l'hôpital public, un débutant gagne environ ${eur(1944.5 + 241.21)} brut par mois, avant les primes. Le métier recrute beaucoup : ${B.n} embauches prévues en 2026, avec les sages-femmes. En échange, il demande des horaires décalés et une vraie résistance.`,
    metier: `
<p>L'infirmier est la personne que le patient voit le plus. Il applique les prescriptions du médecin, mais il ne fait pas qu'exécuter : il évalue l'état du malade, repère ce qui change et alerte. Une fièvre qui monte, un regard différent, une douleur nouvelle, c'est souvent lui qui le voit en premier.</p>
<p>Il peut aussi agir seul dans certains cas : prendre en charge une plaie simple, faire une consultation infirmière, prescrire certains produits de santé (${S.onisep}). Ce rôle a été élargi par une loi de 2025.</p>
<h3>Infirmier, aide-soignant, médecin : qui fait quoi ?</h3>
<ul>
<li><b>L'aide-soignant</b> accompagne la toilette, les repas, le confort, sous la responsabilité de l'infirmier.</li>
<li><b>L'infirmier</b> fait les soins, surveille, prépare et donne les traitements.</li>
<li><b>Le médecin</b> pose le diagnostic et prescrit.</li>
</ul>`,
    journeeIntro: `<p>L'hôpital tourne jour et nuit : les équipes se relaient. Voici une matinée dans un service, de 6 h 30 à 14 h, d'après les journées racontées par des infirmières sur le site infirmiers.com. Chaque service a ses propres horaires.</p>`,
    etapes: [
      ["6 h 30", "Écouter l'équipe de nuit", "Qui a mal dormi, qui a de la fièvre, qui sort aujourd'hui. Ces quinze minutes s'appellent les transmissions."],
      ["De 6 h 45 à 9 h", "Le premier tour", "Prises de sang, médicaments du matin, tension, température. Tu entres dans chaque chambre et tu regardes autant que tu soignes."],
      ["De 9 h à 11 h 30", "Médecins et soins", "Tu fais le point avec les médecins, puis tu poses les perfusions, tu refais les pansements, tu aides à la toilette."],
      ["De 11 h 30 à 13 h 30", "Traitements du midi et dossiers", "Insuline, nouveaux traitements, retours à la maison à organiser. Tout ce qui est fait doit être écrit."],
      ["13 h 45", "Passer le relais", "Tu transmets à l'équipe de l'après-midi, qui reste jusqu'à 21 h. Puis vient l'équipe de nuit."],
    ],
    journeeApres: `<p>Entre ces étapes, il y a tout ce qui n'est pas prévu : une sonnette, une famille inquiète, une urgence. Certains services travaillent en journées de 12 heures, avec plus de jours de repos ensuite.</p>
<h3>Et en libéral ?</h3>
<p>L'infirmier à son compte se déplace chez les gens, tôt le matin et en fin de journée, avec la même tournée plusieurs jours de suite. Il connaît ses patients, mais il gère aussi ses papiers et ses remplacements.</p>
<p>Sources : ${S.jt} ; ${S.onisep}.</p>`,
    lieux: `${table("Où travailler comme infirmier", ["Où", "Ce que tu y fais", "Le rythme"], [
      ["Hôpital ou clinique", "Un service précis : urgences, chirurgie, pédiatrie, psychiatrie.", "Matin, soir ou nuit, week-ends"],
      ["Maison de retraite", "Suivi au long cours de personnes âgées.", "En journée, week-ends par roulement"],
      ["À domicile, en libéral", "Pansements, injections, surveillance chez les patients.", "Tôt le matin et le soir"],
      ["Collège, lycée, entreprise", "Écoute, prévention, premiers soins.", "Horaires de journée"],
      ["Humanitaire, armée, pompiers", "Soigner dans des conditions difficiles.", "Par missions"],
    ])}
<p>La plupart des infirmiers sont salariés d'un hôpital ou d'une clinique (${S.onisep}).</p>`,
    oui: ["Tu te sens utile quand tu t'occupes des autres", "Tu restes calme quand quelqu'un panique", "Tu es rigoureux : une dose ne s'invente pas", "Tu aimes le travail d'équipe", "Tu veux un métier où il y a de l'emploi partout"],
    non: ["Tu ramènes chez toi toutes les peines des autres", "Travailler la nuit ou à Noël te paraît impossible", "Tu cherches un travail tranquille et prévisible", "Le sang et les odeurs te font vraiment tourner de l'œil"],
    plus: [
      ["Du travail partout en France", `${B.n} embauches prévues en 2026 avec les sages-femmes, dont ${B.pct} % jugées difficiles (${S.bmo}).`],
      ["Des études courtes pour un vrai métier", "Trois ans, un diplôme d'État reconnu, et 66 semaines de stage."],
      ["Des spécialités à tout âge", "Bloc, anesthésie, enfants, psychiatrie, cadre : on peut changer sans repartir de zéro."],
      ["Des liens forts", "Avec les patients, que tu vois dans un moment qui compte, et avec l'équipe."],
      ["La possibilité d'être à son compte", "En libéral, après deux ans d'expérience."],
    ],
    moins: [
      ["Les horaires", "Nuits, week-ends, jours fériés, plannings qui changent."],
      ["La charge de travail", "Quand il manque quelqu'un, les autres courent."],
      ["L'émotion", "La douleur, la mort, les familles : il faut apprendre à en parler et à prendre du recul."],
      ["Le corps", "On marche, on porte, on reste debout."],
      ["Un salaire discuté", "Il a augmenté depuis 2020, mais il reste modeste au départ pour de telles responsabilités."],
    ],
    apprend: `
<ul>
<li><b>La rigueur</b> : vérifier deux fois, écrire tout.</li>
<li><b>Les priorités</b> : cinq demandes, deux mains, laquelle d'abord ?</li>
<li><b>La parole juste</b> : rassurer sans promettre.</li>
<li><b>Le travail en équipe</b> : transmettre vite et clairement.</li>
<li><b>Le sang-froid</b> : agir d'abord, trembler après.</li>
</ul>
<p>Ces qualités sont recherchées bien au-delà de l'hôpital : prévention, formation, laboratoires, direction d'établissements.</p>`,
    devenir: `
<p>Le diplôme d'État est obligatoire. Il se prépare en 3 ans dans un institut de formation en soins infirmiers, l'IFSI, après une sélection sur dossier dans Parcoursup.</p>
<h3>Ce qui a changé à la rentrée 2026</h3>
<p>Une nouvelle formation s'applique depuis septembre 2026. Elle dure toujours 3 ans, avec 66 semaines de stage, dont 5 en psychiatrie et en santé de l'enfant, et le diplôme est maintenant délivré par les universités (${S.reforme}). Si tu lis une page qui date d'avant, vérifie qu'elle est à jour.</p>
${table("Les chemins vers le diplôme d'infirmier", ["Tu viens de", "Comment entrer"], [
      ["Terminale, tous les bacs", "Parcoursup, sur dossier"],
      ["Études supérieures ou réorientation", "Parcoursup aussi"],
      ["Aide-soignant ou auxiliaire de puériculture", "Une sélection à part, après 3 ans de métier"],
    ])}
<h3>Pour un bon dossier</h3>
<p>Montre que tu connais le métier : un stage, un job d'été en maison de retraite, le secourisme, du bénévolat. Une expérience racontée avec précision vaut mieux que « j'aime aider les gens ».</p>
<h3>En reconversion</h3>
<p>La formation est ouverte aux adultes. Renseigne-toi sur les aides de ta région, et demande aux hôpitaux s'ils financent des études contre un engagement. Commence par une immersion (${S.immersion}).</p>
<p>Source : ${S.onisep}.</p>`,
    salaire: `
<p>À l'hôpital public, le salaire suit une grille nationale : il monte automatiquement avec les années. S'y ajoute un complément de 241 € brut par mois, versé depuis 2020 (${S.grille}).</p>
${table("Salaire brut par mois à l'hôpital public en 2026, hors primes", ["Ancienneté", "Salaire de base", "Avec le complément"], [
      ["Au début", eur(1944.5), eur(1944.5 + 241.21)],
      ["Après 2 ans et demi", eur(2200.48), eur(2200.48 + 241.21)],
      ["Après 6 ans et demi", eur(2417.08), eur(2417.08 + 241.21)],
      ["Après 15 ans", eur(2855.21), eur(2855.21 + 241.21)],
      ["En fin de grille, après 26 ans", eur(3337.64), eur(3337.64 + 241.21)],
    ])}
<p>Les nuits, les dimanches et les jours fériés sont payés en plus. Dans le privé, chaque établissement suit sa convention : compare le salaire, mais aussi le nombre de patients par infirmier.</p>
<h3>Et en libéral ?</h3>
<p>Tu es payé à l'acte et tu paies toi-même tes charges, ta voiture et tes remplaçants. Le revenu dépend de la tournée et du nombre de jours travaillés.</p>
<h3>Pendant les études</h3>
<p>Les stages sont indemnisés, et des bourses existent auprès de ta région. Notre guide sur <a href="/guides/gratification-de-stage">la gratification de stage</a> explique les règles générales, mais les études de santé ont leurs propres règles : demande à ton institut.</p>`,
    debouches: `
<p>Avec une population qui vieillit, les besoins augmentent dans tous les types de structures (${S.onisep}). En 2026, ${B.pct} % des embauches prévues d'infirmiers et de sages-femmes sont jugées difficiles (${S.bmo}). Un jeune diplômé a donc souvent le choix.</p>
<h3>Comment évoluer</h3>
<ol>
<li><b>Infirmier anesthésiste</b> : endormir et surveiller pendant une opération.</li>
<li><b>Infirmier de bloc opératoire</b> : assister le chirurgien.</li>
<li><b>Puériculteur ou puéricultrice</b> : les bébés et les enfants.</li>
<li><b>Infirmier en pratique avancée</b> : suivre des patients et prescrire dans un cadre défini.</li>
<li><b>Cadre de santé</b> : diriger une équipe ou former les étudiants.</li>
</ol>
<p>Chacune de ces voies demande un nouveau diplôme, parfois après quelques années de métier.</p>
<h3>S'installer en libéral</h3>
<p>Il faut deux ans d'expérience. Des aides existent dans les zones qui manquent de soignants (${S.onisep}).</p>`,
    tester: `
<p>Le meilleur test, c'est un job d'été ou un service civique dans une maison de retraite ou un hôpital. Tu verras si le contact avec la maladie t'épuise ou te porte.</p>
<h3>Ton stage de 3e ou de 2de</h3>
<p>Les services de soins sont prudents avec les élèves, à cause du secret médical. Essaie d'abord une maison de retraite, une pharmacie, un cabinet ou l'infirmière de ton établissement, et écris tôt à l'hôpital. Tu observes, sans faire de soins (${S.eleve}). Ce que tu vois et entends reste sur place : aucune photo, aucun nom.</p>
${guidesEleves}`,
    ou: ["Maison de retraite", "Hôpital ou clinique, par le service des stages", "Infirmerie de ton collège ou de ton lycée", "Pharmacie", "Centre de santé"],
    questions: ["Qu'est-ce qui vous a fait rester dans ce métier ?", "Comment faites-vous pour ne pas tout ramener chez vous ?", "Combien de patients avez-vous en même temps ?", "Quel service conseillez-vous pour commencer ?", "Qu'est-ce qu'on n'apprend pas à l'école ?"],
    testerApres: "",
    proches: [
      ["aide-soignant", "Aide-soignant", "Le soin au quotidien, au plus près des personnes, après une formation d'environ un an."],
      ["sage-femme", "Sage-femme", "Suivre la grossesse et la naissance, avec des études plus longues."],
      ["kinesitherapeute", "Kinésithérapeute", "Rééduquer, avec des patients qu'on suit plusieurs semaines."],
      ["pompier", "Pompier", "Les secours d'urgence, avec le travail d'équipe et le sport."],
      ["veterinaire", "Vétérinaire", "Soigner aussi, mais des animaux, après un concours très sélectif."],
    ],
    faq: [
      ["Combien d'années d'études pour être infirmier ?", "Trois ans après le bac, dans un institut de formation en soins infirmiers. La formation compte 66 semaines de stage et mène au diplôme d'État, obligatoire pour exercer. Une nouvelle version s'applique depuis la rentrée de septembre 2026. Les spécialités demandent des études en plus."],
      ["Combien gagne un infirmier débutant ?", `À l'hôpital public, environ ${eur(1944.5 + 241.21)} brut par mois : ${eur(1944.5)} de salaire de base et 241 € de complément. Les nuits, les dimanches et les jours fériés s'ajoutent. Le salaire monte ensuite avec l'ancienneté, selon une grille nationale.`],
      ["Quel bac faut-il pour entrer en IFSI ?", "Tous les bacs sont acceptés, généraux, technologiques ou professionnels. La sélection se fait sur dossier, par Parcoursup. Les notes en sciences comptent, mais aussi l'expression écrite et la connaissance du métier. Un stage ou un job auprès de personnes fragiles aide beaucoup."],
      ["Quels sont les horaires d'un infirmier ?", "À l'hôpital, on travaille par équipes : le matin, par exemple de 6 h 30 à 14 h, l'après-midi jusqu'à 21 h, ou la nuit. Les week-ends sont travaillés par roulement. En école ou en entreprise, les horaires sont ceux de la journée."],
      ["Un infirmier peut-il travailler à son compte ?", "Oui, après deux ans d'expérience. L'infirmier libéral se déplace chez ses patients ou les reçoit dans un cabinet. Il est payé à l'acte et gère ses frais. Des aides existent pour s'installer là où les soignants manquent."],
      ["Quelle est la différence entre infirmier et aide-soignant ?", "L'aide-soignant s'occupe du confort et de l'hygiène, sous la responsabilité de l'infirmier. L'infirmier fait les soins techniques, donne les traitements et surveille. Un aide-soignant peut devenir infirmier par une sélection à part, après trois ans d'expérience."],
      ["Le métier d'infirmier est-il trop dur ?", "Il est exigeant : horaires décalés, charge de travail, émotions fortes. Beaucoup y trouvent aussi du sens et de vrais liens. Le choix du service change tout. Teste avec un job d'été dans une maison de retraite avant de t'engager."],
    ],
  };
};
