// Fiche métier : coiffeur. Modèle des fiches : src/metiers.mjs.
import { SMIC, eur } from "../../data/salaires.mjs";
import { commun, bmo, auMoinsSmic, tableApprenti, guidesEleves } from "../../data/sources-metiers.mjs";

export default ({ ext, table }) => {
  const S = {
    ...commun(ext),
    onisep: ext("https://www.onisep.fr/ressources/univers-metier/metiers/coiffeur-coiffeuse", "Onisep, fiche métier coiffeur"),
    cap: ext("https://www.onisep.fr/ressources/univers-formation/formations/lycees/cap-metiers-de-la-coiffure", "Onisep, CAP métiers de la coiffure"),
    cidj: ext("https://www.cidj.com/metiers/coiffeuse-coiffeur", "CIDJ, fiche métier coiffeur"),
    maurane: ext("https://podcast.ausha.co/et-si-c-etait-moi/maurane-coiffeuse", "podcast « Et si c'était moi ? », Maurane, coiffeuse"),
    sp: ext("https://entreprendre.service-public.gouv.fr/vosdroits/F39127", "Service-Public, conditions pour être coiffeur"),
    grille: ext("https://payfit.com/fr/ccn/coiffure/grille-de-salaire/", "PayFit, grille de la coiffure 2026"),
    ccn: ext("https://travail-industrie.com/outils/conventions-collectives/coiffure-tout-savoir-primes-preavis-salaires-idcc-2596", "détail de la convention de la coiffure"),
    inrs: ext("https://www.inrs.fr/metiers/commerce-service/coiffure.html", "INRS, les risques du métier en coiffure"),
  };
  const B = bmo(14579, 9733);
  return {
    slug: "coiffeur", quiz: "beaute", nom: "Coiffeur", de: "de coiffeur", un: "un coiffeur",
    photo: "metier-coiffeur", published: "2026-12-30", modified: "2026-12-30",
    title: "Coiffeur : métier, salaire, études, avantages | Stagavis",
    h1: "Devenir coiffeur : le métier, le salaire et les études",
    description: "Le métier de coiffeur expliqué simplement : la vraie journée au salon, les avantages et inconvénients, le CAP, le salaire en 2026 et comment le tester.",
    lead: "Couper, colorer, écouter, rassurer. Un coiffeur voit défiler des vies entières dans son miroir. Voici ce que le métier demande vraiment, ce qu'il paie et comment ouvrir un jour ton salon.",
    faits: [
      ["Diplôme d'entrée", "CAP, en 2 ans"],
      ["Salaire débutant", `${eur(SMIC.mois)} brut par mois`],
      ["Fin de journée", "Rarement avant 19 h"],
      ["Embauches prévues en 2026", B.n, "coiffeurs et esthéticiens"],
    ],
    brief: `Un coiffeur ou une coiffeuse conseille ses clients, lave, coupe, colore et coiffe leurs cheveux, puis vend des produits de soin. Le métier se passe debout, avec du monde le samedi et en fin de journée. Il faut un CAP métiers de la coiffure, en 2 ans après la 3e, et souvent un brevet professionnel ensuite. Un débutant gagne environ le Smic, ${eur(SMIC.mois)} brut par mois, plus des pourboires et parfois une part sur les ventes. On peut travailler en salon, à domicile ou sur des tournages, puis s'installer.`,
    metier: `
<p>Tout commence par une question : qu'est-ce que tu veux changer ? Le coiffeur regarde la nature du cheveu, la forme du visage, le temps que la personne passe chaque matin à se coiffer. Il propose, il explique, puis il coupe. Une bonne coupe, c'est d'abord une demande bien comprise.</p>
<p>Il maîtrise aussi la couleur, les mèches, le brushing, le chignon, parfois la barbe et les extensions. Il tient la caisse, prend les rendez-vous et garde le salon propre (${S.onisep}).</p>
<h3>Coiffeur, coloriste, barbier : faut-il choisir ?</h3>
<p>On apprend tout au début. Ensuite, certains se spécialisent : la couleur, la barbe, les cheveux bouclés, les mariages. Dans un petit salon, on reste polyvalent. Dans un grand, chacun a son domaine.</p>`,
    journeeIntro: `<p>La journée suit le carnet de rendez-vous. Il y a des creux et des moments où trois personnes attendent en même temps. Voici une journée de salon, sans horaires fixes : ils dépendent de la ville et de la clientèle.</p>`,
    etapes: [
      ["À l'ouverture", "Préparer le salon", "Serviettes, bacs, outils désinfectés, caisse. Tu regardes les rendez-vous : une couleur longue à 10 h change toute la matinée."],
      ["Le matin", "Les premiers clients", "Accueil, discussion, shampooing, coupe. Pendant qu'une couleur pose, tu commences une autre personne."],
      ["Vers midi", "Manger quand c'est possible", "La pause dépend du monde. Beaucoup de clients viennent justement à l'heure du déjeuner."],
      ["L'après-midi", "Techniques longues et ventes", "Mèches, lissages, chignons d'essai. Tu conseilles un soin, tu balaies entre deux clients, tu réponds au téléphone."],
      ["En fin de journée", "Le deuxième coup de feu", "Les gens sortent du travail. Une fois la porte fermée, tu nettoies, tu ranges et tu fais la caisse."],
    ],
    journeeApres: `<p>Le samedi et les veilles de fête sont les jours les plus pleins. En échange, la convention prévoit deux jours de repos par semaine, dont le dimanche ; le second est souvent le lundi (${S.ccn}).</p>
<p>Sources : ${S.onisep} ; ${S.cidj} ; ${S.maurane}.</p>`,
    lieux: `${table("Où travailler comme coiffeur", ["Où", "Ce que tu y fais", "Le rythme"], [
      ["Salon indépendant", "Un peu de tout, avec des clients fidèles.", "Souvent du mardi au samedi"],
      ["Salon d'une chaîne", "Beaucoup de passage, des méthodes communes.", "Ouvert parfois sans pause"],
      ["À domicile", "Personnes âgées, familles, mariages.", "Tu fixes tes rendez-vous"],
      ["Tournages, défilés, spectacles", "Coiffures sur mesure, perruques.", "Irrégulier, très peu de places"],
      ["Hôpital, maison de retraite, spa", "Un public qui ne peut pas se déplacer ou qui vient se détendre.", "En journée"],
    ])}
<p>Source : ${S.onisep}.</p>`,
    oui: ["Tu aimes parler avec des gens très différents", "Tu as le geste précis et le goût du beau", "Tu sais écouter une demande floue et la préciser", "Tu tiens debout toute la journée", "Tu veux un métier où l'on peut vite s'installer"],
    non: ["Tu as de l'eczéma, de l'asthme ou des allergies : demande l'avis d'un médecin", "Tu veux tes samedis libres", "Le contact permanent te fatigue", "Tu as mal au dos ou aux épaules"],
    plus: [
      ["Un effet immédiat", "La personne se regarde dans le miroir et sourit. Peu de métiers donnent une réponse aussi rapide."],
      ["Des clients qui reviennent", "On suit les mêmes gens pendant des années."],
      ["Beaucoup d'offres", `${B.n} embauches de coiffeurs et d'esthéticiens prévues en 2026, dont ${B.pct} % jugées difficiles (${S.bmo}).`],
      ["Plusieurs façons de travailler", "Salon, domicile, fauteuil loué, événement : tu peux changer de cadre sans changer de métier."],
      ["Une activité facile à emporter", "Des ciseaux et de l'expérience suffisent pour travailler dans une autre ville, ou un autre pays."],
    ],
    moins: [
      ["Le corps", `Debout, bras levés, gestes répétés : l'INRS cite les douleurs au dos et aux bras (${S.inrs}).`],
      ["Les produits", "Colorations et décolorations peuvent provoquer de l'eczéma ou de l'asthme. Les gants et une bonne aération ne sont pas une option."],
      ["Les samedis", "C'est le jour le plus chargé de la semaine."],
      ["Un salaire de base bas", "Les premiers niveaux de la grille sont sous le Smic, donc payés au Smic."],
      ["Une insertion inégale", "Les diplômés sont nombreux. L'Onisep conseille de la mobilité et une vraie motivation."],
    ],
    apprend: `
<ul>
<li><b>L'écoute</b> : reformuler avant d'agir, pour éviter la mauvaise surprise.</li>
<li><b>La précision</b> : un centimètre de trop ne se recolle pas.</li>
<li><b>La gestion du temps</b> : mener deux personnes à la fois sans que l'une se sente oubliée.</li>
<li><b>La vente</b> : conseiller un produit utile, sans insister.</li>
<li><b>La chimie de base</b> : comprendre ce que fait une couleur sur un cheveu.</li>
</ul>
<p>Ces compétences servent en esthétique, en vente, dans l'accueil et dans les marques de cosmétiques.</p>`,
    devenir: `
<p>Le CAP métiers de la coiffure est le point de départ. Beaucoup de coiffeurs ajoutent un BP, qui permet de monter en qualification.</p>
${table("Les diplômes de la coiffure", ["Diplôme", "Après", "Durée", "Pour quoi faire"], [
      ["CAP métiers de la coiffure", "La 3e", "2 ans", "Travailler en salon"],
      ["CS coiffure coupe couleur", "Un CAP", "1 an", "Te perfectionner"],
      ["Bac pro métiers de la coiffure", "La 3e", "3 ans", "Avoir le bac, apprendre aussi la gestion"],
      ["BP coiffure", "Un CAP", "2 ans", "Devenir très qualifié, diriger un salon"],
      ["BM coiffeur", "Un diplôme et de l'expérience", "Selon le centre", "Gérer une ou plusieurs entreprises"],
    ])}
<h3>Après la 3e</h3>
<p>En <b>apprentissage</b>, tu passes tes journées au salon et tu es payé. En <b>lycée professionnel</b>, tu fais 12 semaines de stage sur deux ans (${S.cap}). Avant de signer, demande quand tu toucheras un vrai client : certains apprentis restent longtemps au balai et au shampooing.</p>
<h3>Après le bac ou en reconversion</h3>
<p>Le CAP peut se faire en un an après un autre CAP. En reconversion, compte aussi le temps d'entraînement sur têtes d'essai : la main vient avec le nombre. Le site public ${S.immersion} aide à passer quelques jours dans un salon avant de décider.</p>
<p>Méfie-toi des écoles privées chères : vérifie que la formation prépare bien au CAP ou au BP, et le taux de réussite.</p>`,
    salaire: `
<p>Un coiffeur débutant est payé au Smic : ${eur(SMIC.mois)} brut par mois pour 35 heures, soit ${eur(SMIC.net)} net (${S.smic}). La grille de la branche progresse avec la qualification.</p>
${table("Salaire minimum en salon en 2026, pour 35 heures", ["Ta qualification", "Brut par mois"], [
      ["Débutant, coiffeur, confirmé", auMoinsSmic(1845)],
      ["Qualifié", auMoinsSmic(1869)],
      ["Hautement qualifié", eur(1944)],
      ["Très hautement qualifié, ou assistant manager", eur(2055)],
      ["Manager", eur(2183)],
      ["Manager confirmé", eur(2623)],
    ])}
<p>Source : ${S.grille}, avenant du 3 décembre 2025, au 1er mars 2026.</p>
<h3>Ce qui s'ajoute</h3>
<ul>
<li><b>Les pourboires</b>, très variables d'un salon à l'autre.</li>
<li><b>Une part sur les produits vendus</b> : demande le pourcentage avant de signer.</li>
<li><b>La prime d'ancienneté</b> : 36 € par mois après cinq ans dans le même salon (${S.ccn}).</li>
</ul>
<h3>En apprentissage</h3>
${tableApprenti(table)}
<p>À lire aussi : <a href="/guides/stage-ou-alternance">Stage ou alternance</a>.</p>`,
    debouches: `
<p>Les salons cherchent du monde : ${B.pct} % des embauches prévues en 2026 dans la coiffure et l'esthétique sont jugées difficiles (${S.bmo}). Dans le même temps, l'Onisep note que les jeunes diplômés, nombreux, peinent parfois à s'insérer. Les deux sont vrais : les salons veulent des gens déjà autonomes. Le BP et une bonne expérience d'apprentissage font la différence.</p>
<h3>Comment évoluer</h3>
<ol>
<li><b>Coiffeur</b> : tu te fais une clientèle.</li>
<li><b>Coiffeur très qualifié</b>, coloriste ou styliste.</li>
<li><b>Manager</b> : tu gères l'équipe et les chiffres d'un salon.</li>
<li><b>À ton compte</b> : salon ou domicile.</li>
<li><b>Autres voies</b> : formateur pour une marque, perruquier, coiffeur de plateau, coiffeur-esthéticien.</li>
</ol>
<h3>S'installer : les conditions</h3>
<p>Le métier est réglementé. La fiche officielle demande un diplôme de coiffure, CAP, BP ou niveau supérieur, ou bien 3 ans d'expérience reconnus par la chambre de métiers (${S.sp}, vérifiée le 21 février 2026). Beaucoup de sites professionnels disent que le BP est nécessaire pour diriger un salon, et l'Onisep parle d'un CAP avec 3 ans d'expérience. Les sources ne sont donc pas d'accord : avant de signer un bail, fais confirmer ton cas par la chambre de métiers de ton département. Avec un BP ou un bac pro, la question ne se pose pas.</p>`,
    tester: `
<p>Passe un samedi dans un salon, pas un mardi matin. Tu verras le métier quand il est plein.</p>
<h3>Ton stage de 3e ou de 2de dans un salon</h3>
<p>Tu peux accueillir, observer, balayer, préparer des serviettes. Avant 16 ans, tu ne touches ni aux machines ni aux produits comme les colorations (${S.eleve}). Demande en début de semaine, le matin, quand le salon est calme. Une tenue soignée compte : ici, c'est déjà une partie du métier.</p>
${guidesEleves}`,
    ou: ["Salon de ton quartier", "Barbier", "Coiffeur à domicile", "Salon d'un centre commercial", "Institut de beauté ou spa"],
    questions: ["Comment réagissez-vous quand un client n'est pas content ?", "Quand avez-vous coupé des cheveux seul pour la première fois ?", "Que faites-vous pour protéger vos mains et votre dos ?", "Qu'est-ce que les clients vous racontent que vous n'imaginiez pas ?", "Si c'était à refaire, passeriez-vous le même diplôme ?"],
    testerApres: "",
    proches: [
      ["estheticien", "Esthéticien", "Soins du visage et du corps. Le même contact, dans le calme d'une cabine."],
      ["barbier", "Barbier", "Barbe et coupes courtes, avec des rendez-vous rapides."],
      ["maquilleur", "Maquilleur", "Beauté, mode, cinéma : très créatif, avec peu de postes fixes."],
      ["conseiller-vente-cosmetiques", "Conseiller en parfumerie", "Le conseil et la vente, sans le geste technique."],
      ["perruquier", "Perruquier", "Un artisanat rare, pour le spectacle ou les personnes malades."],
    ],
    faq: [
      ["Quel diplôme faut-il pour être coiffeur ?", "Le CAP métiers de la coiffure, en 2 ans après la 3e, suffit pour travailler en salon. Beaucoup continuent avec un brevet professionnel en 2 ans, qui donne une qualification plus élevée. Le bac pro métiers de la coiffure dure 3 ans et ajoute des cours de gestion."],
      ["Combien gagne un coiffeur en 2026 ?", `Un débutant gagne ${eur(SMIC.mois)} brut par mois, soit le Smic. Un coiffeur hautement qualifié a un minimum de 1 944 € brut, un manager de 2 183 €. Les pourboires et une part sur les produits vendus peuvent s'ajouter, selon le salon.`],
      ["Quels sont les horaires d'un coiffeur ?", "Ils dépendent du salon, mais les journées finissent rarement avant 19 h, et le samedi est le jour le plus chargé. La convention prévoit deux jours de repos par semaine, dont le dimanche. Beaucoup de salons ferment aussi le lundi."],
      ["Peut-on ouvrir un salon avec un CAP ?", "La fiche de Service-Public accepte le CAP, mais l'Onisep y ajoute 3 ans d'expérience et beaucoup de professionnels exigent le BP. Fais confirmer ta situation par la chambre de métiers avant tout engagement. Le BP ou le bac pro restent la voie la plus sûre, car ils préparent aussi à la gestion."],
      ["Peut-on être coiffeur quand on est allergique ?", "C'est risqué. Les colorations, les décolorations et les shampooings répétés peuvent provoquer de l'eczéma ou de l'asthme. Si tu as déjà la peau ou les bronches fragiles, parles-en à un médecin avant de t'inscrire. Il existe des gants et des produits moins agressifs."],
      ["Le métier de coiffeur recrute-t-il ?", `Oui : ${B.n} embauches sont prévues en 2026 pour les coiffeurs et les esthéticiens, et ${B.pct} % sont jugées difficiles par les employeurs. Les salons cherchent surtout des personnes autonomes, d'où l'intérêt d'un bon apprentissage.`],
      ["Que fait-on en stage de 3e chez un coiffeur ?", "On observe les coupes et les couleurs, on aide à l'accueil, on balaie et on prépare le matériel. Les produits chimiques et les machines sont interdits avant 16 ans. C'est un bon stage pour voir le contact avec les clients."],
    ],
  };
};
