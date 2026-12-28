// Guides : texte éditorial + chiffres calculés à partir des témoignages publiés.
import { SMIC } from "../data/salaires.mjs";
import { esc, PAY, isPaid, abroad, plural, slug } from "../../public/assets/js/shared.mjs";
import { norm } from "../../public/assets/js/shared.mjs";
import { REPORTS } from "../data/context.mjs";
import { pupilGuides } from "./guides-eleves.mjs";

const cta = `<div class="wrap"><div class="card card--signal invite"><div><h2 class="h3">Tu es déjà passé par là ?</h2><p>Ton témoignage rendra ce guide plus juste pour la promo suivante.</p></div><a class="btn btn--ink" href="/partager">Partager mon stage</a></div></div>`;

export function guides(D, { bars, inCountry, photo = () => "", tickets = () => "" }) {
  const { X, stats } = D;
  const A = X.filter(abroad);
  const nA = A.length;
  const spA = A.filter((x) => x.channel === "Candidature spontanée").length;
  const paidA = A.filter(isPaid).length;
  const spont = X.filter((x) => x.channel === "Candidature spontanée");
  const pct = stats.pct;
  const byType = (t) => X.filter((x) => x.type === t);
  const payBars = (arr) => bars(PAY.map((p) => [p, arr.filter((x) => x.pay === p).length]), arr.length);
  // Conseil publié d'un étudiant, avec un lien vers la fiche de l'entreprise.
  const quote = (x) => `<figure class="gquote"><blockquote><p>${esc(x.advice)}</p></blockquote><figcaption>${x.author_display ? esc(x.author_display) : "Un étudiant"}, ${x.type === "Alternance" ? "en alternance" : x.type === "Job étudiant" ? "en job étudiant" : "en stage"} chez <a href="/entreprises/${slug(x.company)}">${esc(x.company)}</a>${x.city ? ` (${esc(x.city)})` : ""}</figcaption></figure>`;
  // Encadré « notre expérience » : photo ronde du fondateur et son récit à la première personne.
  const story = (id, first, html) => `<aside class="gstory"><img src="/assets/img/team/${id}-192.webp" alt="${first}, cofondateur de Stagavis" width="56" height="56" loading="lazy" decoding="async"><div><p class="gstory__k">Notre expérience · ${first}</p>${html}</div></aside>`;
  // Photo dans le corps d'un guide, avec sa légende.
  const fig = (key, caption) => `<figure class="gfig">${photo(key, { sizes: "(min-width: 1000px) 720px, 100vw" })}<figcaption>${caption}</figcaption></figure>`;

  // Stage à l'étranger : chiffres calculés à partir des témoignages publiés.
  const stA1 = A.filter((x) => x.type === "Stage");
  const abCountries = (D.countries || []).filter((c) => c.slug !== "france" && c.items.length).sort((p, q) => q.items.length - p.items.length || p.name.localeCompare(q.name, "fr"));
  const destLinks = abCountries.map((c) => `<a href="/destinations/${c.slug}">${esc(inCountry(c.name))}</a> (${c.items.length})`);
  const chanA = Object.entries(A.reduce((m, x) => (x.channel ? ((m[x.channel] = (m[x.channel] || 0) + 1), m) : m), {})).sort((p, q) => q[1] - p[1]);
  const lst1 = (arr) => (arr.length <= 1 ? arr.join("") : arr.slice(0, -1).join(", ") + " et " + arr[arr.length - 1]);
  const ext = (href, label) => `<a href="${href}" target="_blank" rel="noopener">${label}</a>`;
  const srcStage = ext("https://www.service-public.gouv.fr/particuliers/vosdroits/F16734", "Service-Public, stage d'un étudiant en milieu professionnel (fiche vérifiée le 1er janvier 2026)");
  const srcUE = ext("https://europa.eu/youreurope/citizens/residence/residence-rights/index_fr.htm", "Your Europe, le portail de l'Union européenne sur les droits de séjour");
  const srcCeam = ext("https://www.ameli.fr/assure/adresses-et-contacts/votre-carte-vitale-appli-carte-vitale-carte-europeenne-d-assurance-maladie-ceam/commander-une-carte-europeenne-d-assurance-maladie-ceam", "Ameli, commander une CEAM");
  const srcCleiss = ext("https://www.cleiss.fr/particuliers/ceam.html", "Cleiss, la carte européenne d'assurance maladie");
  const srcConseils = ext("https://www.diplomatie.gouv.fr/fr/conseils-aux-voyageurs/", "les Conseils aux voyageurs de France Diplomatie");
  const srcAriane = ext("https://fildariane.diplomatie.gouv.fr/", "Fil d'Ariane");


  const srcStageRules = ext("https://www.enseignementsup-recherche.gouv.fr/fr/guide-des-stages-etudiants-en-france-et-l-etranger-87533", "Ministère de l’Enseignement supérieur, guide des stages 2026 et règles applicables à l’étranger");
  const srcPSS2027 = ext("https://www.legifrance.gouv.fr/jorf/id/JORFARTI000055159299", "arrêté du 18 novembre 2026 sur le plafond de la Sécurité sociale 2027");
  const srcHousingScam = ext("https://info.monlogementetudiant.beta.gouv.fr/comment-eviter-les-arnaques-au-logement-etudiant/", "Mon Logement Étudiant, repérer les arnaques au logement");
  const srcAMI = ext("https://www.service-public.gouv.fr/particuliers/vosdroits/F380?lang=fr", "Service-Public, aide à la mobilité internationale (2026-2027)");
  const srcErasmusMobility = ext("https://agence.erasmusplus.fr/profils/vous-souhaitez-partir-a-letranger/", "Agence Erasmus+ France, mobilités d’études et de stage");
  const srcErasmusGrant = ext("https://agence.erasmusplus.fr/aide-a-la-mobilite-erasmus/bourse-erasmus-enseignement-superieur/", "Agence Erasmus+ France, règles et estimation de la bourse");
  const srcFranceTravail = ext("https://www.francetravail.fr/candidat/vos-recherches/preparer-votre-candidature/accompagne-dans-sa-recherche/reussir-sa-candidature-spontanee.html", "France Travail, réussir sa candidature spontanée");
  const srcCV = ext("https://www.francetravail.fr/candidat/vos-recherches/preparer-votre-candidature/cv-lettre-de-motivation-e-mail/comment-rediger-un-cv-efficace-e.html", "France Travail, rédiger un CV efficace");
  const srcCVTraining = ext("https://www.francetravail.fr/candidat/vos-recherches/preparer-votre-candidature/cv-lettre-de-motivation-e-mail/cv--des-exemples-pour-present-2.html", "France Travail, présenter sa formation quand on débute");
  const srcInterview = ext("https://www.francetravail.fr/candidat/vos-recherches/preparer-votre-candidature/entretien/entretien-embauche-pose-question.html", "France Travail, préparer les questions à poser en entretien");
  const srcStageGuide = ext("https://www.enseignementsup-recherche.gouv.fr/fr/guide-du-stage-etudiant-100419", "Ministère de l’Enseignement supérieur, guide du stage étudiant");
  const srcConventionLaw = ext("https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000029814152/2026-05-12", "Code de l’éducation, article D. 124-4");
  const g1 = {
    slug: "stage-a-l-etranger",
    cat: "partir-a-l-etranger",
    short: "Stage à l'étranger",
    photo: "sac-a-dos",
    author: { name: "Iban Saint Pierre", role: "cofondateur de Stagavis" },
    title: "Stage à l'étranger : trouver, financer, partir | Stagavis",
    h1: "Stage à l'étranger : la méthode de ceux qui l'ont fait, de la recherche au départ",
    description: `Trouver un stage à l'étranger : destinations, candidature, convention, visa, Erasmus+, budget et santé, avec ${nA} témoignages d'étudiants partis.`,
    lead: `On a cherché nos six mois de stage à l'étranger, et c'était dur. Voici ce qui a marché pour nous et pour les ${nA} étudiants qui racontent leur expérience hors de France sur Stagavis.`,
    brief: `Prépare d’abord les dates et les règles de ton école, puis lance en parallèle la recherche, la convention, le logement et les démarches de séjour. Sur Stagavis, ${nA} témoignages décrivent des stages à l’étranger ; ${spA} mentionnent une candidature spontanée et ${paidA} une gratification ou un salaire. Ces récits sont publiés volontairement et ne forment pas un sondage représentatif. Le minimum français ne s’applique pas automatiquement à tout stage hors de France : vérifie aussi le pays d’accueil et le statut juridique de la structure.`,
    sections: [
      ["Où partent les étudiants en stage à l'étranger ?", `<p>Les étudiants de Stagavis sont partis ${abCountries.length ? `dans ${plural(abCountries.length, "pays", "pays")} : ${lst1(destLinks)}` : "dans plusieurs pays"}. Chaque page destination rassemble des repères de préparation, de budget et de démarches.</p>
<p>La bonne destination n'est pas forcément celle dont tu rêves : c'est celle qui tient dans ton calendrier. Trois questions pour trancher :</p>
<ol>
<li><b>Union européenne ou non ?</b> En Europe, les démarches sont légères. Ailleurs, le visa ajoute des semaines, parfois des frais.</li>
<li><b>Quelle langue ?</b> Tu travailleras dans la langue de l'entreprise : vise un pays dont tu parles la langue, ou une entreprise qui travaille en anglais.</li>
<li><b>Quel budget ?</b> Le loyer d'une grande capitale peut dépasser ta gratification, si tu en as une.</li>
</ol>
<p>Toutes les destinations sont sur <a href="/destinations">la page stage à l'étranger, pays par pays</a>.</p>`],
      ["Quand commencer ta recherche de stage à l'étranger", `<p>Plus tôt que pour un stage en France : il faut ajouter au recrutement le temps de la convention, du logement et, hors Europe, du visa.</p>
<ul>
<li><b>Recherche</b> : commence dès que ton école fixe les dates de stage.</li>
<li><b>Convention</b> : ton école doit la valider, et pour l'étranger elle comporte une annexe sur les règles du pays d'accueil. Prévois du temps pour sa validation.</li>
<li><b>Visa</b> : renseigne-toi sur les délais auprès de l'ambassade du pays avant même de signer.</li>
<li><b>Erasmus+</b> : la demande de bourse passe par le service des relations internationales de ton école, avec son propre calendrier.</li>
</ul>`],
      ["Où trouver un stage à l'étranger", `<p>Les offres publiées ne sont qu'une partie du marché : écrire directement aux entreprises et activer ton réseau comptent autant.</p>
${chanA.length ? `<p>Voies d’accès mentionnées dans ces récits volontaires (échantillon non représentatif) :</p>${bars(chanA, nA)}` : ""}
<ul>
<li><b>Candidature spontanée</b> : une liste de 30 à 50 structures dans la ville visée, et un mail à une personne précise. ${spA ? `Parmi les ${nA} récits publiés, ${spA} mentionnent cette voie ; ces témoignages volontaires ne représentent pas tous les étudiants.` : ""}</li>
<li><b>Ton école</b> : les offres de stage du service des relations entreprises, les anciens partis dans le pays, les partenaires Erasmus+.</li>
<li><b>Ton réseau</b> : famille, anciens de ton école, contacts LinkedIn sur place.</li>
<li><b>Ton réseau d'école</b> : service des stages, coordinateur mobilité, anciens étudiants et associations alumni qui connaissent le pays.</li>
<li><b>Les plateformes</b> : LinkedIn, JobTeaser et les sites d'offres du pays.</li>
</ul>`],
      ["Candidater dans la langue du pays, et relancer", `<p>Écris dans la langue de l'entreprise, court et précis : ta formation, tes dates et la durée, ce que tu peux apporter, ton CV en pièce jointe.</p>
<ul>
<li><b>CV</b> : adapte-le aux habitudes du pays (photo ou non, longueur, rubriques). Indique ton niveau de langue précis.</li>
<li><b>Mail</b> : cinq lignes maximum, à une personne précise.</li>
<li><b>Entretien</b> : il peut se faire en visio, dans la langue de l'entreprise. Prépare ta présentation et tes questions à l'avance.</li>
<li><b>Relance</b> : une semaine après, par mail puis par téléphone.</li>
</ul>
<p>Le modèle de mail, le modèle de relance et le suivi des envois sont dans le guide <a href="/guides/candidature-spontanee">candidature spontanée</a>.</p>`],
      ["La convention de stage à l'étranger", `<p>La convention de stage est obligatoire, même hors de France : elle est signée par toi, l'entreprise d'accueil et ton école, avec ton enseignant référent et ton tuteur.</p>
<ul>
<li><b>Ce qu'elle fixe</b> : missions, dates, horaires, gratification, avantages éventuels (logement, repas), protection sociale et assurance.</li>
<li><b>La particularité de l'étranger</b> : une fiche sur les droits et devoirs du stagiaire dans le pays d'accueil doit être annexée à la convention.</li>
<li><b>Le bon réflexe</b> : envoie à ton école les informations de l'entreprise dès l'accord oral, sans attendre.</li>
</ul>
<p>Source : ${srcStage}.</p>`],
      ["Visa : stage en Europe ou hors Europe", `<p>Dans l'Union européenne, en tant que citoyen européen, tu as le droit de t'installer dans un autre pays pour y travailler ou y étudier, sans visa.</p>
<ul>
<li><b>En Europe</b> : tu peux rester jusqu'à 3 mois sans t'enregistrer comme résident ; au-delà, ou selon le pays, une déclaration peut être demandée. Garde toujours ta pièce d'identité sur toi (${srcUE}).</li>
<li><b>Hors Europe</b> : un visa ou un permis est presque toujours nécessaire pour un stage, et un visa touriste ne permet en général pas de travailler. Les règles changent d'un pays à l'autre : vérifie-les auprès de l'ambassade du pays et sur ${srcConseils}, avant de signer ta convention.</li>
</ul>
<p>Les pages destination de Stagavis résument l'essentiel pays par pays, avec les liens officiels.</p>`],
      ["Financer ton stage à l'étranger", `<p>Pour un organisme dont le siège est à l'étranger, les règles locales s'appliquent en principe à la gratification. Des cas particuliers existent lorsque l'organisme ou la convention relève du droit français : vérifie la situation avec ton école avant de budgéter ton départ (${srcStageRules}).</p>
${stA1.length ? `<p>Sur les ${stA1.length} stages à l'étranger racontés ici, ${stA1.filter(isPaid).length} étaient payés :</p>${payBars(stA1)}` : ""}
<ul>
<li><b>Bourse Erasmus+</b> : si ton établissement participe au programme, il peut financer une mobilité de stage en Europe, généralement de 2 à 12 mois, intégrée à ton cursus. Le montant et les critères dépendent de ton établissement ; demande-lui aussi comment sont calculées les limites de durée par cycle (${srcErasmusMobility}).</li>
<li><b>Ton école et ta région</b> : renseigne-toi auprès du service des relations internationales sur les aides à la mobilité qu'ils proposent.</li>
<li><b>Ton budget</b> : loyer, transport, assurance, vie courante. Calcule-le avant de dire oui.</li>
</ul>
<p>Les règles en France sont dans le guide <a href="/guides/gratification-de-stage">gratification de stage</a>.</p>`],
      ["Santé, assurance et sécurité", `<p>Prépare ta couverture santé avant le départ : elle n'est pas la même en Europe et ailleurs.</p>
<ul>
<li><b>En Europe</b> : demande ta carte européenne d'assurance maladie (CEAM). Elle est valable dans l'Union européenne, l'Espace économique européen, en Suisse et au Royaume-Uni, et peut s'utiliser depuis l'application Compte ameli (${srcCeam}). Si tu la demandes trop tard, un certificat provisoire valable 3 mois te sera remis.</li>
<li><b>Une assurance en plus</b> : la CEAM ne remplace pas une assurance voyage pour le rapatriement ou le sauvetage (${srcCleiss}).</li>
<li><b>Hors Europe</b> : la CEAM ne s'applique pas. Renseigne-toi auprès de ta caisse d'assurance maladie et prends une assurance santé et rapatriement pour toute la durée du stage.</li>
<li><b>Responsabilité civile</b> : la convention peut te demander d'en justifier.</li>
<li><b>Sécurité</b> : inscris-toi sur ${srcAriane}, le service gratuit du ministère des Affaires étrangères, et lis la fiche du pays dans ${srcConseils}.</li>
</ul>`],
      ["Logement et vie sur place", `<p>Cherche ton logement dès que le stage est confirmé, et méfie-toi des annonces qui demandent de payer avant toute visite.</p>
<ul>
<li><b>Demande à l'entreprise</b> : elle peut aider ses stagiaires à trouver un logement, ou connaissent d'anciens stagiaires.</li>
<li><b>Commence par du temporaire</b> : une ou deux semaines en auberge ou en location courte, le temps de visiter sur place.</li>
<li><b>Colocation</b> : c'est souvent le moyen le plus simple de se loger et de rencontrer du monde.</li>
</ul>
<p>Les pages destination donnent les repères de chaque ville : quartier, transports, logement.</p>`],
      ["Ce que montrent ces retours", "<p>Les témoignages publiés décrivent des parcours individuels. Ils varient selon le pays, la ville, le cursus et le type de stage ; ils ne représentent pas l'ensemble des stages à l'étranger.</p><p>Si tu es parti, <a href='/partager'>partage un conseil de préparation</a> qui pourra servir au prochain étudiant.</p>"],
    ],
    after: cta,
    faq: [
      ["Comment trouver un stage à l'étranger sans réseau ?", `La candidature spontanée est une piste : parmi les ${nA} récits publiés sur Stagavis, ${spA} mentionnent cette voie. Ces témoignages sont volontaires et ne représentent pas tous les étudiants. Fais une liste de 30 à 50 structures dans la ville visée, écris un mail court dans la langue du pays à une personne précise, puis relance au bout d'une semaine par mail et par téléphone.`],
      ["Faut-il un visa pour un stage à l'étranger ?", "Pas dans l'Union européenne pour un citoyen européen : tu peux y séjourner librement, avec seulement une déclaration possible au-delà de 3 mois selon le pays. Hors Europe, un visa ou un permis est presque toujours nécessaire pour un stage. Vérifie les règles auprès de l'ambassade du pays et sur France Diplomatie avant de signer ta convention."],
      ["Un stage à l'étranger est-il payé ?", `Cela dépend du pays et du statut de l'organisme. Si son siège est à l'étranger, les règles locales s'appliquent en principe ; certains cas peuvent relever du droit français. Parmi les ${stA1.length} récits de stage à l'étranger publiés sur Stagavis, ${stA1.filter(isPaid).length} indiquent une gratification ou un salaire. Ces récits volontaires ne représentent pas tous les stages. Une bourse Erasmus+ peut aider à financer le séjour.`],
      ["La convention de stage est-elle obligatoire à l'étranger ?", "Oui. Elle est signée par toi, l'entreprise d'accueil et ton école, et fixe les missions, les dates, la gratification et la protection sociale. Pour un stage à l'étranger, une fiche sur les droits et devoirs du stagiaire dans le pays d'accueil doit y être annexée. Lance-la dès l'accord de l'entreprise : sa validation prend du temps."],
      ["Qui peut obtenir une bourse Erasmus+ pour un stage ?", "Un étudiant inscrit dans un établissement qui participe au programme peut demander une mobilité de stage intégrée à son cursus. La durée est généralement de 2 à 12 mois, mais les critères, la sélection, le montant et les règles de cumul dépendent de l’établissement. Contacte son service des relations internationales avant de t’engager (" + srcErasmusMobility + ")."],
      ["Quelle assurance santé pour un stage à l'étranger ?", "En Europe, la carte européenne d'assurance maladie (CEAM) couvre les soins dans l'Union européenne, l'Espace économique européen, en Suisse et au Royaume-Uni, mais pas le rapatriement : ajoute une assurance voyage. Hors Europe, la CEAM ne s'applique pas : renseigne-toi auprès de ta caisse et prends une assurance santé et rapatriement."],
      ["Quand commencer à chercher un stage à l'étranger ?", "Le plus tôt possible, dès que ton école fixe les dates : en plus du recrutement, il faut compter la validation de la convention, la recherche de logement et, hors Europe, le visa, qui peut prendre plusieurs semaines. Une demande de bourse Erasmus+ suit aussi le calendrier de ton école."],
    ],
  };

  // Gratification : chiffres calculés à partir des témoignages publiés.
  const H = 4.5; // € par heure, 15 % du plafond horaire de la Sécurité sociale (30 € en 2026 et en 2027)
  const eur = (v) => `${v.toLocaleString("fr-FR", { minimumFractionDigits: Number.isInteger(v) ? 0 : 2, maximumFractionDigits: 2 })} €`;
  const stAll = byType("Stage");
  const stFr = stAll.filter((x) => !abroad(x));
  const stAb = stAll.filter(abroad);
  const isShort = (x) => x.duration === "Moins d'un mois" || x.duration === "1 à 2 mois";
  const stFrShort = stFr.filter(isShort);
  const stFrShortUnpaid = stFrShort.filter((x) => x.pay === "Non rémunéré").length;
  const stFrLong = stFr.filter((x) => x.duration && !isShort(x));
  const stLong = stAll.filter((x) => x.duration && !isShort(x));
  const alt = byType("Alternance");
  const highPay = ["1 000 à 1 500 €", "Plus de 1 500 €"];
  const topStages = stAll.filter((x) => highPay.includes(x.pay));
  const SP = (href, label) => `<a href="${href}" target="_blank" rel="noopener">${label}</a>`;
  const spGrat = SP("https://code.travail.gouv.fr/fiche-ministere-travail/les-stages-etudiants-en-milieu-professionnel", "Code du travail numérique, gratification minimale des stages étudiants");
  const spStage = SP("https://www.service-public.gouv.fr/particuliers/vosdroits/F16734", "Service-Public, stage d'un étudiant en milieu professionnel (fiche vérifiée le 1er janvier 2026)");
  const spPlafond = SP("https://www.service-public.gouv.fr/particuliers/actualites/A15386", "Service-Public, plafond de la Sécurité sociale 2027 (mis à jour le 2 décembre 2026)");
  const spSimu = SP("https://entreprendre.service-public.gouv.fr/simulateur/calcul/gratification-stagiaire", "le simulateur officiel de Service-Public");

  const g2 = {
    slug: "gratification-de-stage",
    cat: "gratification-et-budget",
    short: "Gratification de stage",
    photo: "equipe-table",
    author: { name: "Iban Saint Pierre", role: "cofondateur de Stagavis" },
    published: "2026-12-06",
    modified: "2026-12-26",
    title: "Gratification de stage 2027 : minimum légal et règles | Stagavis",
    h1: "Gratification de stage 2027 : le minimum légal et ce que touchent vraiment les étudiants",
    description: `Gratification de stage 2027 : 4,50 € de l'heure, obligatoire après 2 mois. Règles, impôts, stage à l'étranger, et ce que déclarent ${stats.n} étudiants.`,
    lead: "Le droit fixe un minimum. Les témoignages montrent ce que les étudiants touchent vraiment. Voici les deux, avec les calculs.",
    brief: `En France, un stage étudiant de plus de deux mois dans le même organisme doit être gratifié à partir de la 309e heure. En 2027, le minimum est de 4,50 € par heure de présence : ${eur(H * 140)} pour 20 jours à 7 heures et ${eur(H * 154)} pour 22 jours. Sur Stagavis, ${stats.paid} des ${stats.n} témoignages indiquent une gratification ou un salaire ; la base mélange stages, alternances et jobs, et n'est pas représentative de tous les étudiants.`,
    sections: [
      ["La gratification de stage, c'est quoi ?", `<p>La gratification est la somme que l'entreprise verse à un stagiaire. Ce n'est pas un salaire : un stagiaire n'est pas un salarié, il est en formation, sous convention de stage signée avec son école.</p>
<ul>
<li><b>Gratification</b> : la somme due au stagiaire, fixée dans la convention de stage.</li>
<li><b>Convention de stage</b> : le contrat entre toi, ton école et l'entreprise. Elle doit indiquer le taux horaire de la gratification et la façon dont elle est versée.</li>
<li><b>Plafond horaire de la Sécurité sociale</b> : la valeur officielle qui sert de base au calcul. Elle est fixée chaque année au 1er janvier.</li>
</ul>
<p>Source : ${spStage}.</p>`],
      ["Quand la gratification de stage est-elle obligatoire ?", `<p>Elle est obligatoire dès que ton stage dure plus de deux mois dans la même entreprise, au cours de la même année scolaire ou universitaire.</p>
<ul>
<li><b>Stage continu</b> : plus de 2 mois consécutifs, soit l'équivalent de 44 jours à 7 heures par jour.</li>
<li><b>Stage en plusieurs fois</b> : à partir de la 309e heure de présence, même si les périodes ne se suivent pas.</li>
<li><b>Stage de deux mois ou moins</b> : l'entreprise peut te verser une gratification, mais elle n'y est pas obligée.</li>
</ul>
<p>Une fois le seuil dépassé, la gratification est due <b>dès le premier jour</b> de stage, pas seulement pour les jours au-delà de deux mois. Un stage dure au plus <b>6 mois</b> par entreprise et par année d'enseignement, soit 924 heures de présence. Ces règles valent aussi pour les étudiants de l'Union européenne qui font leur stage en France.</p>
<p>Source : ${spGrat}.</p>`],
      ["Montant de la gratification de stage en 2027", `<p>Le minimum légal est de <b>4,50 € par heure de présence</b> en 2027, exactement comme en 2026. Il correspond à 15 % du plafond horaire de la Sécurité sociale, qui reste à 30 € en 2027 (arrêté du 18 novembre 2026, publié au Journal officiel du 28 novembre 2026).</p>
<ul>
<li><b>Plus que le minimum</b> : l'entreprise peut toujours payer davantage. Dans certains secteurs, une convention de branche fixe un montant plus élevé.</li>
<li><b>Administrations et organismes publics</b> : ils ne peuvent pas verser plus que le minimum légal.</li>
<li><b>Changement au 1er janvier</b> : si ton stage chevauche deux années, la convention doit prévoir l'ajustement du montant au 1er janvier.</li>
</ul>
<p>Sources : ${spPlafond} ; ${spGrat} ; ${srcPSS2027}.</p>`],
      ["Comment calculer ta gratification mois par mois", `<p>La formule est simple : <b>nombre d'heures de présence dans le mois × 4,50 €</b>. Le montant change donc d'un mois à l'autre selon le nombre de jours travaillés.</p>
<p>Pour un stage à temps plein, à 7 heures par jour :</p>
<ul>
<li><b>20 jours</b> de présence, soit 140 heures : ${eur(H * 140)}</li>
<li><b>21 jours</b> de présence, soit 147 heures : ${eur(H * 147)}</li>
<li><b>22 jours</b> de présence, soit 154 heures : ${eur(H * 154)}</li>
<li><b>Stage de 6 mois</b> au maximum de 924 heures : ${eur(H * 924)} au total</li>
</ul>
<p>L'entreprise peut te payer le nombre réel d'heures de chaque mois, ou lisser le total pour te verser la même somme tous les mois. Elle paie à la fin de chaque mois, pas à la fin du stage. Pendant un congé maternité, paternité ou une autre absence autorisée, elle n'est pas obligée de maintenir la gratification. Si le stage s'arrête plus tôt, le montant est recalculé sur les heures réellement faites.</p>
<p>Pour un calcul avec tes dates, utilise <a href="/simulateur-gratification-stage">le simulateur de gratification de stage 2027</a> : la page donne aussi le minimum de chaque mois, jours fériés retirés. Pour un cas particulier, vérifie avec ${spSimu}.</p>`],
      ["Brut, net, impôts : ce que tu touches vraiment", `<p>Au minimum légal, tu touches exactement le montant calculé : <b>pas de cotisations, pas de CSG ni de CRDS</b>, donc pas de différence entre brut et net.</p>
<ul>
<li><b>Au-delà de 4,50 € de l'heure</b> : la gratification est soumise à cotisations et contributions sociales. Ton net sera un peu plus bas que le brut.</li>
<li><b>Impôt sur le revenu</b> : la gratification est exonérée dans la limite du montant annuel du Smic. Pour un stage payé au minimum, même de 6 mois, tu restes en dessous.</li>
<li><b>Assurance chômage</b> : tu ne cotises pas, puisque tu n'es pas salarié.</li>
<li><b>Santé</b> : tu restes affilié à ton régime d'assurance maladie habituel. Pour les accidents du travail, c'est l'entreprise qui déclare et paie la cotisation.</li>
</ul>
<p>Source : ${spGrat}.</p>`],
      ["Les autres avantages du stagiaire", `<p>En plus de la gratification, tu as plusieurs droits, à vérifier dans ta convention.</p>
<ol>
<li><b>Transport</b> : l'entreprise rembourse une partie de ton abonnement de transport public, comme pour ses salariés.</li>
<li><b>Repas</b> : tu as accès au restaurant d'entreprise ou aux titres-restaurant, dans les mêmes conditions que les salariés.</li>
<li><b>Congés</b> : pour un stage de plus de deux mois, la convention doit prévoir des congés et des autorisations d'absence. Leur paiement n'est pas obligatoire.</li>
<li><b>Horaires</b> : les durées maximales de travail, le repos et les jours fériés des salariés s'appliquent aussi à toi.</li>
<li><b>Attestation de stage</b> : à la fin, l'entreprise te remet une attestation avec la durée du stage et, s'il y en a une, le montant total de la gratification.</li>
</ol>
<p>Source : ${spStage}.</p>`],
      ["Ce que touchent vraiment les étudiants", `<p>Sur Stagavis, ${stats.paid} étudiants sur ${stats.n} déclarent avoir été payés, tous types confondus : stages, alternances et jobs. Voici la gratification ou le salaire mensuel déclaré :</p>${payBars(X)}
${stAll.length ? `<p>Pour les stages seulement, ${stAll.filter(isPaid).length} sur ${stAll.length} ont été payés :</p>${payBars(stAll)}` : ""}
${stFrShort.length >= 3 ? `<p>En France, ${plural(stFrShort.length, "stage de deux mois ou moins est raconté", "stages de deux mois ou moins sont racontés")} ici, dont ${stFrShortUnpaid} sans gratification. C'est cohérent avec la loi : en dessous de deux mois, l'entreprise n'est pas obligée de payer.</p>` : ""}
${stLong.length >= 3 ? `<p>Pour les stages de plus de deux mois, en France et à l'étranger, ${stLong.filter(isPaid).length} sur ${stLong.length} ont été payés :</p>${payBars(stLong)}` : ""}
${topStages.length ? "<p>Dans les témoignages publiés, " + topStages.length + " stage(s) apparaissent dans la tranche supérieure à 1 000 € par mois. Cette donnée décrit l’échantillon Stagavis et ne classe pas les entreprises.</p>" : ""}
<p>Ces montants sont déclarés par les étudiants, par tranche, et ne remplacent pas ta convention. Tous les avis sont dans <a href="/experiences">les témoignages de stage</a>.</p>`],
      ["Stage à l'étranger : la gratification n'est pas garantie", `<p>Si le siège de l'organisme d'accueil est à l'étranger, les règles locales s'appliquent en principe à la gratification. Le guide ministériel 2026 détaille les cas particuliers où le droit français peut s'appliquer selon l'organisme et la convention. Vérifie le siège juridique et les règles retenues avec ton école avant de budgéter ton départ (${srcStageRules}). Pour un stage à l'étranger, la convention doit aussi contenir une fiche sur les droits et devoirs du stagiaire dans le pays d'accueil (${spStage}).</p>
${stAb.length ? `<p>Sur les ${stAb.length} stages à l'étranger racontés ici, ${stAb.filter(isPaid).length} étaient payés :</p>${payBars(stAb)}` : ""}
<p>Budget, visa, logement : tout est dans le guide <a href="/guides/stage-a-l-etranger">stage à l'étranger</a>, et pays par pays dans <a href="/destinations">les destinations de stage à l'étranger</a>.</p>`],
      ["Alternance et job étudiant : un salaire, pas une gratification", `<p>L'alternance et le job étudiant sont des contrats de travail : tu touches un salaire, avec des cotisations, et non une gratification.</p>
<ul>
<li><b>Alternance (apprentissage)</b> : ton salaire minimum est un pourcentage du Smic qui dépend de ton âge et de ton année de contrat (${SP("https://www.service-public.gouv.fr/particuliers/vosdroits/F2918", "Service-Public, contrat d'apprentissage")}).${alt.length ? ` Les ${alt.length} alternants de Stagavis déclarent : ${[...new Set(alt.map((x) => x.pay).filter(Boolean))].map((p) => esc(p).toLowerCase()).join(", ")}.` : ""}</li>
<li><b>Job étudiant</b> : un contrat de travail classique, payé au moins au Smic horaire (${SP("https://www.service-public.gouv.fr/particuliers/vosdroits/F2300", "Service-Public, Smic")}).</li>
</ul>`],
      ["Ton entreprise ne paie pas ou paie en retard : que faire ?", `<p>Si ton stage dépasse deux mois, la gratification n'est pas un geste : c'est une obligation, payable chaque mois.</p>
<ol>
<li><b>Relis ta convention</b> : le taux horaire et les conditions de versement doivent y figurer.</li>
<li><b>Écris à ton tuteur ou au service RH</b>, avec les dates et le nombre d'heures faites. Un simple oubli se règle souvent là.</li>
<li><b>Préviens ton enseignant référent</b> : ton école a signé la convention et peut intervenir.</li>
<li><b>En dernier recours, l'inspection du travail</b> : elle peut demander la convention de stage. Le non-respect des règles des stages expose l'entreprise à une amende pouvant aller jusqu'à 2 000 € par stagiaire, et jusqu'à 4 000 € en cas de récidive dans l'année.</li>
</ol>
<p>Source : ${spStage}.</p>`],
      ["Négocier ta gratification", `<p>Le minimum légal est un plancher, pas un plafond : une entreprise privée peut payer plus, et tu peux en parler avant de signer la convention.</p>
<ul>
<li><b>Choisis le bon moment</b> : après la proposition de stage, avant la signature de la convention. Après, le montant est fixé.</li>
<li><b>Appuie-toi sur des faits</b> : ton niveau d'études, tes stages précédents, des missions plus proches d'un poste que d'une découverte.</li>
<li><b>Pense aux avantages</b> : titres-restaurant, transport, logement ou télétravail comptent aussi dans ton budget.</li>
<li><b>Exception</b> : dans une administration ou un organisme public, la gratification ne peut pas dépasser le minimum.</li>
</ul>
<p>Pour viser des stages payés, regarde <a href="/offres">les offres de stage du moment</a>, parfois avec la gratification indiquée, et les <a href="/france">témoignages de stage en France</a> par région et par ville. Pour décrocher un stage sans offre publiée, lis le guide <a href="/guides/candidature-spontanee">candidature spontanée</a>.</p>`],
    ],
    after: cta,
    faq: [
      ["Quel est le montant de la gratification de stage en 2027 ?", "En 2027, la gratification minimale est de 4,50 € par heure de présence, comme en 2026. Elle correspond à 15 % du plafond horaire de la Sécurité sociale, fixé à 30 € par l'arrêté du 18 novembre 2026. Pour un mois de 22 jours à 7 heures, cela fait 693 €. L'entreprise peut payer plus, sauf dans le secteur public."],
      ["La gratification est-elle obligatoire pour un stage de deux mois ?", "Non. Elle devient obligatoire quand le stage dure plus de deux mois, consécutifs ou non, au cours de la même année d'enseignement : plus de 44 jours à 7 heures, ou à partir de la 309e heure. Pour un stage de deux mois ou moins, l'entreprise peut verser une gratification, mais elle n'y est pas obligée."],
      ["Comment calculer sa gratification de stage ?", "Multiplie le nombre d'heures de présence du mois par 4,50 €. À 7 heures par jour, 20 jours donnent 140 heures, soit 630 € ; 21 jours donnent 661,50 € ; 22 jours, 693 €. L'entreprise peut aussi lisser le total du stage pour verser la même somme chaque mois. Le simulateur de Service-Public fait le calcul pour toi."],
      ["La gratification de stage est-elle imposable ?", "Non, dans la limite du montant annuel du Smic : au-delà, la part qui dépasse est imposable. Pour un stage payé au minimum légal, même de six mois, tu restes en dessous. Au minimum légal, il n'y a pas non plus de cotisations sociales, de CSG ni de CRDS : le montant brut et le montant net sont identiques."],
      ["La gratification est-elle versée dès le premier jour de stage ?", "Oui. Quand le stage dépasse deux mois, la gratification est due dès le premier jour, et pas seulement à partir du troisième mois. Elle est versée à la fin de chaque mois, pas en une fois à la fin du stage. En cas d'arrêt du stage, le montant est recalculé sur les heures réellement effectuées."],
      ["Un stage à l'étranger doit-il être payé ?", "Cela dépend du pays, du statut juridique de l'organisme et de la convention : les règles locales s'appliquent en principe lorsque son siège est à l'étranger, avec des cas particuliers relevant du droit français. Demande à ton école quelle règle s'applique à ta structure et quel montant figurera dans la convention. Celle-ci doit aussi inclure une fiche sur les droits du stagiaire dans le pays d'accueil. Prévois ton budget à partir des informations confirmées."],
      ["Peut-on négocier sa gratification de stage ?", "Oui, dans une entreprise privée : le minimum légal est un plancher. Le bon moment est entre la proposition de stage et la signature de la convention. Mets en avant ton niveau d'études, tes expériences et tes missions, et pense aux avantages comme les titres-restaurant ou le transport. Dans le secteur public, la gratification ne peut pas dépasser le minimum."],
    ],
  };

  // Candidature spontanée : chiffres calculés à partir des témoignages publiés.
  const nSp = spont.length;
  const spFr = spont.filter((x) => !abroad(x));
  const spAb = spont.filter(abroad);
  const spPaid = spont.filter(isPaid).length;
  const spStage3 = `<a href="https://www.service-public.gouv.fr/particuliers/vosdroits/F16734" target="_blank" rel="noopener">Service-Public, stage d'un étudiant en milieu professionnel (fiche vérifiée le 1er janvier 2026)</a>`;
  const spCandidate = `<a href="https://www.francetravail.fr/candidat/vos-recherches/preparer-votre-candidature/accompagne-dans-sa-recherche/reussir-sa-candidature-spontanee.html" target="_blank" rel="noopener">France Travail, réussir sa candidature spontanée</a>`;

  const g3 = {
    slug: "candidature-spontanee",
    cat: "candidater",
    short: "Candidature spontanée",
    photo: "etudiants-discussion",
    author: { name: "Iban Saint Pierre", role: "cofondateur de Stagavis" },
    published: "2026-12-06",
    modified: "2026-12-26",
    title: "Candidature spontanée stage : méthode et modèles | Stagavis",
    h1: "Candidature spontanée de stage : la méthode pour décrocher une place sans offre",
    description: `Candidature spontanée de stage : la méthode étape par étape, des modèles de mail, la relance, et ce que racontent ${stats.n} étudiants sur Stagavis.`,
    lead: "Pas besoin d'attendre une offre pour candidater. Voici une méthode étape par étape, nourrie par les récits publiés sur Stagavis et complétée par des conseils pratiques, avec des modèles à adapter.",
    brief: `Une candidature spontanée consiste à proposer ta candidature sans attendre une offre. Sur Stagavis, ${stats.spontaneous} récits sur ${stats.n} en mentionnent une comme moyen d'accès au stage, à l'alternance ou au job. Ce corpus est auto-déclaré et non représentatif ; il donne des pistes, pas une probabilité de réussite. La méthode : cibler des structures compatibles avec ton projet, écrire un mail précis et relancer sans arrêter les autres candidatures.`,
    sections: [
      ["Pourquoi la candidature spontanée marche pour un stage", "<p>La candidature spontanée figure parmi les voies d'accès mentionnées dans les témoignages publiés. Voici la répartition des moyens cités dans ce corpus ; elle ne représente pas l'ensemble des étudiants :</p>" + bars(stats.byChannel, stats.n) + (nSp ? "<p>" + nSp + " récits mentionnent cette voie. " + spFr.length + " sont en France, " + spAb.length + " à l'étranger et " + spPaid + " concernent un stage, une alternance ou un job payé.</p>" : "")],
      ["Quand envoyer ta candidature spontanée", `<p>Le plus tôt possible : une entreprise qui n'a pas prévu de stagiaire a besoin de temps pour trouver une mission, un tuteur et signer la convention.</p>
<ul>
<li><b>Commence plusieurs mois avant</b> la date de début demandée par ton école.</li>
<li><b>Envoie par vagues</b> : 10 à 15 candidatures par semaine, plutôt que 50 le même jour. Tu peux ainsi relancer chaque vague à temps.</li>
<li><b>Évite d'attendre une seule réponse</b> : continue à envoyer tant que tu n'as pas signé.</li>
</ul>`],
      ["Cibler les entreprises avant d'écrire", `<p>Une bonne candidature spontanée commence par une liste de 30 à 50 entreprises dans ton secteur et ta ville cible.</p>
<ol>
<li><b>Pars de ce que tu veux faire</b> : un domaine (marketing, achats, finance…), une ville, une durée.</li>
<li><b>Constitue une liste d'employeurs</b> : structures de ton secteur, organismes compatibles avec ton calendrier, offres publiées et événements de recrutement. Le réseau de ton école peut t'aider à trouver les bons interlocuteurs.</li>
<li><b>Repère celles qui recrutent déjà</b> : une entreprise qui publie des <a href="/offres">offres de stage</a> accueille des stagiaires, même si l'annonce ne te correspond pas.</li>
<li><b>Note une raison de leur écrire</b> : un produit, un projet, une ouverture de boutique, une actualité. C'est elle qui rendra ton mail personnel.</li>
</ol>`],
      ["Trouver la bonne personne à contacter", `<p>Écris à une personne, pas à une adresse générale : ta candidature a plus de chances d'être lue et transmise.</p>
<ul>
<li><b>Dans une PME</b> : le fondateur, le gérant ou le responsable du service qui t'intéresse.</li>
<li><b>Dans une grande entreprise</b> : le responsable du service, ou le chargé de recrutement des stages s'il existe.</li>
<li><b>Où chercher</b> : la page « équipe » du site, LinkedIn (recherche par entreprise et par poste), ou un appel au standard pour demander le bon nom.</li>
</ul>`],
      ["Le CV pour une candidature spontanée", `<p>Ton CV doit montrer en dix secondes ce que tu peux faire pour l'entreprise, puisqu'aucune offre ne le précise.</p>
<ul>
<li><b>En haut</b> : le stage recherché, la durée et les dates (« Stage marketing de 6 mois à partir de janvier »).</li>
<li><b>Tes expériences</b> avec un résultat concret : un chiffre, un projet mené, un job étudiant au contact des clients.</li>
<li><b>Tes langues et tes outils</b> : niveau précis, logiciels maîtrisés.</li>
<li><b>Une page</b>, en PDF, avec ton nom dans le nom du fichier.</li>
</ul>`],
      ["Mail court ou lettre de motivation ?", `<p>Un mail court suffit dans la plupart des cas : il est lu en trente secondes. Garde la lettre de motivation pour les entreprises qui la demandent ou pour les grands groupes.</p>
<p><b>L'objet</b> dit tout de suite ce que tu demandes : « Stage [domaine] de [durée] à partir de [mois] ».</p>
<div class="template"><p><b>Objet :</b> Stage [domaine] de [durée] à partir de [mois]</p>
<p>Bonjour [Prénom],</p>
<p>Je suis en [année] à [école] et je cherche un stage de [durée] en [domaine] à partir de [mois].</p>
<p>J'ai vu [projet, produit ou actualité de l'entreprise] et j'aimerais y contribuer, notamment sur [mission précise].</p>
<p>J'ai déjà [une réalisation concrète, avec un chiffre].</p>
<p>Mon CV est en pièce jointe. Seriez-vous disponible pour un court échange cette semaine ?</p>
<p>[Prénom Nom] · [téléphone] · [lien LinkedIn]</p></div>
<p>Le modèle est au vouvoiement parce qu'il s'adresse à l'entreprise. Adapte la troisième ligne à chaque entreprise : c'est elle qui fait la différence.</p><p>France Travail conseille également de cibler les structures et de personnaliser le message (${spCandidate}).</p>`],
      ["Proposer un stage qui tient la route", `<p>Ta proposition doit pouvoir devenir une convention de stage : une entreprise dira plus facilement oui si tout est clair et conforme.</p>
<ul>
<li><b>La convention est obligatoire</b> : elle est signée par toi, l'entreprise et ton école, et fixe les missions, les dates et la gratification.</li>
<li><b>6 mois au maximum</b> par entreprise et par année d'enseignement, soit 924 heures de présence.</li>
<li><b>Une vraie mission de formation</b> : un stage ne peut pas servir à remplacer un salarié absent, à occuper un poste permanent, à faire face à un surcroît d'activité ou à pourvoir un emploi saisonnier.</li>
<li><b>Les petites entreprises</b> : moins de 20 salariés, 3 stagiaires au maximum en même temps. À partir de 20 salariés, 15 % de l'effectif.</li>
<li><b>La gratification</b> : obligatoire au-delà de deux mois de stage. Les montants sont dans le guide <a href="/guides/gratification-de-stage">gratification de stage</a>.</li>
</ul>
<p>Source : ${spStage3}.</p>`],
      ["Mail, LinkedIn, téléphone ou sur place ?", `<p>Le mail reste le canal principal, mais les autres font souvent la différence pour être remarqué.</p>
<ul>
<li><b>Mail</b> : à la personne ciblée, avec ton CV en PDF.</li>
<li><b>LinkedIn</b> : une invitation avec une note de deux lignes, puis un message si elle accepte.</li>
<li><b>Téléphone</b> : utile pour trouver le bon contact et pour relancer.</li>
<li><b>Sur place</b> : pour une boutique, un hôtel, un restaurant ou une PME locale, passer avec ton CV peut faire la différence.</li>
</ul>`],
      ["Relancer ta candidature spontanée", `<p>Sans réponse au bout d'une semaine, relance poliment : un mail court, puis un appel.</p>
<ol>
<li><b>Une semaine après</b> : un mail court, en réponse au premier pour garder l'historique.</li>
<li><b>Quelques jours plus tard</b> : un appel, en demandant la personne à qui tu as écrit.</li>
<li><b>Ensuite</b> : passe à la suite. Une absence de réponse n'est pas un refus définitif : tu pourras réécrire plus tard avec une nouvelle date.</li>
</ol>
<div class="template"><p><b>Objet :</b> Re : Stage [domaine] de [durée] à partir de [mois]</p>
<p>Bonjour [Prénom],</p>
<p>Je me permets de revenir vers vous au sujet de ma candidature pour un stage de [durée] à partir de [mois].</p>
<p>Je reste très intéressé par [projet ou service], et disponible pour un échange de dix minutes quand cela vous arrange.</p>
<p>Belle journée,</p>
<p>[Prénom Nom] · [téléphone]</p></div>`],
      ["Suivre tes envois", `<p>Au-delà de vingt candidatures, un tableau simple t'évite les oublis et les doubles envois.</p>
<p>Une ligne par entreprise, avec ces colonnes :</p>
<ul>
<li><b>Entreprise</b> et <b>ville</b></li>
<li><b>Contact</b> : nom et poste de la personne</li>
<li><b>Date d'envoi</b> et <b>canal</b> (mail, LinkedIn, sur place)</li>
<li><b>Date de relance</b>, prévue une semaine après</li>
<li><b>Réponse</b> : en attente, entretien, refus, accepté</li>
</ul>`],
      ["Candidature spontanée à l'étranger", `<p>La méthode est la même, avec deux différences : écris dans la langue de l'entreprise, et vérifie tôt avec ton école que la convention est possible pour ce pays.</p>
${spAb.length ? "<p>Dans les témoignages publiés, " + spAb.length + " candidatures spontanées ont débouché sur un stage à l'étranger. Ce chiffre décrit le corpus Stagavis et ne prédit pas tes chances.</p>" : ""}
<p>Pour un stage hors de France, la convention doit contenir une fiche sur les droits et devoirs du stagiaire dans le pays d'accueil (${spStage3}). Visa, budget et logement : tout est dans le guide <a href="/guides/stage-a-l-etranger">stage à l'étranger</a>, et pays par pays dans <a href="/destinations">les destinations</a>.</p>`],
      ["Après le « oui » : entretien et convention", `<p>Un « oui » passe en général par un entretien, parfois très informel. Prépare-le sérieusement.</p>
<ol>
<li><b>Prépare deux ou trois idées de missions</b> : l'entreprise n'a pas de fiche de poste, aide-la à imaginer ton stage.</li>
<li><b>Confirme les dates et la durée</b>, puis demande le nom du tuteur.</li>
<li><b>Lance la convention</b> avec ton école dès l'accord : c'est elle qui officialise le stage.</li>
<li><b>Vérifie la gratification</b> si le stage dépasse deux mois.</li>
</ol>
<p>Une fois le stage terminé, <a href="/partager">raconte-le sur Stagavis</a> : ton témoignage aidera d'autres étudiants à préparer leur recherche.</p>`],
    ],
    after: cta,
    faq: [
      ["La candidature spontanée marche-t-elle pour un stage ?", `Oui. Dans les témoignages publiés sur Stagavis, ${stats.spontaneous} récits sur ${stats.n} mentionnent une candidature spontanée. Ce corpus volontaire n'est pas représentatif de tous les étudiants. Elle marche d'autant mieux que la liste d'entreprises est large, le mail court et adressé à une personne précise, et que tu relances au bout d'une semaine.`],
      ["Que mettre dans un mail de candidature spontanée pour un stage ?", "Cinq lignes suffisent : ta formation, le stage recherché avec sa durée et sa date de début, ce qui t'attire dans l'entreprise, une réalisation concrète, puis une demande d'échange. L'objet reprend le domaine, la durée et le mois de début. Joins ton CV en PDF et signe avec ton téléphone et ton profil LinkedIn."],
      ["Faut-il une lettre de motivation pour une candidature spontanée ?", "Pas forcément. Pour la plupart des PME, un mail court et personnalisé est plus efficace qu'une lettre d'une page. Garde la lettre de motivation pour les grands groupes ou les entreprises qui la demandent, et dans ce cas évite de répéter ton CV : explique plutôt pourquoi cette entreprise et ce que tu peux y apporter."],
      ["Quand relancer une candidature spontanée ?", "Au bout d'une semaine sans réponse, par un mail court envoyé en réponse au premier. Quelques jours plus tard, un appel à la personne contactée permet souvent d'obtenir une réponse. Sans nouvelles après deux relances, passe à la suite : tu pourras réécrire plus tard avec de nouvelles dates."],
      ["À combien d'entreprises envoyer une candidature spontanée ?", "Prévois une liste de 30 à 50 entreprises, envoyée par vagues de 10 à 15 par semaine pour pouvoir relancer chacune à temps. Les étudiants de Stagavis insistent sur le volume : envoyer beaucoup de candidatures, sans attendre la réponse d'une seule entreprise, est ce qui leur a permis de décrocher leur place."],
      ["Une entreprise peut-elle refuser parce qu'elle a déjà des stagiaires ?", "Oui. Une entreprise de moins de 20 salariés peut accueillir au maximum 3 stagiaires en même temps, et une entreprise plus grande au maximum 15 % de son effectif. Un stage ne peut pas non plus remplacer un salarié ni pourvoir un emploi saisonnier. Si on te répond que c'est complet, propose d'autres dates."],
      ["Peut-on faire une candidature spontanée pour un stage à l'étranger ?", "Oui, avec la même méthode : liste d'entreprises, mail court, relance. Écris dans la langue de l'entreprise et vérifie tôt avec ton école que la convention est possible pour ce pays. La convention doit alors comporter une fiche sur les droits du stagiaire dans le pays d'accueil."],
    ],
  };


  const g4 = {
    slug: "logement-stage-a-l-etranger",
    cat: "partir-a-l-etranger",
    short: "Logement à l’étranger",
    photo: "guide-logement",
    published: "2026-12-16",
    modified: "2026-12-17",
    author: { name: "Iban Saint Pierre", role: "cofondateur de Stagavis" },
    title: "Logement de stage à l’étranger : budget et arnaques | Stagavis",
    h1: "Trouver un logement pour ton stage à l’étranger : méthode, budget, arnaques",
    description: "Comment trouver un logement pour ton stage à l’étranger : comparer les options, prévoir les frais, préparer ton dossier et éviter les arnaques.",
    lead: "Le logement se prépare dès que tu connais la ville et les dates du stage. Voici une méthode pour comparer les options, poser les bonnes questions et garder une solution de repli.",
    brief: "Fixe tes dates, calcule le coût total du logement et vérifie l’annonce avant d’envoyer de l’argent. Les règles de location et les documents demandés changent d’un pays à l’autre : demande à ton école ou à une source officielle locale de confirmer les points qui s’appliquent à ton séjour.",
    sections: [
      ["Commence dès que tes dates sont assez sûres", "<p>Tu peux chercher dès que la ville et la période de ton stage sont confirmées. Les résidences étudiantes, les colocations et les locations meublées n’ont pas les mêmes calendriers, et les règles de réservation varient selon le pays. Il n’existe pas un délai valable partout : vérifie les dates d’ouverture des dossiers auprès des résidences ou de l’université locale.</p>" +
        "<p>Avant de payer une réservation longue, vérifie que ton stage est confirmé et que l’école peut signer la convention. Si le visa, les dates de stage ou la ville ne sont pas encore sûrs, cherche d’abord une solution temporaire annulable. Cela te laisse le temps de visiter et de comprendre les trajets sans t’engager sur plusieurs mois.</p>" +
        "<p>Garde une fiche par option : loyer, charges, durée minimale, frais à l’entrée, date de disponibilité, trajet jusqu’au lieu de stage et conditions d’annulation. Tu compareras des coûts complets plutôt qu’un seul loyer affiché.</p>"],
      ["Où chercher sans t’éparpiller", "<p>Commence par les interlocuteurs qui connaissent les étudiants en mobilité : le service des relations internationales de ton école, les associations étudiantes de la ville d’accueil et les résidences universitaires. Demande s’il existe des logements partenaires, des listes d’attente ou des consignes propres à la période de ton stage.</p>" +
        "<ul><li><b>Résidence étudiante</b> : règles d’admission et durée de séjour définies par la résidence ; vérifie si un stage suffit pour candidater.</li><li><b>Colocation</b> : elle réduit souvent le coût d’un logement entier, mais lis le contrat et demande comment les charges, le dépôt et le départ anticipé sont gérés.</li><li><b>Location meublée</b> : pratique pour un séjour court, mais le prix peut inclure des frais ou des services qu’il faut comparer.</li><li><b>Hébergement temporaire</b> : utile les premiers jours si tu as besoin de visiter avant de signer un bail plus long.</li></ul>" +
        "<p>Les groupes en ligne peuvent donner des pistes, mais une annonce publiée dans un groupe n’est pas vérifiée pour autant. Reviens toujours à l’identité du bailleur, à l’adresse, au contrat et au mode de paiement.</p>"],
      ["Compare le coût total, pas seulement le loyer", "<p>Fais deux calculs : ce que le logement coûte chaque mois et ce que tu dois avancer avant d’avoir les clés. Selon le pays et le type de logement, le loyer affiché peut ne pas inclure les charges, l’internet, l’eau, l’électricité, les frais de dossier ou le mobilier.</p>" +
        "<ul><li><b>Chaque mois</b> : loyer, charges, internet, transport depuis le quartier, linge ou ménage si facturés séparément.</li><li><b>À l’entrée</b> : dépôt de garantie, premier loyer, éventuels frais de dossier, frais de plateforme, équipement de base et trajet depuis l’aéroport ou la gare.</li><li><b>À la sortie</b> : ménage, état des lieux, frais de résiliation ou perte possible d’une partie du dépôt si les conditions le prévoient.</li></ul>" +
        "<p>Ajoute ces montants à ton budget de stage : gratification éventuelle, bourse confirmée, aide de ton école, dépenses quotidiennes et frais de voyage. Ne compte pas une aide tant que ton établissement ne t’a pas confirmé le montant et la date de versement. Une feuille de calcul avec une colonne par mois suffit pour repérer les mois où tu dois avancer le plus d’argent.</p>"],
      ["Prépare un dossier adapté au pays", "<p>Les propriétaires ou résidences peuvent demander une pièce d’identité, une preuve d’inscription, une convention de stage, un justificatif de ressources ou un garant. La liste dépend de la loi locale, du type de logement et de la personne qui le propose : demande la liste écrite avant d’envoyer des documents.</p>" +
        "<p>Prépare des copies lisibles et garde les originaux avec toi. Transmets seulement ce qui est nécessaire, par un canal fiable, à une personne ou une organisation dont tu as vérifié l’identité. Ne falsifie pas un justificatif et ne laisse pas circuler des documents qui ne sont pas demandés.</p>" +
        "<p>Si un garant français n’est pas accepté, demande à la résidence ou au service mobilité quelles solutions sont admises dans ce pays. Ne paie pas un service de garant ou un dossier prioritaire avant d’avoir vérifié qui le fournit, ce qu’il couvre et si le montant est remboursable.</p>"],
      ["Repère les signaux d’une annonce risquée", "<p>Une annonce peut être trompeuse même si les photos semblent professionnelles. Prends quelques minutes pour vérifier l’adresse, retrouver les images par recherche inversée, comparer le prix avec d’autres logements du quartier et poser des questions précises sur les dates, les charges et le contrat.</p>" +
        "<ul><li>Le propriétaire refuse toute visite ou visioconférence et te demande de décider immédiatement.</li><li>Le prix est très inférieur aux autres annonces sans explication crédible.</li><li>La personne dit être à l’étranger, ne peut jamais parler en direct, ou change d’interlocuteur au moment du paiement.</li><li>On te demande un virement, des espèces, une carte cadeau ou des coordonnées bancaires avant que tu aies vérifié le logement et les conditions.</li><li>L’adresse, le nom du bailleur, les photos ou le contrat ne correspondent pas entre eux.</li></ul>" +
        "<p>Le service public Mon Logement Étudiant décrit des réflexes de vérification utiles pour le logement étudiant en France ; à l’étranger, complète-les avec les recommandations de l’université ou d’une source officielle du pays d’accueil (" + srcHousingScam + ").</p>"],
      ["Avant de réserver ou de verser un dépôt", "<p>Demande un document écrit qui précise l’adresse, les dates, le prix total, les charges comprises, le montant du dépôt, les conditions d’annulation et les modalités de remboursement. Lis aussi le règlement du logement et vérifie qui sera ton interlocuteur en cas de problème.</p>" +
        "<p>Fais une visite en personne ou par visioconférence quand c’est possible. Si une réservation à distance est nécessaire, utilise le parcours de paiement officiel de la plateforme ou de la résidence, et conserve les messages, le contrat et le reçu. Les règles sur les dépôts, les frais et le droit de rétractation ne sont pas identiques dans tous les pays : ne déduis pas tes droits d’un modèle français.</p>" +
        "<p>Si un point reste flou, n’envoie pas l’argent sous pression. Demande une réponse écrite à la résidence, à l’université ou au service logement local. Un délai de vérification vaut mieux qu’un virement impossible à récupérer.</p>"],
      ["Prévois ton arrivée et un plan B", "<p>Note comment rejoindre le logement à l’arrivée, les horaires de remise des clés, le nom de la personne qui t’accueille et un numéro à appeler si le train ou l’avion a du retard. Prévois une solution temporaire pour les premiers jours si les clés ne sont pas encore confirmées.</p>" +
        "<p>À l’entrée, suis la procédure d’inventaire prévue par ton contrat. Photographie l’état du logement, signale les dégâts déjà présents par écrit et conserve une copie du document signé. Vérifie aussi les trajets réels vers ton stage à l’heure où tu commenceras à travailler.</p>" +
        "<p>Garde de côté assez d’argent pour un imprévu de logement : une nuit supplémentaire, un transport ou un changement d’adresse. Si tu dois déménager, informe ton école et ton organisme d’accueil de la nouvelle adresse selon les règles de ton séjour.</p>"],
      ["Ta liste de vérification", "<ol><li>Confirmer les dates du stage et la possibilité de convention.</li><li>Demander à l’école et à la résidence quels logements sont ouverts aux stagiaires.</li><li>Comparer plusieurs options sur le coût complet et le trajet.</li><li>Vérifier l’identité du bailleur, l’adresse, le contrat et les photos.</li><li>Obtenir par écrit les dates, le prix, le dépôt et l’annulation.</li><li>Utiliser un moyen de paiement traçable et conserver les preuves.</li><li>Prévoir quelques nuits de secours et confirmer les clés avant le départ.</li></ol><p>Les situations changent d’une ville à l’autre. Si tu as un doute, demande au service logement de ton école ou à un organisme local d’information des locataires plutôt qu’à un inconnu qui te presse de payer.</p>"]
,
      ["Si ton plan change au dernier moment", "<p>Un propriétaire peut annuler, une résidence peut retarder la remise des clés ou un logement peut ne pas correspondre à l’annonce. Si cela arrive, rassemble le contrat, le reçu, les échanges et les photos, puis contacte immédiatement le bailleur ou la plateforme par écrit. Demande une solution ou un remboursement selon les conditions que tu as acceptées.</p>" +
        "<p>Préviens aussi ton école et ton organisme d’accueil si tu ne peux pas rejoindre la ville à la date prévue. Ils peuvent t’indiquer les solutions temporaires proposées aux étudiants ou t’aider à clarifier si tes dates de stage doivent changer. Ne paie pas un second interlocuteur qui promet de récupérer ton dépôt sans vérifier son identité.</p>" +
        "<p>Garde une nuit ou deux de repli dans ton budget si tu le peux. Si tu dois chercher à nouveau, reprends la liste de vérification : adresse, bailleur, visite, contrat, frais et paiement traçable. En cas de fraude, contacte ta banque rapidement pour demander si le paiement peut être bloqué, puis demande aux autorités locales comment signaler la situation.</p>"],
    ],
    after: cta,
    faq: [
      ["Quand commencer à chercher un logement pour un stage à l’étranger ?", "Dès que tu connais la ville et les dates probables. Les délais de résidence et de location varient selon la destination ; vérifie auprès de l’école, de l’université d’accueil ou de la résidence plutôt que de te fier à un délai universel."],
      ["Quels documents préparer pour louer à l’étranger ?", "La demande dépend du pays et du type de logement. Prépare éventuellement ta pièce d’identité, ton certificat d’inscription, ta convention et une preuve de ressources, mais demande la liste officielle avant de transmettre des documents."],
      ["Est-ce que je peux payer avant d’avoir visité ?", "Une réservation à distance peut exister, mais vérifie d’abord l’adresse, le bailleur, le contrat, le prix complet et les conditions de remboursement. Utilise le paiement officiel de la résidence ou de la plateforme et conserve un reçu. Méfie-toi des virements urgents hors plateforme."],
      ["Comment reconnaître une arnaque au logement étudiant ?", "Les signaux d’alerte comprennent la pression pour payer vite, l’absence de visite ou d’appel, un prix anormalement bas, une adresse incohérente et un paiement demandé par un moyen difficile à tracer. Croise les informations et demande conseil à ton école."],
      ["Mon organisme d’accueil peut-il m’aider à me loger ?", "Il peut parfois partager des pistes ou les coordonnées d’anciens étudiants, mais vérifie chaque annonce et chaque contrat toi-même. Ne considère pas un logement comme réservé avant d’avoir reçu une confirmation écrite et d’avoir compris les frais."],
      ["Où demander de l’aide si j’ai un doute ?", "Contacte le service des relations internationales ou le service logement de ton établissement, puis un organisme officiel ou une association locale de locataires dans le pays d’accueil. Pour une fraude, conserve les échanges et contacte rapidement ta banque et les autorités locales."]
    ]
  };

  const g5 = {
    slug: "assurance-stage-a-l-etranger",
    cat: "partir-a-l-etranger",
    short: "Assurance à l’étranger",
    photo: "guide-assurance",
    published: "2026-12-16",
    modified: "2026-12-17",
    author: { name: "Iban Saint Pierre", role: "cofondateur de Stagavis" },
    title: "Assurance pour un stage à l’étranger : quoi vérifier | Stagavis",
    h1: "Quelle assurance prévoir pour un stage à l’étranger ? Santé, accidents, responsabilité civile",
    description: "CEAM, soins hors Europe, accident pendant le stage, responsabilité civile et rapatriement : les vérifications à faire avant ton départ.",
    lead: "Une carte européenne, une assurance santé et une assistance ne couvrent pas les mêmes risques. Avant de partir, vérifie avec ton école et ton assureur ce qui s’applique à ton stage et à ta destination.",
    brief: "La couverture dépend du pays, du statut du stage, de la gratification et de la convention. Vérifie séparément les soins, les accidents liés au stage, la responsabilité civile et l’assistance ou le rapatriement ; ne suppose pas qu’une seule carte ou la couverture de l’organisme d’accueil suffit.",
    sections: [
      ["Commence par distinguer quatre protections", "<p>Le mot assurance regroupe plusieurs choses. Une assurance maladie rembourse certains soins ; la responsabilité civile couvre des dommages que tu causes à un tiers ; la garantie accident du travail concerne un accident lié au stage ; l’assistance peut organiser une aide, un transport médical ou un rapatriement selon le contrat.</p>" +
        "<p>Avant de comparer une offre, note le pays, les dates, les activités prévues et le statut de ton organisme d’accueil. Demande à ton établissement quelles garanties sont déjà prévues par la convention ou par son assurance. Les réponses varient selon le montant de gratification et la situation administrative du stage.</p>" +
        "<p>Le guide du ministère rappelle des démarches propres aux stages à l’étranger. Lis-le avec ta convention et demande confirmation à ton service des stages pour ton cas précis (" + srcStageRules + ").</p>"],
      ["En Europe : demander la carte européenne d’assurance maladie", "<p>Si tu pars dans l’Union européenne, l’Espace économique européen ou en Suisse, renseigne-toi sur la carte européenne d’assurance maladie (CEAM). Demande-la suffisamment tôt à ton organisme d’assurance maladie ; si elle n’arrive pas avant le départ, l’organisme peut fournir un certificat provisoire selon la situation.</p>" +
        "<p>La CEAM sert pour l’accès aux soins médicalement nécessaires dans le système public du pays où tu séjournes, selon les règles locales. Elle ne transforme pas les soins privés en soins publics et ne promet pas que tout sera gratuit. Demande comment présenter la carte, quels frais restent à avancer et comment conserver les factures (" + srcCeam + ").</p>" +
        "<p>La CEAM n’est pas une garantie de rapatriement. Le CLEISS explique son usage et les limites à vérifier avant le départ (" + srcCleiss + ").</p>"],
      ["Hors Europe : vérifier le pays et les remboursements", "<p>Hors de l’Union européenne, de l’Espace économique européen et de la Suisse, les règles dépendent du pays et des accords de sécurité sociale applicables. Les soins peuvent devoir être réglés sur place. Le remboursement éventuel par ta caisse française peut être soumis à des conditions et à des tarifs qui ne couvrent pas nécessairement la facture locale.</p>" +
        "<p>Avant de partir, consulte la fiche pays du CLEISS et écris à ta caisse d’assurance maladie avec le nom du pays, la durée et le statut de ton stage. Demande si tu restes couvert, quels justificatifs garder et à quel organisme transmettre une demande de remboursement. Ne base pas ton budget sur un remboursement qui n’a pas été confirmé.</p>" +
        "<p>Pour les destinations où une hospitalisation coûte cher, demande aussi à ton établissement quelles garanties il exige et à ton assureur ce qui est couvert. Les plafonds, franchises et exclusions comptent autant que le prix de la cotisation.</p>"],
      ["Accident pendant le stage : demande qui déclare quoi", "<p>La convention identifie le stagiaire, l’établissement d’enseignement et l’organisme d’accueil. Avant le départ, demande par écrit qui contacter en cas d’accident pendant les heures de stage ou sur le trajet, qui effectue la déclaration et quels documents sont nécessaires. Le rattachement peut dépendre de la gratification et des règles applicables au stage.</p>" +
        "<p>Enregistre les coordonnées de ton tuteur, de ton enseignant référent, du service des stages et de l’assureur de l’établissement. Si un accident arrive, préviens rapidement l’organisme d’accueil et ton école, garde les certificats médicaux et note les circonstances. N’attends pas la fin du séjour pour demander la procédure.</p>" +
        "<p>Si tu as un doute sur l’étendue des garanties, demande au service juridique ou au gestionnaire d’assurance de ton établissement de lire la convention avec toi. Une réponse écrite avant le départ évite de découvrir les conditions après un incident.</p>"],
      ["Responsabilité civile : vérifier le stage et le pays", "<p>Une assurance responsabilité civile peut couvrir certains dommages que tu causes à une autre personne. Elle n’est pas toujours valable pour toute activité professionnelle, pour tous les pays ou pour les dommages liés à un véhicule. Le contrat peut aussi distinguer vie privée, études et mission en entreprise.</p>" +
        "<p>Demande à ton assureur une confirmation écrite qui mentionne le pays, les dates et le fait que tu effectues un stage conventionné. Vérifie le plafond de garantie, la franchise, les exclusions et la procédure de déclaration. Si tu loges dans une résidence, demande aussi si une assurance habitation distincte est nécessaire dans ce pays.</p>"],
      ["Assistance et rapatriement : lire les limites", "<p>Une assistance peut aider à trouver un médecin, organiser un transport ou joindre un proche, mais seulement dans les conditions définies par le contrat. Vérifie les numéros à appeler, les plafonds, les pays couverts, les activités exclues et l’obligation éventuelle d’appeler avant d’engager des frais.</p>" +
        "<p>Regarde aussi si le contrat prévoit une assistance juridique, un retour anticipé ou une aide en cas de perte de documents. Ne confonds pas assistance et remboursement des soins : ce sont des garanties distinctes. Le guide ministériel 2026 rappelle les démarches de protection sociale et d’assurance à prévoir pour un stage à l’étranger (" + srcStageRules + ").</p>"],
      ["Ta fiche de vérification avant le départ", "<ul><li>Pays, dates et activités exactes couverts.</li><li>Nom de l’organisme qui gère les soins et les accidents liés au stage.</li><li>CEAM ou règles locales d’assurance maladie, selon la destination.</li><li>Responsabilité civile valable pendant le stage et dans le pays.</li><li>Assistance, rapatriement, plafonds, franchise et exclusions.</li><li>Procédure d’appel et documents à garder en cas de sinistre.</li><li>Confirmation écrite de l’école et de l’assureur si un point reste incertain.</li></ul><p>Pour préparer les démarches d’entrée et les conseils par pays, consulte aussi les <a href='https://www.diplomatie.gouv.fr/fr/conseils-aux-voyageurs/'>Conseils aux voyageurs de France Diplomatie</a>. Cette page informe sur la destination ; elle ne remplace pas l’analyse de ton contrat.</p>"]
,
      ["Garde les documents et connais la procédure de déclaration", "<p>Avant le départ, note dans un endroit accessible hors ligne le numéro de ton contrat, le numéro d’assistance, le contact de ton école et la personne à prévenir dans l’organisme d’accueil. Vérifie le fuseau horaire du service d’assistance et la langue dans laquelle il répond. Une copie numérique dans un espace sécurisé et une copie séparée de tes documents peuvent aider si ton téléphone est perdu.</p>" +
        "<p>En cas de problème de santé, suis les instructions de la notice et de l’assistance. Si les soins sont urgents, cherche d’abord une aide médicale locale ; contacte ensuite ton assureur dès que possible selon les consignes du contrat. Pour les frais qui ne sont pas urgents, demande si une autorisation préalable est requise et si le prestataire doit être dans un réseau agréé.</p>" +
        "<p>Garde les factures détaillées, les preuves de paiement, les ordonnances, les comptes rendus médicaux et les attestations de présence au stage. Note la date, le lieu et la personne contactée. Demande un numéro de dossier à l’assureur et conserve les messages envoyés. Les délais de déclaration et les formats acceptés figurent dans les conditions du contrat.</p>" +
        "<p>Avant de partir, pose ces questions par écrit :</p><ul><li>Quel numéro appeler depuis le pays d’accueil ?</li><li>Dois-je obtenir un accord avant une hospitalisation ou un transport ?</li><li>Quelles pièces fournir pour le remboursement ?</li><li>La garantie couvre-t-elle les missions décrites dans ma convention ?</li><li>Qui doit déclarer un accident pendant le stage : moi, l’école ou l’organisme d’accueil ?</li></ul>" +
        "<p>Ne publie pas sur un forum les détails d’un dossier médical ou les coordonnées de ton contrat. Transmets-les seulement à l’organisme qui gère ton dossier et aux personnes qui doivent intervenir.</p>"],
,
      ["Logement et effets personnels", "<p>Une assurance santé n’est pas toujours une assurance habitation. Si tu loues une chambre ou un studio, demande à la résidence ou au bailleur si une assurance des biens personnels ou une responsabilité liée au logement est exigée par le contrat local. Confirme à ton assureur le pays, la durée de location et la présence de tes effets pendant le stage.</p>" +
        "<p>Vérifie ce qui est couvert en cas de vol, de dégât des eaux ou de dommages causés à un tiers, ainsi que les franchises et les exclusions. Un contrat peut protéger tes affaires dans ton logement sans couvrir un ordinateur perdu dans les transports, ou couvrir la responsabilité civile privée sans couvrir une mission professionnelle.</p>" +
        "<p>Demande une attestation si la résidence en a besoin, et garde le nom de l’assureur avec tes autres contacts d’urgence. Si tu changes de logement ou de pays pendant le stage, vérifie si le contrat doit être mis à jour.</p>"],
    ],
    after: cta,
    faq: [
      ["La CEAM suffit-elle pour un stage en Europe ?", "Pas toujours. Elle facilite l’accès aux soins nécessaires dans le système public du pays, selon ses règles, mais ne couvre pas automatiquement les soins privés, le rapatriement ou toutes les dépenses. Vérifie ta situation auprès de ta caisse et de ton école."],
      ["Quelle assurance santé prendre hors Europe ?", "Il n’existe pas un contrat qui convienne à toutes les destinations. Vérifie d’abord les règles du pays et les accords éventuels avec ta caisse, puis demande à ton école quelles garanties sont exigées. Compare plafonds, exclusions, franchise et assistance."],
      ["Suis-je couvert en cas d’accident pendant mon stage ?", "La convention et le statut du stage déterminent les démarches et l’organisme compétent. Demande avant le départ qui déclare l’accident, à qui tu dois téléphoner et quels justificatifs conserver."],
      ["Mon assurance responsabilité civile couvre-t-elle le stage ?", "Pas nécessairement. Demande à l’assureur une confirmation écrite pour le pays, les dates et l’activité de stage. Vérifie aussi les plafonds, les franchises et les exclusions liées au travail ou aux déplacements."],
      ["Le rapatriement est-il compris dans la CEAM ?", "Non. La CEAM concerne l’accès aux soins dans les systèmes publics concernés ; l’assistance et le rapatriement relèvent d’autres garanties. Lis le contrat d’assistance et les conditions d’appel."]
    ]
  };

  const g6 = {
    slug: "aides-financieres-stage-etranger",
    cat: "gratification-et-budget",
    short: "Aides pour partir",
    photo: "guide-aides",
    published: "2026-12-16",
    modified: "2026-12-17",
    author: { name: "Iban Saint Pierre", role: "cofondateur de Stagavis" },
    title: "Aides pour un stage à l’étranger : Erasmus+, AMI, école | Stagavis",
    h1: "Financer un stage à l’étranger : Erasmus+, AMI et aides de ton école",
    description: "Les principales aides pour financer un stage à l’étranger : Erasmus+, aide à la mobilité internationale, aides de l’école et budget à préparer.",
    lead: "Une bourse peut réduire le coût du départ, mais elle ne finance pas toujours toute la période. Le bon premier contact est le service des relations internationales de ton établissement.",
    brief: "Vérifie si ton établissement participe à Erasmus+, demande les conditions de l’aide à la mobilité internationale et repère les aides locales ou celles de ton école. Les règles et calendriers changent selon le programme et l’année universitaire ; attends une confirmation écrite avant de compter une aide dans ton budget.",
    sections: [
      ["Commence par ton établissement, pas par un formulaire isolé", "<p>Pour un stage intégré à ton cursus, ton école doit valider la convention et peut aussi porter une mobilité Erasmus+ ou distribuer certaines aides. Écris au service des relations internationales ou au service des stages dès que tu envisages un départ. Demande qui est responsable du programme, la date limite de candidature, les pièces à fournir et la date prévisionnelle de versement.</p>" +
        "<p>Une bourse de mobilité n’est pas une offre de stage. Il faut d’abord trouver une structure d’accueil et vérifier que les missions, les dates et la convention correspondent aux exigences de ton cursus. Certains établissements sélectionnent les demandes selon leurs priorités, le budget disponible et la qualité pédagogique du projet.</p>" +
        "<p>Prépare un calendrier qui met côte à côte la recherche de stage, la signature de convention, la demande d’aide, le visa et le logement. Les dossiers ont souvent des échéances différentes ; un mail rapide à ton établissement peut t’éviter de découvrir trop tard qu’une candidature devait être déposée avant le départ.</p>"],
      ["Erasmus+ : le stage doit s’inscrire dans ta mobilité", "<p>Dans l’enseignement supérieur, Erasmus+ peut soutenir une période de stage intégrée à ton parcours si ton établissement participe au programme. Pour une mobilité classique, les stages étudiants durent généralement de 2 à 12 mois ; des formats plus courts existent dans des cadres hybrides spécifiques. La durée totale des mobilités est limitée par cycle d’études (" + srcErasmusMobility + ").</p>" +
        "<p>Contacte le coordinateur Erasmus+ avant de t’engager. Il te dira quels pays, types de structure, missions et périodes sont éligibles dans l’appel de ton école. Erasmus+ n’attribue pas automatiquement une bourse à chaque étudiant : l’établissement organise la candidature et confirme le montant retenu.</p>" +
        "<p>Le montant dépend des règles de l’année, de la destination, de la durée et de ta situation. Utilise l’outil officiel de l’Agence Erasmus+ pour obtenir un repère, puis demande le montant définitif à ton établissement avant de signer un bail ou d’acheter un billet (" + srcErasmusGrant + ").</p>"],
      ["Aide à la mobilité internationale : vérifier l’AMI", "<p>L’aide à la mobilité internationale (AMI) peut concerner un séjour d’études ou un stage à l’étranger inscrit dans ton cursus. Pour l’année universitaire 2026-2027, Service-Public indique un montant de 400 € par mois, de 1 à 10 mensualités, pour un séjour de 1 à 10 mois consécutifs. Le nombre de mensualités dépend de la sélection de l’établissement et le total sur l’ensemble des études supérieures ne peut pas dépasser 10 mois.</p>" +
        "<p>Les conditions publiées comprennent notamment une bourse sur critères sociaux ou une aide spécifique annuelle et la préparation d’un diplôme national relevant du ministère ; des conditions particulières existent pour les étudiants Erasmus+. Le dossier est demandé au service des relations internationales et doit présenter ton projet de stage (" + srcAMI + ").</p>" +
        "<p>Ces règles sont liées à l’année universitaire. Si tu pars en 2027-2028 ou plus tard, re-vérifie le montant et les critères au moment de déposer ton dossier. Ne considère pas le maximum théorique comme la somme qui te sera forcément attribuée.</p>"],
      ["Demande aussi les aides de ton école et de ta région", "<p>Ton établissement, ta région, ton département, une fondation ou un programme de coopération peut proposer un complément. Les conditions varient : certains financements ciblent un pays, un domaine, une durée, un niveau de ressources ou un cursus précis. Il n’existe pas de montant national unique pour ces aides.</p>" +
        "<p>Pose les mêmes questions à chaque interlocuteur : le stage est-il éligible, quand faut-il candidater, quelle pièce prouve l’accord, le versement est-il avant ou après le départ, et peut-on cumuler cette aide avec Erasmus+ ou l’AMI ? Demande la réponse par écrit, car une page générale ne confirme pas ton dossier individuel.</p>" +
        "<p>Si tu es boursier, demande aussi à ton établissement comment le stage affecte ta bourse et quelles démarches maintenir. Une absence de réponse ne vaut pas validation d’un cumul ou d’un maintien automatique.</p>"],
      ["Construis un budget avant de retenir un montant d’aide", "<p>Note les dépenses qui existent même si l’aide arrive en retard : transport, frais de visa, assurance, premier loyer, dépôt, équipement, repas et trajets quotidiens. Mets en face les revenus confirmés : gratification inscrite dans la convention, bourse dont le montant est attribué, épargne disponible et soutien familial si tu en as un.</p>" +
        "<p>Fais un scénario prudent où l’aide est versée après ton arrivée ou où le montant est inférieur au plafond. Si le budget ne tient que grâce à une bourse non confirmée, demande à ton établissement quand la décision sera connue et quelles autres solutions existent. Le guide <a href='/guides/gratification-de-stage'>sur la gratification</a> aide à estimer le revenu du stage, et le guide <a href='/guides/logement-stage-a-l-etranger'>sur le logement</a> détaille les frais d’entrée.</p>" +
        "<p>Conserve les devis, billets et justificatifs demandés par l’établissement. Certains programmes exigent une preuve de mobilité ou un compte rendu après le séjour pour solder le financement.</p>"],
      ["Prépare un dossier simple et complet", "<ol><li>Un descriptif de stage avec les missions, le pays et les dates.</li><li>Une attestation d’inscription et la validation pédagogique du stage.</li><li>La convention ou un document provisoire si le dossier peut être déposé avant la signature.</li><li>Les justificatifs de bourse ou de situation demandés pour l’aide visée.</li><li>Un budget estimatif et les informations de paiement requises par l’établissement.</li></ol>" +
        "<p>Les pièces exactes sont fixées par ton école et le programme. N’envoie pas de documents financiers ou d’identité à une adresse inconnue ; passe par les outils officiels de l’établissement. Tiens un tableau des dates limites, des personnes contactées, des réponses et des pièces manquantes.</p>"],
      ["Après l’accord : vérifie le versement et les obligations", "<p>Quand l’aide est accordée, conserve la décision qui indique le montant, la durée et les conditions. Vérifie si le versement arrive avant le départ ou par mensualités, et s’il faut signaler un changement de dates, d’adresse ou de stage.</p>" +
        "<p>Une mobilité peut demander une attestation d’arrivée, un relevé de présence, une évaluation ou un rapport. Lis les obligations avant de partir, puis garde les documents nécessaires jusqu’à la clôture du dossier. Si ton stage est raccourci ou interrompu, préviens rapidement ton école : l’aide peut être recalculée.</p>" +
        "<p>Pour partir dans le cadre d’Erasmus+, l’Agence conseille d’anticiper la mobilité plusieurs mois à l’avance. Pour les règles précises et les dates de ton établissement, ton coordinateur reste la source à suivre (" + srcErasmusMobility + ").</p>"]
,
      ["Un calendrier pour ne pas rater les aides", "<p>L’Agence Erasmus+ conseille d’anticiper la mobilité plusieurs mois à l’avance, souvent entre six mois et un an selon le projet. Ce repère sert à démarrer les démarches ; la date limite réelle est celle de ton établissement (" + srcErasmusMobility + ").</p>" +
        "<ol><li><b>Dès que tu envisages le départ</b> : contacte le service des relations internationales, demande les programmes disponibles et récupère le calendrier de l’année.</li><li><b>Quand tu as une piste de stage</b> : vérifie que la mission, le pays et les dates entrent dans le dispositif visé. Demande si une convention provisoire suffit pour déposer le dossier.</li><li><b>Avant d’engager de gros frais</b> : dépose le dossier complet, demande quand la décision sera connue et vérifie si le versement peut arriver avant le départ.</li><li><b>Après la décision</b> : conserve le document qui fixe le montant, les dates et les pièces à remettre pendant ou après la mobilité.</li><li><b>Au retour</b> : transmets les attestations demandées et signale tout changement qui a modifié la durée réelle du stage.</li></ol>" +
        "<p>Les dates et pièces peuvent différer d’une année à l’autre. Mets un rappel pour vérifier le calendrier de la prochaine année universitaire, surtout si tu prépares ton stage très tôt. Si tu as déjà utilisé une partie de tes mois Erasmus+ ou de ton AMI, demande à l’établissement combien il t’en reste avant de construire ton budget.</p>"],
,
      ["Compare les aides sur les mêmes critères", "<p>Si plusieurs dispositifs semblent possibles, fais un tableau avec le programme, l’année de référence, la durée couverte, les critères sociaux ou pédagogiques, le montant réellement attribué, la date de décision et la date de paiement. Deux aides qui affichent un montant mensuel peuvent couvrir des périodes différentes ou avoir des conditions de cumul différentes.</p>" +
        "<p>Demande à ton établissement de confirmer par écrit si l’AMI et une bourse Erasmus+ peuvent se cumuler dans ton dossier et si une autre aide réduit l’une des mensualités. Ne renonce pas à une demande tant que tu n’as pas compris les règles, mais ne compte pas deux financements ensemble avant d’avoir reçu les décisions.</p>" +
        "<p>Si une aide arrive après ton départ, prévois comment avancer le dépôt de logement et le transport. Le calendrier de versement compte autant que le montant annoncé.</p>"],
    ],
    after: cta,
    faq: [
      ["Combien donne l’aide à la mobilité internationale en 2026-2027 ?", "Service-Public indique 400 € par mois pour 2026-2027, de 1 à 10 mensualités selon la sélection de l’établissement. Vérifie ton montant attribué et la date de versement auprès de ton service des relations internationales."],
      ["Puis-je demander l’AMI pour un stage à l’étranger ?", "Oui, un stage international inscrit dans ton cursus peut être concerné. Les conditions portent notamment sur ta situation de bourse ou d’aide spécifique, le diplôme préparé et la durée du séjour. L’établissement examine la demande et décide du nombre de mensualités."],
      ["Erasmus+ paie-t-il automatiquement le stage ?", "Non. Ton établissement doit participer au programme, et il organise la candidature et attribue le financement selon les règles de l’appel et les fonds disponibles. Demande le montant confirmé avant de l’intégrer à ton budget."],
      ["Combien de temps avant faut-il demander une bourse Erasmus+ ?", "Les échéances dépendent de l’établissement. L’Agence Erasmus+ conseille d’anticiper plusieurs mois, parfois 6 à 12 mois avant le séjour. Contacte le coordinateur dès que tu envisages le stage."],
      ["Puis-je cumuler l’AMI avec Erasmus+ ou une aide régionale ?", "Les règles de cumul dépendent des dispositifs et de ton dossier. Demande une réponse écrite à chaque organisme qui finance ton départ avant de considérer les aides comme cumulables."],
      ["Où trouver les aides de ma région ou de mon école ?", "Demande à ton service des relations internationales, au service des bourses et à la région de ton établissement. Précise le pays, la durée, le statut de ton stage et ton cursus afin d’obtenir une réponse adaptée."]
    ]
  };

  const g7 = {
    slug: "cv-stage-etudiant",
    cat: "candidater",
    short: "CV pour un stage",
    photo: "guide-cv",
    published: "2026-12-17",
    modified: "2026-12-17",
    author: { name: "Yohanin Thirion", role: "cofondateur de Stagavis" },
    title: "CV pour un stage : exemple et conseils | Stagavis",
    h1: "CV pour un stage : quoi écrire quand tu as peu d’expérience",
    description: "Rubriques, projets, compétences et ordre des informations : une méthode pour créer un CV étudiant clair, même sans expérience professionnelle.",
    lead: "Pour un premier stage, ton CV n’a pas à remplir la page. Il doit aider la personne qui le lit à voir ce que tu apprends, ce que tu sais déjà faire et ce que tu veux pratiquer.",
    brief: "Pars de l’offre, choisis les preuves qui répondent aux missions et place ta formation près du haut si c’est ton point fort. Un projet de cours, un job étudiant ou un engagement peuvent montrer une compétence, à condition de dire précisément ce que tu as fait. Reste exact et adapte chaque version au stage visé.",
    sections: [
      ["Commence par l’offre, pas par le modèle", "<p>Relis l’offre et souligne les missions, les outils et les connaissances qui reviennent. Choisis ensuite trois ou quatre éléments que tu peux illustrer avec une expérience réelle. Tu ne coches pas toutes les cases ? Ce n’est pas un problème si tu montres ce que tu as déjà appris et ce que tu veux approfondir.</p>" +
        `<p>France Travail conseille de cibler le CV sur le poste, de rester clair et de faire ressortir les compétences pertinentes (${srcCV}). Ton CV n’est donc pas une autobiographie : c’est une sélection lisible pour cette candidature.</p>`],
      ["Mets les rubriques dans l’ordre qui t’aide", `<p>En haut, indique ton nom, un moyen de contact fiable, ta ville et un intitulé précis, par exemple « Stage assistant marketing — 4 à 6 mois, dès avril ». Si tu es encore en formation et que tu as peu d’expérience, tu peux présenter le cursus avant les emplois ; France Travail le recommande pour les profils débutants (${srcCVTraining}).</p>` +
        "<ul><li><b>Formation</b> : diplôme préparé, établissement, dates et matières utiles au stage.</li><li><b>Projets et expériences</b> : stages précédents, projets de cours, jobs, bénévolat ou responsabilités associatives.</li><li><b>Compétences</b> : outils, langues et méthodes que tu as réellement utilisés.</li><li><b>Centres d’intérêt</b> : seulement s’ils apportent un exemple utile ou donnent matière à échanger.</li></ul>" +
        "<p>Si tu as déjà une expérience directement liée au poste, fais-la remonter. L’ordre sert le lecteur : la rubrique la plus pertinente vient d’abord.</p>"],
      ["Peu d’expérience ? Donne des preuves concrètes", "<p>Un projet de groupe peut montrer l’analyse, l’organisation ou la présentation ; un job peut montrer la relation client, la ponctualité ou la gestion d’un imprévu. Explique le contexte et ta part à toi, sans attribuer au groupe un résultat que tu n’as pas produit.</p>" +
        "<p><b>Exemple fictif à adapter à une expérience réelle :</b> « Projet de cours en marketing : analysé 60 réponses à un questionnaire et présenté trois recommandations au groupe. » Cette phrase donne plus d’informations que « dynamique et motivé ». Remplace les chiffres et les actions par les tiens, ou n’en mets pas si tu ne peux pas les vérifier.</p>" +
        "<p>Une formation en ligne, une association, un projet personnel ou une activité sportive peuvent aussi compter si tu précises la compétence mobilisée. N’invente pas de responsabilités et ne gonfle pas ton niveau sur un logiciel ou une langue.</p>"],
      ["Écris des lignes faciles à parcourir", "<p>Pour chaque expérience, indique la période, le rôle et deux ou trois actions. Commence par un verbe précis : organiser, comparer, accueillir, rédiger, tester, mettre à jour. Si tu as un résultat vérifiable, ajoute-le ; sinon, décris simplement ce que tu as réalisé.</p>" +
        "<p>Évite les longues phrases, les jauges de compétences difficiles à interpréter et les listes de qualités sans exemple. Un CV d’une page suffit souvent pour une première recherche : garde une taille de texte lisible plutôt que de tout faire tenir à tout prix.</p>"],
      ["Vérifie le CV avant de l’envoyer", "<ol><li>Relis l’offre et vérifie que les missions principales apparaissent au bon endroit.</li><li>Contrôle les dates, les coordonnées, l’orthographe et les noms des outils.</li><li>Demande à quelqu’un de le lire sur téléphone et sur ordinateur.</li><li>Enregistre un PDF avec un nom clair, par exemple <code>CV-Prenom-Nom-stage-marketing.pdf</code>.</li><li>Vérifie que le fichier s’ouvre et que les liens fonctionnent.</li></ol><p>Pour une candidature spontanée, adapte aussi le mail et précise tes dates : le <a href='/guides/candidature-spontanee'>guide de la candidature spontanée</a> propose une méthode et des exemples.</p>"]
    ],
    after: cta,
    faq: [
      ["Que mettre sur un CV étudiant sans expérience ?", "Mets ta formation en avant, puis ajoute des projets de cours, jobs, activités associatives, bénévolat ou projets personnels qui montrent des compétences utiles. Décris ton action concrète et ne prétends pas avoir une expérience professionnelle que tu n’as pas."],
      ["La formation doit-elle venir avant les expériences ?", "Si tu es en début de parcours et que ta formation correspond au stage, la placer avant les expériences peut aider. Si tu as déjà une expérience directement liée aux missions, tu peux la faire apparaître en premier. Choisis l’ordre qui répond le mieux à l’offre."],
      ["Quelle longueur pour un CV de stage ?", "Une page lisible suffit souvent pour une première recherche. La pertinence des informations compte davantage que le fait de remplir la page. N’utilise pas une police minuscule pour ajouter des éléments secondaires."],
      ["Faut-il adapter son CV à chaque stage ?", "Oui. Garde une base avec tes expériences, puis remonte les projets et compétences les plus proches des missions de chaque offre. Ne modifie jamais les faits pour correspondre à une annonce."],
      ["Comment présenter un projet de cours ?", "Indique le contexte, ta contribution personnelle, les outils utilisés et le résultat si tu peux le confirmer. Un exemple précis permet au recruteur de comprendre ce que tu sais faire."]
    ]
  };

  const g8 = {
    slug: "preparer-entretien-stage",
    cat: "candidater",
    short: "Entretien de stage",
    photo: "guide-entretien",
    published: "2026-12-17",
    modified: "2026-12-26",
    author: { name: "Iban Saint Pierre", role: "cofondateur de Stagavis" },
    title: "Entretien de stage : questions à poser et préparation | Stagavis",
    h1: "Entretien de stage : les questions à poser et comment te préparer",
    description: "Entretien de stage : 18 questions à poser classées par thème, celles à éviter, comment te présenter, quels exemples donner et que faire après l’échange.",
    lead: "Un entretien de stage sert à parler de tes compétences, mais aussi à comprendre les missions et l’encadrement proposés. Une préparation courte et ciblée t’aide à faire les deux.",
    brief: "Relis l’offre, renseigne-toi sur l’activité de l’entreprise et prépare deux exemples concrets tirés de tes études ou expériences. Prévois aussi quelques questions sur les missions, l’équipe, le tutorat et les prochaines étapes. L’entretien est un échange : tu peux vérifier que le stage correspond à ton cursus et à tes attentes.",
    sections: [
      ["Comprends le stage avant de préparer tes réponses", "<p>Relis l’offre et note les missions, les dates, les compétences demandées et ce qui n’est pas précisé. Consulte le site de l’entreprise et repère une activité ou un projet que tu peux mentionner sans réciter toute sa page « À propos ».</p>" +
        "<p>Prépare une feuille avec trois colonnes : ce que le stage demande, un exemple qui le prouve chez toi, la question que tu veux poser. Cette préparation fait apparaître les sujets à éclaircir et t’évite d’improviser toute la rencontre.</p>" +
        "<p>Regarde aussi si l’entreprise a une fiche dans <a href='/entreprises'>l’annuaire de Stagavis</a>, ou lis <a href='/experiences'>les témoignages de stage</a> du même métier : les étudiants y racontent leurs missions et leur recrutement. C’est une bonne source de questions précises.</p>"],
      ["Présente ton parcours en quelques phrases", "<p>Tu peux structurer ta présentation ainsi : ta formation, le type de stage que tu cherches, une expérience ou un projet pertinent, puis ce que tu voudrais apprendre. Vise une minute environ et garde un ton naturel. Il ne s’agit pas de réciter ton CV, mais d’ouvrir la discussion.</p>" +
        "<p>Si tu n’as pas encore travaillé dans ce domaine, parle d’un cours, d’un projet, d’un job ou d’une activité où tu as utilisé une compétence liée aux missions. Explique ta contribution personnelle et ce que tu en as appris. France Travail recommande de préparer des exemples concrets plutôt que des affirmations générales.</p>"],
      ["Prépare des réponses avec un exemple réel", "<p>On peut te demander pourquoi tu as choisi cette formation, ce qui t’intéresse dans l’entreprise, comment tu t’organises en équipe ou comment tu réagis face à un problème. Prépare deux ou trois situations réelles : le contexte, ce que tu as fait, le résultat ou la leçon retenue.</p>" +
        "<p>Si tu ne connais pas une réponse, dis-le simplement et explique comment tu chercherais. N’invente pas une compétence ou un niveau de langue : les questions de suivi rendent vite une réponse fragile.</p>"],
      ["Quelles questions poser en entretien de stage ?", `<p>Prépare cinq ou six questions qui t’aident à comprendre le stage, et pose celles qui restent sans réponse à la fin. France Travail recommande notamment de demander quelles seront les responsabilités, comment l’équipe s’organise et quelles sont les prochaines étapes du recrutement (${srcInterview}).</p>` +
        "<p><b>Sur les missions</b></p><ul><li>Quelles seront mes missions principales pendant les premières semaines ?</li><li>Sur quel projet l’équipe travaille-t-elle en ce moment ?</li><li>Quel résultat attendez-vous à la fin du stage ?</li><li>Quelle part du travail se fait en autonomie ?</li></ul>" +
        "<p><b>Sur l’équipe et le tuteur</b></p><ul><li>Qui sera mon tuteur et à quelle fréquence ferons-nous le point ?</li><li>Avec quelles personnes vais-je travailler au quotidien ?</li><li>Avez-vous déjà accueilli des stagiaires sur ce poste ? Qu’ont-ils fait ensuite ?</li><li>Comment se passe la première semaine ?</li></ul>" +
        "<p><b>Sur l’entreprise</b></p><ul><li>Quels sont les objectifs du service cette année ?</li><li>Quels outils et logiciels utilisez-vous ?</li><li>Qu’est-ce qui vous plaît dans votre travail ici ?</li></ul>" +
        "<p><b>Sur l’organisation</b></p><ul><li>Quels sont les horaires et le lieu de travail ? Le télétravail est-il possible ?</li><li>Quelle est la gratification prévue ? Y a-t-il des titres-restaurant ou une aide au transport ?</li><li>Puis-je m’absenter pour mes examens, dont voici les dates ?</li><li>Qui s’occupe de la convention de stage chez vous ?</li></ul>" +
        "<p><b>Sur la suite</b></p><ul><li>Quelles sont les prochaines étapes et quand puis-je espérer une réponse ?</li><li>Y a-t-il un point de ma candidature que vous aimeriez que je précise ?</li><li>Une embauche ou une alternance est-elle parfois proposée après le stage ?</li></ul>" +
        "<p><b>À éviter</b> : une question dont la réponse est écrite dans l’offre ou sur la première page du site, et une série de questions qui ne portent que sur les horaires et les jours de repos.</p>" +
        "<p>Tu n’as pas besoin de toutes les poser. Choisis celles auxquelles l’offre et l’échange n’ont pas déjà répondu. Les questions pratiques font partie de ta décision ; tu peux les poser avec simplicité.</p>"],
      ["Les questions que le recruteur pose souvent", `<p>Derrière chaque question, il y a une chose que le recruteur veut vérifier. Réponds à celle-là, avec un exemple.</p>
<div class="gtable"><table><caption>Questions fréquentes en entretien de stage</caption><thead><tr><th scope="col">Question</th><th scope="col">Ce qu’il veut savoir</th><th scope="col">Ta réponse</th></tr></thead><tbody>
<tr><th scope="row">Parle-moi de toi</th><td>Si ton parcours colle au stage</td><td>Études, une expérience, ce que tu cherches : une minute</td></tr>
<tr><th scope="row">Pourquoi nous ?</th><td>Si tu t’es renseigné</td><td>Un produit, un projet ou un client précis, et ton lien avec lui</td></tr>
<tr><th scope="row">Tes qualités ?</th><td>Si tu te connais</td><td>Une seule, prouvée par une situation réelle</td></tr>
<tr><th scope="row">Un défaut ?</th><td>Si tu es honnête</td><td>Un vrai point à améliorer, et ce que tu fais déjà pour ça</td></tr>
<tr><th scope="row">Et après tes études ?</th><td>Si le stage a du sens pour toi</td><td>Une direction, même provisoire, reliée aux missions</td></tr>
<tr><th scope="row">Quand es-tu libre ?</th><td>Si le calendrier est possible</td><td>Tes dates exactes, tes examens, et la convention de ton école</td></tr>
</tbody></table></div>
<p>L’entretien se passe en anglais ? Des réponses prêtes à adapter sont dans <a href="/guides/entretien-stage-en-anglais">le guide de l’entretien en anglais</a>.</p>`],
      ["Prépare le format et la logistique", "<p>Pour un entretien en présentiel, vérifie l’adresse, le trajet et le nom de la personne à demander. Pour une visio, teste le lien, le son et la caméra, puis choisis un endroit calme avec une connexion stable. Garde l’offre, ton CV et tes notes à portée de main.</p>" +
        "<p>Connecte-toi quelques minutes avant, mais pas très longtemps à l’avance si tu es dans une salle d’attente virtuelle. Si un imprévu t’empêche d’être présent, préviens dès que possible et propose un autre créneau.</p>"],
      ["Après l’entretien : note les suites", "<p>Juste après, écris les missions évoquées, les réponses à tes questions, les points à vérifier avec ton école et la date annoncée pour un retour. Si tu en as envie, envoie un message de remerciement court qui rappelle un sujet concret de l’échange.</p>" +
        "<p>Si tu n’as pas de nouvelles à la date prévue, relance poliment en rappelant la date de l’entretien et le stage concerné. La méthode de relance est détaillée dans le <a href='/guides/candidature-spontanee'>guide de candidature spontanée</a>. Pour l’entretien comme pour le CV, pars d’éléments vrais et précis.</p>"]
    ],
    after: cta,
    faq: [
      ["Comment se présenter en entretien pour un stage ?", "Présente ta formation, le stage recherché, une expérience ou un projet utile aux missions, puis ce que tu veux apprendre. Une minute de présentation claire suffit pour démarrer la discussion."],
      ["Quelle question poser à un recruteur pour faire bonne impression ?", "Une question qui montre que tu as lu l’offre et le site : « Vous avez lancé tel projet cette année, est-ce que le stagiaire y participe ? » Une question précise sur les missions vaut mieux qu’une formule toute faite. Écoute la réponse et rebondis dessus : l’entretien devient une vraie discussion."],
      ["Quelles questions poser à la fin d’un entretien de stage ?", "Demande ce que tu feras concrètement, qui sera ton tuteur, comment l’équipe s’organise et quelles sont les prochaines étapes. Tu peux aussi clarifier les dates, horaires et conditions pratiques qui ne figurent pas dans l’offre."],
      ["Que répondre si l’on n’a aucune expérience ?", "Choisis un exemple réel de tes études, d’un job, d’une association ou d’un projet personnel. Décris le contexte, ta contribution et ce que tu as appris. Ne prétends pas avoir déjà fait une mission que tu n’as pas réalisée."],
      ["Faut-il envoyer un message après l’entretien ?", "Ce n’est pas obligatoire. Un remerciement bref peut rappeler ton intérêt et un point concret discuté. Si le recruteur a annoncé une date de réponse, attends ce délai avant de relancer."],
      ["Comment préparer un entretien de stage en visio ?", "Teste le lien, le son et la caméra, choisis un endroit calme et garde l’offre ainsi que tes notes à portée de main. Prévois un numéro de téléphone à utiliser si la connexion coupe."]
    ]
  };

  const srcModele = ext("https://www.enseignementsup-recherche.gouv.fr/sites/default/files/2022-10/mod-le-de-la-convention-de-stage-et-notice-24535.docx", "modèle officiel de convention de stage et sa notice (fichier Word du ministère de l’Enseignement supérieur)");
  const srcConvSP = ext("https://www.service-public.gouv.fr/particuliers/vosdroits/F16734", "Service-Public, stage d’un étudiant (fiche vérifiée le 1er janvier 2026)");
  const g9 = {
    slug: "convention-de-stage",
    cat: "organiser-son-stage",
    short: "Convention de stage",
    photo: "guide-convention",
    published: "2026-12-17",
    modified: "2026-12-26",
    author: { name: "Yohanin Thirion", role: "cofondateur de Stagavis" },
    title: "Convention de stage : modèle, mentions, signatures | Stagavis",
    h1: "Convention de stage : qui la fait, qui la signe et ce qu’elle doit contenir",
    description: "Convention de stage : comment la demander, le modèle officiel, les 15 mentions obligatoires, les 5 signatures et les points à vérifier avant de commencer.",
    lead: "Tu as reçu un accord pour ton stage ? La convention vient ensuite. Elle fixe les missions, les dates et les conditions du stage : lance les démarches tôt et garde une version complète signée avant de commencer.",
    brief: "La convention de stage est obligatoire pour tout stage étudiant en France, même court ou non payé. Ton école fournit le modèle, tu le fais compléter par l’entreprise, puis cinq parties le signent avant le premier jour : toi, l’entreprise, ton établissement, ton enseignant référent et ton tuteur. Elle fixe les missions, les dates, les horaires, la gratification, les congés et l’assurance. Un même stage ne peut pas dépasser six mois, soit 924 heures de présence, par entreprise et par année d’enseignement.",
    sections: [
      ["Comment obtenir une convention de stage ?", "<p>Demande-la à ton école, pas à l’entreprise : c’est ton établissement de formation qui la fournit. La démarche tient en quatre étapes.</p>" +
        "<ol><li><b>Obtiens l’accord de l’entreprise</b> par écrit : un mail avec les dates et les missions suffit.</li><li><b>Fais ta demande de convention</b> au service des stages, ou sur la plateforme en ligne de ton école.</li><li><b>Fais compléter le document</b> par l’entreprise : ses informations, ton tuteur, tes missions, la gratification.</li><li><b>Récupère toutes les signatures</b> avant le premier jour.</li></ol>" +
        "<p>La convention est le document qui encadre le stage entre toi, l’organisme d’accueil et ton établissement de formation. Ton école fournit le modèle et la procédure à suivre ; demande-les dès que tu as un accord, même si toutes les informations ne sont pas encore réunies.</p>" +
        `<p>Service-Public rappelle que la convention est obligatoire et qu’elle doit être signée avant le début du stage. Le ${srcStageGuide} précise aussi que l’établissement fournit le document et que l’étudiant le fait compléter par l’organisme d’accueil.</p>` +
        "<p>Ne réserve pas le dernier jour pour la faire signer : les validations pédagogiques, les informations de l’entreprise et les signatures peuvent prendre du temps. Si l’entreprise utilise son propre modèle, demande à ton école de vérifier qu’il convient avant de le remplir.</p>"],
      ["Où trouver un modèle de convention de stage ?", `<p>Utilise d’abord celui de ton école : beaucoup d’établissements ont leur propre document ou une plateforme en ligne, et ils peuvent refuser un autre format. Demande au service des stages le lien et le délai de traitement.</p>
<p>Si tu veux comprendre à quoi ressemble une convention avant de la recevoir, ou si une entreprise en demande un exemple, le ministère publie un ${srcModele}. Il sert de base à de nombreuses écoles.</p>
<p>Tu n’es plus inscrit nulle part ? Aucun modèle téléchargé ne remplacera la signature d’un établissement : lis <a href="/guides/convention-de-stage-sans-ecole">convention de stage sans école, les vraies solutions</a>.</p>`],
      ["Réunis les informations avant de remplir le dossier", "<p>Demande à l’entreprise les informations administratives et le nom du tuteur. Prépare aussi ton propre calendrier, les missions proposées et les coordonnées de l’enseignant référent si ton établissement te les a communiquées.</p>" +
        "<ul><li>Identité et coordonnées de l’organisme d’accueil ;</li><li>nom du représentant de l’organisme et de la personne qui sera ton tuteur ;</li><li>dates, durée hebdomadaire et lieu du stage ;</li><li>missions confiées et compétences que tu dois acquérir ;</li><li>montant et modalités de gratification, ainsi que les avantages prévus ;</li><li>protection sociale, assurances et modalités d’encadrement.</li></ul>" +
        `<p>Le Code de l’éducation détaille les mentions à faire figurer dans la convention, notamment les missions, les dates, les horaires, la gratification, l’encadrement et les avantages éventuels (${srcConventionLaw}). La liste dépend de ta situation : suis le modèle et les consignes de ton établissement.</p>`],
      ["Les mentions obligatoires d’une convention de stage", `<p>Quinze informations doivent figurer dans la convention (${srcConvSP}). Coche-les une par une avant de signer :</p>
<ol>
<li>l’intitulé de ta formation et son volume horaire ;</li>
<li>les compétences à acquérir pendant le stage ;</li>
<li>les activités qui te sont confiées ;</li>
<li>les noms de l’enseignant référent et du tuteur ;</li>
<li>les dates de début et de fin, et la durée maximale de présence par semaine ;</li>
<li>ta durée de présence effective par semaine ;</li>
<li>les conditions pour t’absenter, congés compris (voir <a href="/guides/conges-stagiaire">les congés du stagiaire</a>) ;</li>
<li>le taux horaire de la gratification et la façon dont elle est versée ;</li>
<li>la manière dont tu es encadré et suivi ;</li>
<li>les avantages : repas, hébergement, remboursement de frais ;</li>
<li>ta protection sociale, surtout en cas d’accident, et ton assurance responsabilité civile si elle est demandée ;</li>
<li>les conditions pour suspendre ou arrêter le stage ;</li>
<li>la façon dont le stage est validé s’il est interrompu ;</li>
<li>les règles de l’entreprise qui s’appliquent à toi ;</li>
<li>les conditions de remise de l’attestation de stage.</li>
</ol>`],
      ["Vérifie les missions, les dates et les conditions", "<p>Avant de signer, compare la convention avec ce qui a été convenu à l’entretien. Le titre du stage ne suffit pas : lis la description des missions, les dates et les horaires. Demande une correction si la convention indique un autre lieu, un autre tuteur ou une autre durée.</p>" +
        "<ul><li><b>Missions</b> : comprends ce que tu feras et les compétences visées.</li><li><b>Calendrier</b> : vérifie les dates de début et de fin, les horaires et les éventuelles périodes de fermeture.</li><li><b>Encadrement</b> : identifie le tuteur dans l’organisme et l’enseignant référent.</li><li><b>Gratification et avantages</b> : compare les montants et modalités avec l’accord reçu ; pour les règles applicables en France, lis aussi le <a href='/guides/gratification-de-stage'>guide sur la gratification</a>.</li><li><b>Assurance</b> : demande à ton établissement et à ton assureur ce qui doit être déclaré ; le <a href='/guides/assurance-stage-a-l-etranger'>guide assurance à l’étranger</a> détaille les vérifications pour un départ.</li></ul>"],
      ["Qui signe la convention de stage ?", `<p>Cinq parties signent la convention (${srcConvSP}) :</p>
<ul>
<li><b>toi</b>, ou ton représentant légal si tu es mineur ;</li>
<li><b>l’organisme d’accueil</b> : entreprise, association, administration ;</li>
<li><b>ton établissement</b> ;</li>
<li><b>ton enseignant référent</b>, dans ton école ;</li>
<li><b>ton tuteur</b>, dans l’entreprise.</li>
</ul>
<p>Demande dès le début si la signature électronique est acceptée, et qui signe en dernier : c’est souvent là que le document s’arrête pendant les vacances.</p>`],
      ["Durée maximale et délai entre deux stages", `<p>Un stage dure six mois au plus par entreprise et par année d’enseignement. Le calcul se fait en heures de présence : 7 heures comptent pour un jour, 22 jours pour un mois, donc 924 heures au maximum (${srcConvSP}).</p>
<p>L’entreprise doit aussi laisser passer un délai entre deux stagiaires sur le même poste : un tiers de la durée du stage précédent. Après un stage de six mois, elle attend donc deux mois. Ce délai ne s’applique pas si le stagiaire précédent est parti de lui-même.</p>`],
      ["Attends les signatures avant le premier jour", "<p>En France, toutes les signatures demandées doivent être réunies avant le début du stage. Le circuit peut varier selon les écoles : certaines valident d’abord les missions, d’autres utilisent une plateforme pour faire circuler le document. Demande au service des stages quel ordre suivre et comment tu recevras la version finale.</p>" +
        "<p>Conserve le PDF signé et vérifie qu’il s’ouvre. Garde-le accessible pendant le stage : tu pourras y retrouver les coordonnées des référents, les dates et les conditions convenues. Si la date de début approche sans convention complète, écris à ton école et à l’entreprise plutôt que de commencer sans validation.</p>"],
      ["Si quelque chose change, contacte ton école", `<p>Un report de dates, un changement de missions, de lieu ou de durée peut nécessiter un avenant ou une nouvelle validation. Préviens ton enseignant référent et le service des stages avant d’appliquer le changement. Le Code de l’éducation prévoit que la convention peut faire l’objet d’avenants dans certaines situations ; suis la procédure de ton établissement (${srcConventionLaw}). Pour arrêter le stage avant la fin, la marche à suivre est dans <a href="/guides/rompre-convention-de-stage">rompre une convention de stage</a>.</p>` +
        `<p>Si tu rencontres une difficulté pendant le stage, contacte ton tuteur et ton enseignant référent. Le guide du ministère rappelle leur rôle dans le suivi et le bon déroulement du stage (${srcStageGuide}).</p>`],
      ["Pour un stage à l’étranger, vérifie le cadre local", `<p>Une convention française ne décrit pas à elle seule toutes les règles d’un stage dans un autre pays. Demande à ton établissement quelles exigences locales et quelles démarches de séjour s’appliquent, et vérifie que l’organisme d’accueil accepte le modèle proposé. Le ministère indique qu’une fiche sur les droits et devoirs du stagiaire dans le pays d’accueil doit être jointe à la convention pour un stage à l’étranger (${srcStageGuide}).</p>` +
        "<p>Les règles de gratification, d’assurance et de visa varient selon le pays et le statut de la structure. Pour préparer le départ, retrouve aussi les <a href='/guides/stage-a-l-etranger'>repères sur le stage à l’étranger</a>, le <a href='/guides/logement-stage-a-l-etranger'>logement</a> et les <a href='/guides/aides-financieres-stage-etranger'>aides financières</a>.</p>"]
    ],
    after: cta,
    faq: [
      ["La convention de stage est-elle obligatoire ?", "Pour un stage étudiant en France, oui : la convention encadre les engagements du stagiaire, de l’établissement et de l’organisme d’accueil. Pour un stage à l’étranger, demande à ton établissement quelle convention et quelles annexes s’appliquent."],
      ["Peut-on commencer un stage avant d’avoir la convention signée ?", "Non pour un stage étudiant régi par le cadre français : la convention doit être signée avant le début. Si les signatures tardent, contacte l’établissement et l’entreprise pour convenir d’une date compatible."],
      ["Qui fournit la convention de stage ?", "Ton établissement de formation fournit le modèle et t’indique le circuit de validation. Tu le fais compléter avec l’organisme d’accueil, puis les personnes désignées le valident et le signent selon la procédure de l’école."],
      ["Qui doit signer la convention de stage ?", "Cinq parties : le stagiaire (ou son représentant légal s’il est mineur), l’organisme d’accueil, l’établissement d’enseignement, l’enseignant référent et le tuteur de stage. Toutes les signatures doivent être réunies avant le premier jour. Demande à ton école dans quel ordre faire circuler le document."],
      ["Quelle est la durée maximale d’un stage ?", "Six mois par organisme d’accueil et par année d’enseignement, soit 924 heures de présence. Sept heures comptent pour un jour et 22 jours pour un mois. Un avenant peut prolonger le stage, à condition de ne pas dépasser cette limite et d’avoir l’accord de tous les signataires."],
      ["Que faut-il vérifier dans la convention ?", "Vérifie les missions, les compétences visées, les dates, les horaires, le lieu, les référents, la gratification et les avantages, ainsi que les informations d’assurance et d’encadrement demandées par ton établissement."],
      ["Que faire si les dates ou les missions changent ?", "Préviens ton enseignant référent, le service des stages et l’organisme d’accueil avant le changement. Ton école te dira s’il faut un avenant ou une nouvelle validation."],
      ["Une convention française suffit-elle pour un stage à l’étranger ?", "Pas toujours. L’organisme d’accueil peut demander un modèle adapté et les règles locales s’appliquent. Ton établissement doit t’indiquer les annexes, les démarches de séjour et les validations nécessaires avant le départ."]
    ]
  };


  // ---------- Relancer une candidature de stage ----------
  const relQ = X.filter((x) => /relan|insist|appeler directement/i.test(x.advice || ""));
  const relN = X.filter((x) => /relan|insist|appeler directement/i.test(`${x.advice || ""} ${x.recruitment || ""}`)).length;
  const ibanAvis = X.find((x) => x.author_display === "Iban" && /minella/i.test(x.company || ""));
  const srcFTRelance = ext("https://www.francetravail.fr/candidat/vos-recherches/bien-vous-organiser/relancer-recherche-emploi.html", "France Travail, relancer sa recherche d’emploi (page consultée le 18 décembre 2026)");
  const srcFTApres = ext("https://www.francetravail.fr/candidat/vos-recherches/preparer-votre-candidature/entretien/comment-bien-gerer-lapres-entret.html", "France Travail, bien gérer l’après-entretien (page consultée le 18 décembre 2026)");
  const srcLBB = ext("https://labonneboite.francetravail.fr/public/questions-frequentes/les-etapes-de-la-candidature-spontanee", "La Bonne Boîte de France Travail, les étapes de la candidature spontanée (page consultée le 18 décembre 2026)");

  const g10 = {
    slug: "relancer-candidature-stage",
    cat: "candidater",
    short: "Relancer une candidature",
    photo: "guide-relance",
    author: { name: "Iban Saint Pierre", role: "cofondateur de Stagavis" },
    published: "2026-12-18",
    modified: "2026-12-23",
    title: "Mail de relance de stage : 4 exemples et les délais | Stagavis",
    h1: "Mail de relance pour un stage : quand l’envoyer, et 4 exemples à copier",
    description: "Candidature de stage sans réponse ? 4 exemples de mail de relance à copier (offre, candidature spontanée, après un entretien) et le bon délai.",
    lead: `Mon stage en Irlande, je l’ai décroché à force de relancer : quelques mails, et ça a marché. Une candidature sans réponse n’est pas un non. Voici quand relancer, par quel canal, et quoi écrire.`,
    brief: `Relance une candidature de stage restée sans réponse au bout de 8 à 10 jours, par un mail court envoyé à la suite du premier : c’est le délai conseillé par France Travail, qui recommande même un peu plus pour un stage. Après un entretien, remercie sous 2 ou 3 jours, puis relance une dizaine de jours plus tard si aucune date n’a été donnée. Deux relances suffisent : au-delà, passe à la suite.${relN ? ` Sur Stagavis, ${plural(relN, "témoignage cite", "témoignages citent")} la relance ou l’insistance dans le récit du recrutement ou le conseil laissé.` : ""}`,
    sections: [
      ["Faut-il relancer une candidature de stage ?", `<p>Oui. Un silence est rarement un refus : ton mail a pu arriver un jour chargé, partir dans les indésirables ou attendre la personne qui décide. Une relance polie remet ta candidature sous ses yeux et montre que ce stage compte pour toi.</p>
${story("iban", "Iban", `<p>« En Irlande, j’ai trouvé ma place dans un hôtel familial de Clonmel${ibanAvis ? `, où j’étais ${esc(String(ibanAvis.role || "serveur").toLowerCase())}` : ""}. D’abord par le bouche-à-oreille, puis à force de relancer. Dans <a href="/entreprises/hotel-minella">mon avis sur l’Hotel Minella</a>, j’ai tout résumé en une phrase : quelques mails de relance, et ça a marché. »</p>`)}
${relQ.length ? `<p>On n’est pas les seuls à le dire. Dans les témoignages publiés sur Stagavis, plusieurs étudiants conseillent de relancer ou d’insister :</p>
${relQ.slice(0, 4).map(quote).join("")}` : ""}`],
      ["Quand relancer : les bons délais", `<p>Compte 8 à 10 jours après l’envoi avant la première relance. France Travail conseille ce délai, sauf urgence signalée par le recruteur, et un délai un peu plus long pour un stage ou une alternance (${srcFTRelance}).</p>
<ol class="gtime">
<li><b>Le jour de l’envoi</b><span>Note l’entreprise, la personne, la date et le lien de l’annonce dans ton tableau de suivi.</span></li>
<li><b>8 à 10 jours après</b><span>Première relance, par un mail court envoyé en réponse au premier, pour garder l’historique.</span></li>
<li><b>Candidature spontanée</b><span>Après huit jours sans réponse, tu peux aussi appeler : La Bonne Boîte de France Travail le suggère, sans être trop insistant (${srcLBB}).</span></li>
<li><b>Une semaine après la relance</b><span>Deuxième et dernière relance, par mail ou par téléphone.</span></li>
<li><b>Ensuite</b><span>Passe à la suite, et note de réécrire dans quelques mois avec de nouvelles dates.</span></li>
</ol>
<p>Si l’annonce donne une date limite ou un délai de réponse, attends cette date, puis laisse passer deux ou trois jours. Envoie ta relance un matin de semaine : elle a plus de chances d’être lue dans la journée.</p>`],
      ["Combien de fois relancer une entreprise ?", `<p>Deux fois, pas plus. Une première relance après 8 à 10 jours, une seconde une semaine plus tard. Au-delà, tu risques de lasser la personne que tu veux convaincre.</p>
<p>Pour ne rien oublier quand tu envoies tes candidatures par vagues, tiens un tableau simple, sur papier ou dans un tableur :</p>
<ul>
<li><b>Entreprise et personne</b> : le nom, le poste, l’adresse ou le profil LinkedIn.</li>
<li><b>Dates</b> : envoi, première relance, seconde relance.</li>
<li><b>Réponse</b> : oui, non, entretien, ou silence.</li>
<li><b>Prochaine étape</b> : la date de la prochaine action, pour savoir chaque matin qui relancer.</li>
</ul>
${fig("guide-relance-suivi", "Un carnet ou un tableur suffit : une ligne par entreprise, et la date de la prochaine relance.")}`],
      ["Relancer par mail, par téléphone, sur LinkedIn ou sur place ?", `<p>Le mail reste le bon réflexe : France Travail le juge le plus adapté dans la majorité des cas, et conseille le téléphone si tu as déjà parlé à la personne ou si le recrutement est urgent (${srcFTRelance}).</p>
<ul>
<li><b>Le mail</b> : réponds à ton premier envoi, pour que la personne retrouve ton CV en un clic.</li>
<li><b>Le téléphone</b> : demande la personne à qui tu as écrit, présente-toi en une phrase et demande où en est ta candidature. Prépare deux lignes avant d’appeler.</li>
<li><b>LinkedIn</b> : un message court à la personne qui recrute, si tu n’as pas d’adresse mail. Évite ses réseaux personnels (Instagram, Facebook).</li>
<li><b>Sur place</b> : dans le commerce et l’hôtellerie, se présenter avec son CV est apprécié, d’après La Bonne Boîte (${srcLBB}).</li>
</ul>
${relQ.filter((x) => /appel/i.test(x.advice)).slice(0, 1).map(quote).join("")}`],
      ["Que dire dans un mail de relance de stage", `<p>Un mail de relance tient en cinq à huit lignes : un rappel de ta candidature, un élément nouveau et une question facile à laquelle répondre.</p>
<ol>
<li><b>L’objet</b> : garde « Re : » et l’objet de ton premier mail. Sinon : « Candidature stage [domaine] – [dates] – [Prénom Nom] ».</li>
<li><b>Le rappel</b> : le stage visé, tes dates et le jour de ton premier envoi, en une phrase.</li>
<li><b>L’élément nouveau</b> : un projet terminé, une date de début plus souple, une idée sur leur actualité. C’est ce qui fait qu’une relance ne ressemble pas à la précédente.</li>
<li><b>La question</b> : « Ma candidature est-elle toujours à l’étude ? » ou une proposition d’échange de dix minutes.</li>
<li><b>La pièce jointe</b> : remets ton CV, avec un nom de fichier clair (voir <a href="/guides/cv-stage-etudiant">le guide du CV de stage</a>).</li>
</ol>
<p>Relis le prénom de la personne et le nom de l’entreprise. Une erreur sur l’un des deux suffit à faire passer ta relance pour un copier-coller.</p>`],
      ["4 modèles de mail de relance pour un stage", `<p>Ces modèles sont des bases : remplace chaque [crochet] et ajoute une phrase qui ne vaut que pour cette entreprise.</p>
<p><b>1. Après une candidature à une offre de stage</b></p>
<div class="template"><p><b>Objet :</b> Re : Candidature au stage [intitulé de l’offre]</p>
<p>Bonjour [Prénom],</p>
<p>Je me permets de revenir vers vous au sujet de ma candidature au stage [intitulé], envoyée le [date]. Je suis disponible du [date] au [date], et ce poste correspond exactement à ce que je veux apprendre en [domaine].</p>
<p>Depuis mon envoi, [élément nouveau : projet terminé, nouvelle compétence…]. Ma candidature est-elle toujours à l’étude ?</p>
<p>Bonne journée,</p>
<p>[Prénom Nom] · [téléphone]</p></div>
<p><b>2. Après une candidature spontanée</b> (voir aussi <a href="/guides/candidature-spontanee">le guide de la candidature spontanée</a>)</p>
<div class="template"><p><b>Objet :</b> Re : Stage [domaine] de [durée] à partir de [mois]</p>
<p>Bonjour [Prénom],</p>
<p>Je reviens vers vous au sujet de ma proposition de stage de [durée] à partir de [mois], envoyée le [date]. [Une phrase sur leur actualité ou un projet de l’entreprise] m’a donné encore plus envie de rejoindre votre équipe.</p>
<p>Auriez-vous dix minutes cette semaine ou la suivante pour en parler ?</p>
<p>Bonne journée,</p>
<p>[Prénom Nom] · [téléphone]</p></div>
<p><b>3. Après un entretien</b> : France Travail conseille un message de remerciement 2 ou 3 jours après l’entretien, puis, si aucune date n’a été donnée, d’attendre une dizaine de jours avant de relancer (${srcFTApres}).</p>
<div class="template"><p><b>Objet :</b> Merci pour notre échange – stage [intitulé]</p>
<p>Bonjour [Prénom],</p>
<p>Merci pour notre entretien de [jour]. Ce que vous m’avez dit sur [mission ou projet évoqué] me conforte dans mon envie de faire ce stage chez [entreprise].</p>
<p>Je reste disponible si vous avez besoin d’un document ou d’une précision.</p>
<p>Bonne journée,</p>
<p>[Prénom Nom]</p></div>
<p>D’autres versions (stage accepté, fin de stage, refus poli) sont dans <a href="/guides/mail-de-remerciement-stage">les exemples de mail de remerciement</a>.</p>
<p><b>4. La dernière relance</b>, qui laisse la porte ouverte :</p>
<div class="template"><p><b>Objet :</b> Re : Candidature stage [domaine] – [dates]</p>
<p>Bonjour [Prénom],</p>
<p>Je me permets une dernière relance au sujet de ma candidature pour un stage à partir de [mois]. Si le moment n’est pas le bon, je comprends tout à fait : je serais heureux de vous réécrire pour une prochaine période.</p>
<p>Belle journée,</p>
<p>[Prénom Nom]</p></div>
<p><b>Au téléphone</b>, deux phrases suffisent :</p>
<div class="template"><p>« Bonjour, je suis [Prénom Nom]. Je vous ai envoyé le [date] ma candidature pour un stage de [durée] en [domaine] : je voulais savoir si elle était toujours à l’étude, et si je pouvais vous apporter une précision. »</p></div>`],
      ["Relancer une candidature de stage à l’étranger", `<p>La méthode est la même, avec trois réflexes en plus : la langue, l’heure et le délai.</p>
${story("yohanin", "Yohanin", `<p>« Mon stage, je voulais le faire en Thaïlande, et le chercher depuis la France a été bien plus dur que prévu, avec le décalage horaire en plus. J’ai envoyé beaucoup de CV, un peu à tâtons, et la plupart ne m’ont jamais répondu. Ma place, je l’ai eue en candidature spontanée dans une start-up française de Bangkok : un premier échange sur WhatsApp, puis un entretien en visio. »</p>`)}
<ul>
<li><b>Relance dans la langue de l’entreprise</b>, celle de ta première candidature.</li>
<li><b>Programme l’envoi</b> pour le début de leur journée de travail : la plupart des messageries permettent de choisir l’heure d’envoi.</li>
<li><b>Reste sur le canal que l’entreprise utilise</b> : si elle t’a répondu sur WhatsApp ou sur LinkedIn, continue là.</li>
<li><b>Relance plus tôt dans ta recherche</b> : hors de France, il faut ajouter le temps de la convention et parfois du visa. Le <a href="/guides/stage-a-l-etranger">guide du stage à l’étranger</a> détaille ce calendrier.</li>
</ul>
<p>Pour savoir comment les étudiants ont été recrutés dans un pays, lis les témoignages de <a href="/destinations/irlande">stage en Irlande</a>, de <a href="/destinations/thailande">stage en Thaïlande</a> ou des <a href="/destinations">autres destinations</a>.</p>`],
      ["Les erreurs qui font perdre une place", `<p>Une relance doit donner envie de te répondre. Ces erreurs produisent l’effet inverse :</p>
<ul>
<li><b>Le reproche</b> : « Je n’ai toujours pas eu de réponse » met la personne en faute. Préfère « Je reviens vers vous ».</li>
<li><b>Le même mail pour tout le monde</b> : sans un mot sur l’entreprise, ta relance ressemble à un envoi en masse.</li>
<li><b>Trop de relances</b> : une par semaine au maximum, et deux en tout.</li>
<li><b>La mauvaise personne</b> : une adresse générale lue par personne. Cherche un nom (voir <a href="/guides/candidature-spontanee">comment trouver la bonne personne</a>).</li>
<li><b>Un nouveau fil de discussion</b> : ton premier mail et ton CV ne sont plus sous les yeux de la personne.</li>
<li><b>La pièce jointe oubliée</b> ou un fichier nommé « CV_final_v3.pdf ».</li>
</ul>`],
      ["Après un refus ou sans réponse : la suite", `<p>Réponds toujours à un refus, en trois lignes : remercie, demande un retour en une phrase, et propose de rester en contact. Une entreprise qui t’a dit non pour mars peut te dire oui pour septembre, ou pour une alternance.</p>
<p>Sans réponse après deux relances, passe à la suite sans regret, et continue d’envoyer tes candidatures par vagues. Pour trouver de nouvelles pistes :</p>
<ul>
<li><a href="/entreprises">l’annuaire des entreprises qui prennent des stagiaires</a>, avec le site ou la page carrières de chacune ;</li>
<li><a href="/offres">les offres de stage du moment</a>, avec les conseils des anciens sous chaque offre ;</li>
<li><a href="/guides/preparer-entretien-stage">le guide pour préparer ton entretien de stage</a>, pour le jour où la relance marche.</li>
</ul>
<p>Et quand tu auras décroché ta place, <a href="/partager">raconte ton stage</a> : ta façon d’avoir été recruté aidera la promo suivante.</p>`],
    ],
    after: cta,
    faq: [
      ["Au bout de combien de temps relancer une candidature de stage ?", "Compte 8 à 10 jours après l’envoi. France Travail conseille ce délai, sauf urgence signalée par le recruteur, et même un peu plus pour un stage ou une alternance. Si l’annonce donne une date de réponse, attends cette date puis deux ou trois jours. Pour une candidature spontanée, un appel est possible après huit jours sans réponse."],
      ["Combien de fois peut-on relancer une entreprise pour un stage ?", "Deux fois : une première relance 8 à 10 jours après ta candidature, puis une seconde une semaine plus tard, par mail ou par téléphone. Au-delà, tu risques de lasser la personne. Sans réponse après deux relances, passe à la suite et note de réécrire dans quelques mois avec de nouvelles dates."],
      ["Faut-il relancer par mail ou par téléphone ?", "Par mail dans la plupart des cas, en réponse à ton premier envoi pour garder ton CV dans le fil. Le téléphone est utile si tu as déjà parlé à la personne, si le recrutement est urgent ou pour une candidature spontanée restée sans réponse. Dans le commerce et l’hôtellerie, passer avec ton CV est aussi apprécié."],
      ["Comment relancer après un entretien de stage ?", "Envoie un mail de remerciement 2 ou 3 jours après l’entretien, en citant un point précis de l’échange. Si une date de réponse a été donnée, attends-la puis deux ou trois jours. Sinon, relance une dizaine de jours après l’entretien, avec un mail court qui redit ton intérêt et ta disponibilité."],
      ["Que mettre en objet d’un mail de relance ?", "Garde l’objet de ton premier mail précédé de « Re : », pour que la personne retrouve ta candidature et ton CV. Si tu écris un nouveau mail, indique le stage, tes dates et ton nom : par exemple « Candidature stage marketing – avril à septembre – Léa Martin »."],
      ["Une absence de réponse veut-elle dire non ?", "Pas forcément. Le mail a pu arriver un jour chargé, partir dans les indésirables ou attendre la personne qui décide. C’est pour ça qu’une relance polie est utile. Après deux relances sans réponse, considère que ce n’est pas le moment, et réessaie plus tard avec d’autres dates."],
      ["Comment relancer sans paraître lourd ?", "Reste court, poli et utile : rappelle ta candidature en une phrase, apporte un élément nouveau (un projet, une disponibilité, une idée sur leur actualité) et pose une question simple. Pas de reproche, une relance par semaine au maximum, deux en tout, et toujours à la bonne personne."],
    ],
  };

  // ---------- Lettre de motivation de stage ----------
  const srcFTLettre = ext("https://www.francetravail.fr/candidat/vos-recherches/preparer-votre-candidature/cv-lettre-de-motivation-e-mail/10-astuces-pour-ecrire-votre-let.html", "France Travail, 10 astuces pour écrire ta lettre de motivation (page consultée le 18 décembre 2026)");
  const srcFTMail = ext("https://www.francetravail.fr/candidat/vos-recherches/preparer-votre-candidature/cv-lettre-de-motivation-e-mail/5-astuces-pour-ecrire-un-e-mail.html", "France Travail, écrire un e-mail de motivation (page consultée le 18 décembre 2026)");
  const srcFTIA = ext("https://www.francetravail.fr/candidat/vos-recherches/preparer-votre-candidature/cv-lettre-de-motivation-e-mail/et-si-votre-lettre-de-motivation.html", "France Travail, la lettre de motivation écrite par une IA (page consultée le 18 décembre 2026)");
  const motivQ = X.filter((x) => /valeurs|montrer|motiv/i.test(x.advice || "") && (x.advice || "").length > 40);
  const g11 = {
    slug: "lettre-de-motivation-stage",
    cat: "candidater",
    short: "Lettre de motivation",
    photo: "guide-lettre",
    author: { name: "Yohanin Thirion", role: "cofondateur de Stagavis" },
    published: "2026-12-18",
    modified: "2026-12-18",
    title: "Lettre de motivation de stage : méthode et exemples | Stagavis",
    h1: "Lettre de motivation de stage : la méthode pour en écrire une qui donne envie de te rencontrer",
    description: "Écrire une lettre de motivation de stage en une page : structure vous, moi, nous, exemples à adapter, mail d'accompagnement et erreurs à éviter, même sans expérience.",
    lead: `Quand je cherchais mon stage en Thaïlande, j’envoyais beaucoup de candidatures un peu à tâtons, et la plupart sont restées sans réponse. Une lettre qui pourrait partir chez n’importe qui ne donne envie à personne. Voici comment en écrire une qui parle vraiment de l’entreprise, et de toi.`,
    brief: `Une lettre de motivation de stage tient sur une page et suit trois temps : ce que tu as compris de l’entreprise (vous), ce que tu sais déjà faire (moi), ce que tu feras avec eux pendant le stage (nous). France Travail conseille d’en écrire une nouvelle pour chaque candidature, sans conditionnel ni copie du CV, et de la faire relire. Par mail, le message d’accompagnement tient en dix lignes, avec la lettre et le CV en PDF.${stats.n ? ` Sur Stagavis, ${pct(stats.spontaneous)} % des ${stats.n} témoignages citent une candidature spontanée : là, un mail court remplace souvent la lettre.` : ""}`,
    sections: [
      ["Faut-il encore une lettre de motivation pour un stage ?", `<p>Oui, quand l’offre la demande, et c’est encore souvent le cas pour un stage : elle montre que tu as compris le poste et que tu as choisi cette entreprise. Pour une <a href="/guides/candidature-spontanee">candidature spontanée</a>, un mail court bien écrit suffit souvent ; garde alors la lettre en pièce jointe pour ceux qui la lisent.</p>
${story("yohanin", "Yohanin", `<p>« Pour la Thaïlande, j’ai commencé par envoyer beaucoup de CV, un peu à tâtons, sans savoir quelles entreprises cherchaient vraiment quelqu’un. La plupart ne m’ont jamais répondu. Ma place, je l’ai eue dans une start-up française de Bangkok, en candidature spontanée : un premier échange sur WhatsApp, puis un entretien en visio. »</p>`)}
<p>Ce que j’en retiens : moins de lettres, mais chacune écrite pour une entreprise précise.</p>`],
      ["La structure d’une lettre de motivation de stage : vous, moi, nous", `<p>Une page, trois paragraphes. France Travail résume la structure en « vous, moi et nous », et rappelle que la lettre doit tenir sur une seule page (${srcFTLettre}).</p>
<ol>
<li><b>Vous : l’entreprise.</b> Ce qui t’attire chez elle, avec un fait précis : un produit, un projet, une actualité, une valeur. C’est la partie que la plupart des candidats oublient.</li>
<li><b>Moi : ce que tu sais déjà faire.</b> Deux ou trois preuves tirées de tes cours, de tes projets, d’un job ou d’une association, avec des verbes d’action (j’ai organisé, j’ai réalisé, j’ai géré).</li>
<li><b>Nous : ce que tu feras avec eux.</b> Les missions que tu veux prendre en charge pendant le stage, ce que tu veux apprendre, et ta proposition d’échange.</li>
</ol>
<p>Avant ces trois paragraphes : tes coordonnées, celles de l’entreprise, la date et un objet clair. Après : une formule de politesse courte et ta signature.</p>
${fig("guide-lettre", "Avant d’écrire, note sur une feuille trois faits sur l’entreprise et trois preuves de ce que tu sais faire. Photo : Yen Vu, Unsplash.")}`],
      ["Avant d’écrire : ce qu’il faut savoir sur l’entreprise", `<p>Dix minutes de recherche suffisent pour que ton premier paragraphe ne ressemble à aucun autre.</p>
<ul>
<li><b>Son site et ses réseaux</b> : ce qu’elle vend, à qui, ses dernières actualités.</li>
<li><b>L’offre</b> : les missions et les mots qui reviennent. Reprends-les quand ils te correspondent vraiment.</li>
<li><b>Les avis des anciens stagiaires</b> : sur Stagavis, chaque <a href="/entreprises">fiche entreprise</a> raconte les missions, la façon dont les étudiants ont été recrutés et leurs conseils. De quoi parler du stage avec des faits, pas des suppositions.</li>
</ul>
${motivQ.length ? `<p>Plusieurs étudiants le disent dans leurs conseils : montre que tu as compris l’entreprise et que tu veux apprendre avec elle.</p>${motivQ.slice(0, 2).map(quote).join("")}` : ""}`],
      ["Lettre de motivation de stage sans expérience", `<p>Tu n’as jamais fait de stage ? Tu as quand même des preuves. Cherche ce que tu as fait, pas ce que tu as été.</p>
<ul>
<li><b>Un projet de cours</b> : ton rôle exact, ce que ton groupe a rendu, ce que tu as appris.</li>
<li><b>Un job étudiant</b> : la relation client, la ponctualité, le rush à gérer.</li>
<li><b>Une association, un sport, un bénévolat</b> : une responsabilité, une organisation, un résultat.</li>
<li><b>Une compétence apprise seul</b> : un outil, une langue, un site, une chaîne, avec un exemple concret.</li>
</ul>
<p>Une phrase comme « J’ai organisé le tournoi de mon association : 12 équipes, un budget de 800 € » en dit plus que « Je suis organisé et dynamique ». N’invente rien : on te posera la question en entretien. Pour présenter ces expériences sur ton CV, lis <a href="/guides/cv-stage-etudiant">le guide du CV de stage</a>.</p>`],
      ["Exemple de lettre de motivation pour un stage", `<p>Un exemple pour une offre de stage en marketing, à adapter. Remplace chaque [crochet], et change le premier paragraphe à chaque entreprise.</p>
<div class="template"><p>[Prénom Nom] · [Ville] · [téléphone] · [e-mail]</p>
<p>[Entreprise] · à l’attention de [Prénom Nom, fonction]</p>
<p><b>Objet :</b> Candidature au stage [intitulé de l’offre], [durée] à partir de [mois]</p>
<p>Madame, Monsieur,</p>
<p>[Fait précis sur l’entreprise : un lancement, un projet, une valeur.] C’est ce qui me donne envie de rejoindre votre équipe [nom de l’équipe] pour le stage de [intitulé], de [mois] à [mois].</p>
<p>En [formation] à [école], j’ai [preuve 1 : projet, résultat]. Pendant [job, association], j’ai aussi [preuve 2], ce qui m’a appris à [compétence utile pour le poste].</p>
<p>Pendant ce stage, je souhaite prendre en charge [mission de l’offre] et progresser en [compétence]. Je serais heureux d’en parler avec vous lors d’un entretien, à la date qui vous convient.</p>
<p>Je vous prie d’agréer, Madame, Monsieur, mes salutations distinguées.</p>
<p>[Prénom Nom]</p></div>
<p><b>Pour une candidature spontanée</b>, remplace l’intitulé de l’offre par ce que tu proposes : « un stage de [durée] en [domaine] à partir de [mois] », et propose une ou deux missions précises que tu pourrais prendre en charge.</p>
<p><b>Pour un stage à l’étranger</b>, écris dans la langue de l’entreprise et précise que ton école fournit la convention de stage. Le <a href="/guides/stage-a-l-etranger">guide du stage à l’étranger</a> détaille le reste.</p>`],
      ["Le mail qui accompagne ta lettre", `<p>Le mail est lu avant la lettre : il doit donner envie de l’ouvrir. France Travail conseille de ne pas dépasser dix lignes, de ne pas copier ta lettre dans le mail, et de joindre CV et lettre en PDF avec des noms de fichier clairs (${srcFTMail}).</p>
<div class="template"><p><b>Objet :</b> Candidature stage [domaine] – [dates] – [Prénom Nom]</p>
<p>Bonjour [Prénom],</p>
<p>Je vous adresse ma candidature pour le stage [intitulé], de [mois] à [mois]. [Une phrase sur ce qui t’attire chez eux.]</p>
<p>Vous trouverez ma lettre de motivation et mon CV en pièces jointes. Je suis disponible pour en parler quand vous le souhaitez.</p>
<p>Bonne journée,</p>
<p>[Prénom Nom] · [téléphone]</p></div>
<p>Pas de réponse au bout de 8 à 10 jours ? Relance avec <a href="/guides/relancer-candidature-stage">la méthode et les modèles du guide de la relance</a>.</p>`],
      ["Les erreurs qui font écarter une lettre", `<ul>
<li><b>La lettre passe-partout</b> : si le nom de l’entreprise peut être changé sans rien d’autre, la lettre ne parle pas d’elle. France Travail conseille de repartir d’une page blanche à chaque candidature (${srcFTLettre}).</li>
<li><b>Le CV recopié</b> : la lettre explique pourquoi ton parcours colle à ce stage, elle ne le raconte pas une deuxième fois.</li>
<li><b>Le conditionnel</b> : « je souhaite » plutôt que « je souhaiterais » ; France Travail le déconseille aussi.</li>
<li><b>Les qualités sans preuve</b> : « motivé, dynamique, rigoureux » ne disent rien sans un exemple.</li>
<li><b>Les fautes</b> : relis plusieurs fois et fais relire par quelqu’un d’autre ; le correcteur automatique ne suffit pas.</li>
<li><b>Trop long</b> : au-delà d’une page, la fin n’est pas lue.</li>
</ul>`],
      ["Écrire sa lettre avec une IA : oui, mais", `<p>Une IA peut t’aider à démarrer ou à reformuler, pas à écrire à ta place. France Travail rappelle que les recruteurs, inondés de candidatures, repèrent vite les lettres génériques, et conseille des consignes précises et personnelles (${srcFTIA}).</p>
<ul>
<li>Donne-lui tes vraies preuves (projets, résultats) et ce que tu sais de l’entreprise.</li>
<li>Réécris le résultat avec tes mots : une phrase que tu ne dirais pas à l’oral n’a rien à faire dans ta lettre.</li>
<li>Vérifie chaque fait : une IA peut inventer une actualité de l’entreprise.</li>
</ul>`],
      ["Avant d’envoyer : la liste de contrôle", `<ol>
<li>Le nom de l’entreprise et de la personne sont justes, partout.</li>
<li>Le premier paragraphe parle de cette entreprise, avec un fait précis.</li>
<li>Deux ou trois preuves concrètes, aucune invention.</li>
<li>Tes dates et la durée du stage sont indiquées.</li>
<li>Une page, sans conditionnel, relue par quelqu’un d’autre.</li>
<li>Lettre et CV en PDF, avec des noms clairs (Lettre-Prenom-Nom.pdf).</li>
</ol>
<p>Ensuite, prépare la suite : <a href="/guides/preparer-entretien-stage">le guide de l’entretien de stage</a>, et <a href="/offres">les offres du moment</a> pour trouver où envoyer ta prochaine lettre.</p>`],
    ],
    after: cta,
    faq: [
      ["Comment faire une lettre de motivation pour un stage ?", "Écris une page en trois paragraphes : ce qui t’attire dans l’entreprise, avec un fait précis ; deux ou trois preuves de ce que tu sais faire, tirées de tes cours, projets ou jobs ; ce que tu veux faire et apprendre pendant le stage, avec une proposition d’entretien. Indique tes dates, évite le conditionnel et fais-la relire."],
      ["Quelle longueur pour une lettre de motivation de stage ?", "Une page au maximum, en trois paragraphes courts. France Travail conseille de tenir sur une seule page. Le mail qui l’accompagne est encore plus court : une dizaine de lignes, avec la lettre et le CV en pièces jointes au format PDF."],
      ["Que mettre dans une lettre de motivation quand on n’a pas d’expérience ?", "Des preuves tirées de ce que tu as fait : un projet de cours, un job étudiant, une association, un sport, une compétence apprise seul. Donne ton rôle exact et un résultat (« j’ai organisé un tournoi de 12 équipes ») plutôt qu’une liste de qualités. N’invente rien : tout peut être vérifié en entretien."],
      ["Faut-il une lettre de motivation pour une candidature spontanée ?", "Pas toujours. Un mail court et précis suffit souvent : ta formation, tes dates, ce que tu peux apporter à cette entreprise et ton CV en pièce jointe. Tu peux joindre aussi une lettre, adaptée à l’entreprise, pour ceux qui la lisent. Le guide de la candidature spontanée donne des modèles."],
      ["Lettre de motivation dans le mail ou en pièce jointe ?", "En pièce jointe, au format PDF, avec ton CV. Le corps du mail sert à présenter ta candidature en quelques lignes et à donner envie d’ouvrir les pièces jointes : France Travail conseille de ne pas y copier ta lettre et de ne pas dépasser dix lignes."],
      ["Peut-on écrire sa lettre de motivation avec ChatGPT ?", "Pour démarrer ou reformuler, oui, mais pas pour écrire à ta place. Les recruteurs repèrent vite les lettres génériques. Donne à l’outil tes vraies expériences et ce que tu sais de l’entreprise, puis réécris le texte avec tes mots et vérifie chaque fait."],
      ["Quelle formule de politesse pour une lettre de motivation de stage ?", "Une formule courte et classique suffit : « Je vous prie d’agréer, Madame, Monsieur, mes salutations distinguées. » Si tu connais le nom de la personne, commence par « Madame » ou « Monsieur » suivi de son nom. Dans le mail d’accompagnement, « Bonne journée » ou « Cordialement » convient."],
    ],
  };

  // ---------- Rapport de stage ----------
  const srcAnnuaire = ext("https://annuaire-entreprises.data.gouv.fr/", "l’Annuaire des Entreprises de l’État");
  const srcInpi = ext("https://www.inpi.fr/ressources/propriete-intellectuelle/rechercher-une-entreprise-base-entreprises", "INPI, la base DATA INPI");
  const nMis = X.filter((x) => (x.missions || "").trim().length > 40).length;
  // Fiches entreprise avec des repères sourcés (REPORTS de context.mjs) : ajoutées ici toutes seules.
  const repLinks = (D.companies || []).filter((c) => REPORTS[norm(c.name)]).map((c) => `<a href="/entreprises/${c.slug}#rapport-de-stage">rapport de stage ${esc(c.name)}</a>`);
  const themes = [
    ["Commerce, vente", "L’accueil et la fidélité des clients", "Comment donner envie à un client de revenir après un premier achat ?"],
    ["Marketing, communication", "La présence sur les réseaux sociaux", "Comment une petite marque peut-elle se faire connaître avec peu de budget ?"],
    ["Management", "L’intégration des nouveaux", "Comment un manager aide-t-il une nouvelle recrue à devenir autonome ?"],
    ["Ressources humaines", "Le recrutement", "Comment attirer des candidats sur un métier qui en manque ?"],
    ["Banque, assurance", "La relation avec le client", "Quel est le rôle du conseiller quand tout se fait sur une application ?"],
    ["Comptabilité, gestion", "Les factures et les relances", "Comment réduire les retards de paiement des clients ?"],
    ["Logistique, transport", "La préparation des commandes", "Comment limiter les erreurs sans ralentir l’équipe ?"],
    ["Hôtellerie, restauration", "Le service aux heures de pointe", "Comment garder un bon accueil quand la salle est pleine ?"],
    ["Informatique", "Un nouvel outil dans l’équipe", "Comment faire adopter un logiciel par des personnes qui n’en veulent pas ?"],
  ];
  const themesTable = `<div class="gtable"><table><caption>Exemples de thèmes de rapport de stage par domaine</caption><thead><tr><th scope="col">Domaine</th><th scope="col">Thème et problématique</th></tr></thead><tbody>${themes.map(([d, t, p]) => `<tr><th scope="row">${d}</th><td><b>${t}</b>${p}</td></tr>`).join("")}</tbody></table></div>`;
  const g12 = {
    slug: "rapport-de-stage",
    cat: "organiser-son-stage",
    short: "Rapport de stage",
    photo: "guide-rapport",
    author: { name: "Iban Saint Pierre", role: "cofondateur de Stagavis" },
    published: "2026-12-18",
    modified: "2026-12-26",
    title: "Rapport de stage : plan, exemples de thèmes, introduction | Stagavis",
    h1: "Rapport de stage : le plan, des exemples de thèmes et des modèles",
    description: "Rapport de stage : le plan type, des thèmes et problématiques par domaine, les chiffres clés de l’entreprise, des modèles d’introduction et de conclusion.",
    lead: "Ton rapport raconte ce que tu as fait, appris et compris pendant ton stage. Voici le plan qui convient à la plupart des écoles, et comment remplir chaque partie avec du concret plutôt qu’avec des généralités.",
    brief: `Un rapport de stage suit en général ce plan : page de garde, remerciements, sommaire, introduction, présentation de l’entreprise, missions et réalisations, analyse, conclusion, annexes. Le plan exact, la longueur et la date de remise dépendent de ton école : sa consigne passe avant tout modèle. Ce qui fait la différence pour le jury, c’est l’analyse : ce que tu as compris de l’entreprise et de ton métier, pas seulement la liste de tes tâches.`,
    sections: [
      ["À quoi sert un rapport de stage ?", `<p>Il montre à ton école ce que tu as fait pendant le stage, et surtout ce que tu en as tiré. Dans beaucoup de formations, il compte dans la validation du stage, parfois avec une soutenance à l’oral.</p>
<p>Il te sert aussi après : bien écrit, il devient une réserve d’exemples précis pour ton CV, tes lettres et tes entretiens. Une mission décrite avec son contexte et son résultat se réutilise telle quelle.</p>`],
      ["Avant d’écrire : la consigne de ton école et tes notes", `<p>Commence par la consigne de ton établissement : plan imposé ou libre, nombre de pages, format, date de remise, soutenance. C’est elle qui fait foi, pas un modèle trouvé en ligne.</p>
<ul>
<li><b>Prends des notes pendant le stage</b> : une ligne par jour suffit (ce que tu as fait, avec qui, le résultat). Au moment d’écrire, tu auras des faits au lieu de souvenirs flous.</li>
<li><b>Garde des traces</b> : documents que tu as produits, chiffres, captures d’écran, si l’entreprise l’autorise.</li>
<li><b>Demande ce qui est confidentiel</b> : chiffres internes, noms de clients, documents. Fais valider par ton tuteur ce que tu comptes montrer, et relis ce que prévoit <a href="/guides/convention-de-stage">ta convention de stage</a>.</li>
</ul>
${fig("guide-rapport", "Une ligne de notes par jour de stage, et ton rapport s’écrit presque tout seul. Photo : Mengkol Smile, Unsplash.")}`],
      ["Le plan type d’un rapport de stage", `<p>Si ton école n’impose pas de plan, celui-ci convient à la plupart des stages :</p>
<ol>
<li><b>Page de garde</b> : titre, ton nom, ta formation, l’entreprise, les dates du stage, ton tuteur et ton enseignant référent, l’année.</li>
<li><b>Remerciements</b> : quelques lignes, nominatives, pour ton tuteur, l’équipe et ceux qui t’ont aidé.</li>
<li><b>Sommaire</b> : les mêmes titres que dans le texte, avec les numéros de page.</li>
<li><b>Introduction</b> : le contexte, l’entreprise en une phrase, les dates, ton poste, tes objectifs, l’annonce du plan.</li>
<li><b>L’entreprise</b> : son activité, son marché, son organisation, et la place de ton service.</li>
<li><b>Tes missions</b> : ce que tu as fait, comment, et avec quel résultat.</li>
<li><b>L’analyse</b> : ce que tu as compris, les difficultés, ce que tu ferais autrement, le lien avec ta formation.</li>
<li><b>Conclusion</b> : le bilan du stage et la suite de ton projet.</li>
<li><b>Annexes</b> : les documents utiles, numérotés et cités dans le texte.</li>
</ol>`],
      ["Présenter l’entreprise sans recopier son site", `<p>Une à deux pages suffisent, et elles doivent mener à ton service : le lecteur doit comprendre où tu étais et pourquoi ton poste existait.</p>
<ul>
<li><b>L’essentiel</b> : ce qu’elle fait, pour qui, où, depuis quand, sa taille.</li>
<li><b>Son marché</b> : ses concurrents, ses enjeux du moment.</li>
<li><b>Son organisation</b> : un organigramme simple, avec ton service mis en évidence.</li>
</ul>
<p>Si ton entreprise a <a href="/entreprises">une fiche sur Stagavis</a>, tu y verras aussi ce que d’autres stagiaires y ont fait.</p>
${repLinks.length ? `<p><b>Des repères déjà prêts</b>, avec leurs sources et des idées de sujets : ${lst1(repLinks)}.</p>` : ""}`],
      ["Où trouver les chiffres clés d’une entreprise ?", `<p>Quatre ou cinq chiffres suffisent : date de création, effectif, chiffre d’affaires, nombre de sites, pays. Prends-les à la source, et note l’année à côté de chacun.</p>
<ul>
<li><b>Date de création, activité, effectif</b> : ${srcAnnuaire} donne les informations publiques de chaque entreprise française.</li>
<li><b>Chiffre d’affaires et résultat</b> : l’INPI met en ligne les comptes annuels que les entreprises déposent, sauf quand elles ont demandé la confidentialité (${srcInpi}). C’est fréquent chez les petites sociétés.</li>
<li><b>Grands groupes</b> : cherche le rapport annuel dans la rubrique « Finance » ou « Investisseurs » de leur site.</li>
<li><b>Ton service</b> : demande à ton tuteur le nombre de personnes, de clients ou de dossiers, et s’il est d’accord pour que tu les cites.</li>
</ul>
<p>Présente-les dans un petit tableau, avec la source en dessous. Un chiffre sans date ni source affaiblit ton rapport, même s’il est juste.</p>`],
      ["Exemples de thèmes et de problématiques de rapport de stage", `<p>Un bon thème part de ce que tu as vu pendant ton stage. La problématique le transforme en question, à laquelle tes missions apportent une réponse. Voici des exemples à adapter :</p>
${themesTable}
<p>Pour trouver la tienne, complète cette phrase : « Pendant mon stage, j’ai remarqué que [constat]. Comment [l’entreprise ou le service] peut-il [objectif] ? » Fais-la valider par ton enseignant référent avant d’écrire la suite.</p>`],
      ["Décrire tes missions : du concret, des résultats", `<p>C’est le cœur du rapport. Pour chaque mission importante, donne le contexte, ce que tu as fait et le résultat. Des verbes d’action, des chiffres quand tu as le droit de les donner, et ce que tu as appris.</p>
<div class="template"><p><b>Exemple fictif à adapter :</b> « L’équipe voulait savoir pourquoi les clients ne revenaient pas après leur premier achat. J’ai analysé 400 avis et appelé 15 clients, puis j’ai présenté trois pistes à l’équipe. Deux ont été testées pendant mon stage. J’ai appris à préparer un entretien client et à présenter des résultats à des personnes plus expérimentées. »</p></div>
<p>Regroupe tes tâches par mission plutôt que de suivre l’ordre des semaines. ${nMis ? `Sur Stagavis, ${nMis} étudiants décrivent leurs missions dans leur témoignage : <a href="/experiences">lis ceux de ton secteur</a> pour voir comment d’autres racontent un stage proche du tien.` : ""}</p>`],
      ["L’analyse : la partie qui fait la note", `<p>Décrire ne suffit pas : le jury attend que tu prennes du recul. Quelques questions pour t’y aider :</p>
<ul>
<li>Qu’est-ce qui t’a surpris par rapport à ce que tu imaginais du métier ?</li>
<li>Quelles notions de tes cours as-tu utilisées, et lesquelles ne collaient pas à la réalité ?</li>
<li>Quelle difficulté as-tu rencontrée, et comment l’as-tu gérée ?</li>
<li>Que changerais-tu si tu refaisais le stage, ou si tu étais à la place de ton tuteur ?</li>
</ul>
<p>Si ton école demande une problématique, choisis une vraie question posée par ton stage (« Comment fidéliser des clients après un premier achat en ligne ? »), et réponds-y avec ce que tu as observé.</p>`],
      ["Exemples d’introduction et de conclusion", `<p><b>Introduction</b> : contexte, entreprise, poste, objectifs, plan.</p>
<div class="template"><p>Dans le cadre de [formation] à [école], j’ai effectué un stage de [durée], du [date] au [date], chez [entreprise], [activité en une phrase]. J’y ai occupé le poste de [poste] au sein du service [service]. Ce stage avait pour objectif de [objectif lié à ta formation ou à ton projet]. Après avoir présenté [entreprise] et son environnement, je décrirai mes missions, puis j’analyserai [problématique ou ce que tu as appris].</p></div>
<p><b>Conclusion</b> : le bilan, puis la suite.</p>
<div class="template"><p>Ce stage chez [entreprise] m’a permis de [compétence 1] et de [compétence 2], en particulier lors de [mission marquante]. J’ai aussi mesuré [difficulté ou réalité du métier]. Cette expérience me conforte dans [projet] / m’amène à [nouvelle orientation], et je souhaite désormais [prochaine étape : stage, alternance, spécialisation].</p></div>`],
      ["Annexes, mise en page et relecture", `<ul>
<li><b>Annexes</b> : seulement ce qui est utile (un document produit, un organigramme, un tableau), numérotées et citées dans le texte (« voir annexe 2 »).</li>
<li><b>Mise en page</b> : une police lisible, des titres numérotés identiques au sommaire, des pages numérotées.</li>
<li><b>Relecture</b> : relis à voix haute, puis fais relire par quelqu’un d’autre. Vérifie le nom de l’entreprise et de ton tuteur.</li>
<li><b>Intelligence artificielle</b> : elle peut t’aider à reformuler, pas à écrire à ta place. Ton rapport doit raconter ton stage, avec tes faits ; vérifie aussi ce que ton école autorise.</li>
</ul>`],
      ["Imprimer, relier et rendre ton rapport", `<p>Regarde d’abord la consigne : beaucoup d’écoles acceptent un simple PDF, d’autres veulent aussi un ou deux exemplaires papier.</p>
<ol>
<li><b>Exporte en PDF</b> et relis ce fichier-là, page par page : les sauts de page et les images bougent souvent à l’export.</li>
<li><b>Donne un nom clair au fichier</b> : « Rapport de stage, Prénom Nom, Entreprise, année ».</li>
<li><b>Imprime une page de test</b> en couleur, puis le reste. Prévois une marge plus large à gauche pour la reliure.</li>
<li><b>Relie</b> avec une spirale ou un dos collé, une feuille transparente devant et un carton derrière. Un magasin de reprographie ou l’imprimerie de ton école peut le faire.</li>
<li><b>Garde deux jours d’avance</b> sur la date de remise : une imprimante en panne n’est pas une excuse.</li>
<li><b>Envoie un exemplaire à ton tuteur</b> : c’est correct, et il aura une trace de ton travail.</li>
</ol>`],
      ["La soutenance : présenter ton rapport à l’oral", `<p>Si ton école prévoit une soutenance, prépare-la comme un résumé vivant de ton rapport, dans le temps imposé.</p>
<ol>
<li><b>Une phrase d’accroche</b> : ce que tu as fait, où, et ce que ça t’a appris.</li>
<li><b>Deux ou trois missions</b>, avec un exemple concret et un résultat.</li>
<li><b>Ton analyse</b> et ce que tu en retiens pour la suite.</li>
</ol>
<p>Des diapositives sobres, peu de texte, des visuels de ce que tu as produit. Entraîne-toi à voix haute en te chronométrant, et prépare les questions probables : pourquoi cette entreprise, ce qui a été difficile, ce que tu ferais autrement. Les réflexes sont proches de ceux d’<a href="/guides/preparer-entretien-stage">un entretien de stage</a>.</p>`],
      ["Après le rapport : attestation, CV et témoignage", `<p>À la fin du stage, l’organisme d’accueil te remet une attestation de stage, qui indique notamment la durée du stage et, s’il y en a une, le montant de la gratification (${srcStage}). Garde-la : elle sert pour tes candidatures et, dans certains cas, pour tes droits. Pour vérifier le montant reçu, utilise <a href="/simulateur-gratification-stage">le simulateur de gratification</a>.</p>
<p>Reprends ensuite tes meilleures missions pour <a href="/guides/cv-stage-etudiant">ton CV</a>, et pense à <a href="/partager">raconter ton stage sur Stagavis</a> : en cinq minutes, tu aides la promo suivante à choisir.</p>`],
    ],
    after: cta,
    faq: [
      ["Quel thème choisir pour un rapport de stage ?", "Choisis un sujet que tu as vraiment observé et sur lequel tu as des exemples : l’accueil des clients, l’organisation d’un atelier, l’intégration d’un nouveau salarié, l’usage d’un logiciel. Transforme-le en question, puis réponds-y avec tes missions. Fais valider ta problématique par ton enseignant référent avant de rédiger."],
      ["Combien de pages doit faire un rapport de stage ?", "Ça dépend de ton école et de ton niveau : regarde d’abord sa consigne, qui fixe souvent un nombre de pages hors annexes. Sans consigne, vise un rapport court et dense, où chaque partie apporte un fait ou une analyse : mieux vaut moins de pages bien remplies qu’un rapport délayé."],
      ["Quel est le plan d’un rapport de stage ?", "Page de garde, remerciements, sommaire, introduction, présentation de l’entreprise, missions et réalisations, analyse, conclusion et annexes. C’est le plan le plus courant quand l’école n’en impose pas. Si ton établissement donne un plan, suis-le exactement, avec les mêmes titres."],
      ["Comment présenter l’entreprise dans un rapport de stage ?", "En une à deux pages : ce qu’elle fait, pour qui, où, sa taille, son marché et son organisation, jusqu’à ton service. Utilise des sources fiables (son site, son rapport annuel, l’Annuaire des Entreprises de l’État pour les données légales) et cite-les. Évite de recopier sa page « Qui sommes-nous »."],
      ["Que mettre dans l’introduction d’un rapport de stage ?", "Le cadre du stage (ta formation, les dates), l’entreprise en une phrase, ton poste et ton service, tes objectifs, puis l’annonce du plan. Une dizaine de lignes suffisent. Écris-la à la fin : tu sauras exactement ce que contient ton rapport."],
      ["Comment parler de ses missions dans un rapport de stage ?", "Regroupe tes tâches par mission. Pour chacune : le contexte, ce que tu as fait (avec des verbes d’action), le résultat et ce que tu as appris. Ajoute des chiffres seulement si l’entreprise t’autorise à les donner, et mets les documents utiles en annexe."],
      ["Peut-on utiliser ChatGPT pour son rapport de stage ?", "Pour reformuler ou vérifier l’orthographe, oui, mais pas pour l’écrire à ta place : ton rapport doit raconter ton stage, avec tes faits, et le jury le voit vite. Vérifie aussi la règle de ton école sur l’intelligence artificielle, et ne donne jamais de document confidentiel de l’entreprise à un outil en ligne."],
      ["Mon entreprise refuse que je montre certains chiffres : que faire ?", "Demande à ton tuteur ce que tu peux montrer, et remplace les données sensibles par des ordres de grandeur ou des pourcentages qu’il valide. Certaines écoles prévoient une clause de confidentialité pour le rapport : renseigne-toi auprès de ton enseignant référent."],
    ],
  };

  // Nos propres expériences (Iban en Irlande, Yohanin en Thaïlande) et des photos dans le corps des guides,
  // ajoutées là où elles éclairent une section. Seulement ce que les fondateurs ont raconté (page Notre histoire).
  // Guide 13 : checklist de départ en stage à l'étranger (calendrier, règles officielles, liste à cocher).
  const srcRegistre = ext("https://www.service-public.gouv.fr/particuliers/vosdroits/F33307", "Service-Public, inscription au registre des Français établis hors de France (fiche vérifiée le 29 septembre 2025)");
  const srcThai = ext("https://www.diplomatie.gouv.fr/fr/information-par-pays/thailande/conseils-aux-voyageurs-entree-sejour", "la fiche Thaïlande de France Diplomatie, rubrique Entrée / séjour, mise à jour le 7 octobre 2026");
  const srcThaiSante = ext("https://www.diplomatie.gouv.fr/fr/information-par-pays/thailande/conseils-aux-voyageurs-sante", "la rubrique Santé de la même fiche");
  const departQ = A.filter((x) => x.advice && /visa|permis|logement|frais|anticip|papiers|démarche/i.test(x.advice)).slice(0, 2);
  const CHECK = [
    ["6 mois avant", [["ecole", "Accord de l’école, dates et pays validés"], ["fiche", "Fiche pays lue : sécurité, entrée, santé"], ["passeport", "Passeport ou carte valable selon la règle du pays"], ["candid", "Candidatures envoyées, relances notées"], ["aides-dates", "Dates limites des aides repérées"]]],
    ["3 mois avant", [["convention", "Modèle de convention envoyé à l’entreprise"], ["visa", "Visa ou permis demandé (hors Union européenne)"], ["aides", "Dossiers d’aides déposés"], ["logement-recherche", "Recherche de logement lancée"]]],
    ["2 mois avant", [["sante", "CEAM commandée (Europe) ou assurance santé et rapatriement (ailleurs)"], ["accident", "Accident et responsabilité civile vérifiés"], ["vaccins", "Vaccins et traitement vus avec ton médecin"]]],
    ["1 mois avant", [["logement", "Logement réservé et confirmé par écrit"], ["budget", "Budget calculé, gratification et aides comprises"], ["banque", "Banque prévenue, deux moyens de paiement"], ["telephone", "Forfait vérifié ou carte locale prévue"]]],
    ["La semaine du départ", [["signee", "Convention signée par toi, l’école et l’entreprise"], ["originaux", "Originaux dans le bagage cabine"], ["copies", "Copies sur le téléphone et en ligne"], ["contacts", "Contacts d’urgence enregistrés"], ["ariane", "Fil d’Ariane (moins de 6 mois) ou registre consulaire"]]],
    ["Sur place et au retour", [["adresse", "Adresse envoyée à l’école et à l’assureur"], ["local", "Démarches locales faites"], ["attestation", "Attestation de stage récupérée"], ["temoignage", "Témoignage partagé pour les suivants"]]],
  ];
  const nCheck = CHECK.reduce((n, [, L]) => n + L.length, 0);
  const g13 = {
    slug: "checklist-depart-stage-etranger",
    cat: "partir-a-l-etranger",
    short: "Checklist de départ",
    photo: "guide-checklist",
    author: { name: "Yohanin Thirion", role: "cofondateur de Stagavis" },
    published: "2026-12-18",
    modified: "2026-12-18",
    title: "Checklist pour partir en stage à l’étranger | Stagavis",
    h1: "Partir en stage à l’étranger : la checklist, de six mois avant au retour",
    description: "Checklist pour partir en stage à l’étranger : le calendrier de 6 mois avant au retour, papiers, CEAM, assurance, logement, banque, avec une liste à cocher.",
    lead: "On est partis tous les deux six mois en stage à l’étranger, Iban en Irlande et moi en Thaïlande. Voici, dans l’ordre, tout ce qu’il faut régler avant, pendant et après le départ, avec les règles officielles à jour et une liste à cocher.",
    brief: `Pour partir en stage à l’étranger, commence environ six mois avant : accord de ton école, fiche pays de France Diplomatie et passeport, puis convention, visa et aides. Deux mois avant, règle la santé : la carte européenne d’assurance maladie (valable 2 ans) en Europe, une assurance santé et rapatriement ailleurs. Avant de partir, inscris-toi sur Fil d’Ariane pour un séjour de moins de six mois, ou au registre des Français établis hors de France au-delà. Sur Stagavis, ${nA} étudiants racontent leur stage hors de France, dans ${abCountries.length} pays.`,
    sections: [
      ["Le calendrier du départ en stage à l’étranger", `<p>Les démarches longues passent en premier : l’accord de l’école, le visa, la convention et les aides dépendent de plusieurs personnes et prennent chacune plusieurs semaines. Le reste se règle dans le dernier mois.</p>
<ol class="gtime">
<li><b>6 mois avant</b><span>Accord de ton école, fiche pays, passeport, candidatures et dates limites des aides.</span></li>
<li><b>3 mois avant</b><span>Convention, visa si le pays l’exige, dossiers d’aides, recherche de logement.</span></li>
<li><b>2 mois avant</b><span>Santé : CEAM en Europe, assurance santé et rapatriement ailleurs, vaccins.</span></li>
<li><b>1 mois avant</b><span>Logement réservé, budget, banque et téléphone.</span></li>
<li><b>La semaine du départ</b><span>Papiers en double, contacts d’urgence, Fil d’Ariane ou registre consulaire.</span></li>
<li><b>À l’arrivée</b><span>Démarches locales, adresse transmise, premiers jours dans l’entreprise.</span></li>
<li><b>Au retour</b><span>Attestation de stage, rapport, documents des aides, ton témoignage.</span></li>
</ol>
<p>Tu t’y prends plus tard ? Garde le même ordre et resserre les délais : un visa ou une convention en retard bloque tout le reste. La liste à cocher est <a href="#ta-checklist">en bas de cette page</a>.</p>`],
      ["Six mois avant : l’accord de ton école et la fiche pays", `<p>Tout commence par ton école. Avant de candidater, demande au service des stages ou des relations internationales les dates possibles, les pays acceptés, les documents à fournir et le délai de signature de la convention. Certaines écoles demandent un accord avant tout départ à l’étranger : mieux vaut le savoir avant de dire oui à une entreprise.</p>
<p>Lis ensuite la fiche de ton pays dans ${srcConseils}. Chaque fiche a une rubrique Sécurité, une rubrique Entrée / séjour (passeport, visa) et une rubrique Santé. Exemple avec la Thaïlande : le passeport doit être valable au moins six mois après l’entrée dans le pays, et l’entrée sans visa est limitée à 30 jours de tourisme, selon ${srcThai}. Pour un stage de plusieurs mois, il faut donc passer par l’ambassade.</p>
<ul>
<li><b>Passeport ou carte d’identité</b> : compare sa date de fin avec la règle du pays, et renouvelle-le tout de suite si besoin, plutôt qu’à quelques semaines du départ.</li>
<li><b>Candidatures</b> : ${spA ? `sur Stagavis, ${spA} des ${nA} étudiants partis à l’étranger ont décroché leur place par candidature spontanée. ` : ""}La méthode est dans <a href="/guides/stage-a-l-etranger">notre guide du stage à l’étranger</a>, et <a href="/guides/relancer-candidature-stage">la relance</a> compte autant que le premier mail.</li>
<li><b>Aides</b> : Erasmus+ et l’aide à la mobilité internationale passent par ton établissement, avec ses propres dates limites. Note-les maintenant (<a href="/guides/aides-financieres-stage-etranger">les aides pour un stage à l’étranger</a>).</li>
</ul>`],
      ["Trois mois avant : convention, visa et aides", `<p>Dès que l’entreprise a dit oui, quatre dossiers avancent en même temps.</p>
<ol>
<li><b>La convention de stage</b> : elle doit être signée par toi, ton école et l’entreprise avant ton premier jour. À l’étranger, l’entreprise ne connaît pas toujours ce document : envoie-lui le modèle tôt et explique-lui à quoi il sert (<a href="/guides/convention-de-stage">notre guide de la convention</a>).</li>
<li><b>Le visa ou le permis</b> : dans l’Union européenne, un citoyen européen n’en a pas besoin (${srcUE}). Ailleurs, c’est souvent le dossier le plus long : liste des pièces, rendez-vous, frais. Renseigne-toi auprès de l’ambassade du pays dès que tes dates sont fixées.</li>
<li><b>Les aides</b> : dépose les dossiers dès que la convention est en route. Certaines demandent la convention ou une attestation de l’entreprise.</li>
<li><b>Le logement</b> : commence à chercher dès que les dates sont sûres. Ne verse rien avant d’avoir vérifié l’annonce et le bailleur : les signaux d’arnaque sont dans <a href="/guides/logement-stage-a-l-etranger">le guide du logement à l’étranger</a>.</li>
</ol>
${departQ.map(quote).join("")}`],
      ["Deux mois avant : santé et assurance", `<p>Deux mois avant, lance les démarches de santé : certaines prennent plusieurs semaines, et tu ne pourras plus les faire une fois parti.</p>
<ul>
<li><b>En Europe</b> : commande ta carte européenne d’assurance maladie (CEAM) depuis ton compte ameli ou l’application (${srcCeam}). Elle vaut dans l’Union européenne, l’Espace économique européen, en Suisse et au Royaume-Uni. Elle est valable 2 ans ; si tu pars avant de la recevoir, un certificat provisoire de remplacement, valable 3 mois, peut t’être délivré (${srcCleiss}). Une carte demandée trop tard peut ne pas arriver à temps.</li>
<li><b>Hors d’Europe</b> : la CEAM ne s’applique pas. Prends une assurance santé et rapatriement pour toute la durée du stage, et vérifie qui couvre un accident pendant le stage : tout est dans <a href="/guides/assurance-stage-a-l-etranger">le guide de l’assurance</a>.</li>
<li><b>Vaccins et traitement</b> : la rubrique Santé de la fiche pays liste les vaccins conseillés. Pour la Thaïlande, elle rappelle que les vaccins recommandés en France sont aussi indispensables à l’étranger (${srcThaiSante}). Si tu suis un traitement, vois ton médecin avant de partir.</li>
<li><b>Responsabilité civile</b> : demande à ton école ou à ton assureur si elle te couvre pendant le stage, dans ce pays.</li>
</ul>`],
      ["Un mois avant : logement, argent et téléphone", `<ul>
<li><b>Logement</b> : réserve, et garde par écrit les dates, le loyer, le dépôt et l’adresse exacte. Prévois où dormir les premières nuits si l’entrée dans les lieux est décalée.</li>
<li><b>Budget</b> : additionne le loyer, le dépôt, le transport, la nourriture et les frais de visa, puis compare avec ta gratification et tes aides. À l’étranger, le minimum français ne s’applique pas automatiquement : regarde ce que prévoit ta convention (<a href="/guides/gratification-de-stage">le guide de la gratification</a>).</li>
<li><b>Banque</b> : préviens ta banque de ton départ, regarde les frais de paiement et de retrait dans le pays, et pars avec deux moyens de paiement.</li>
<li><b>Téléphone</b> : vérifie ce que ton forfait inclut dans le pays du stage, ou prévois une carte locale. Garde ton numéro français actif si ta banque t’envoie des codes par SMS.</li>
</ul>`],
      ["La semaine du départ : papiers, copies et inscription", `<ul>
<li><b>Les originaux dans le bagage cabine</b> : passeport ou carte d’identité, visa, convention signée, CEAM ou attestation d’assurance, contrat de logement.</li>
<li><b>Une copie de chaque document</b> sur ton téléphone et dans un espace en ligne, pour pouvoir les retrouver en cas de perte ou de vol.</li>
<li><b>Les contacts d’urgence</b> : ton tuteur, le service des stages, ton assureur, l’adresse du logement et l’ambassade de France dans le pays.</li>
<li><b>Fil d’Ariane ou registre consulaire</b> : pour un séjour de moins de six mois, inscris-toi sur ${srcAriane}, le service gratuit qui t’envoie des alertes de sécurité pendant ton séjour. Au-delà de six mois, l’inscription au registre des Français établis hors de France est vivement conseillée : elle n’est pas obligatoire, elle est gratuite, se fait en ligne et vaut 5 ans (${srcRegistre}).</li>
</ul>`],
      ["À l’arrivée dans le pays du stage", `<ul>
<li><b>Les démarches locales</b> : dans l’Union européenne, tu peux rester jusqu’à 3 mois sans t’enregistrer ; au-delà, une déclaration peut être demandée selon le pays (${srcUE}). Hors d’Europe, respecte les conditions de ton visa.</li>
<li><b>Ton adresse</b> : envoie-la à ton école et à ton assureur.</li>
<li><b>Les premiers jours</b> : demande qui est ton tuteur, comment se passent les horaires, et qui prévenir en cas d’absence ou d’accident.</li>
<li><b>La ville</b> : les pages destination de Stagavis rassemblent ce que les étudiants ont trouvé sur place (<a href="/destinations">toutes les destinations</a>).</li>
</ul>`],
      ["Au retour du stage à l’étranger", `<ul>
<li><b>L’attestation de stage</b> : l’entreprise te la remet à la fin. Vérifie les dates avant de partir.</li>
<li><b>Le rapport</b> : prends des notes pendant le stage, c’est plus simple que de tout reconstituer au retour (<a href="/guides/rapport-de-stage">le guide du rapport de stage</a>).</li>
<li><b>Les aides</b> : envoie les documents demandés à la fin de la mobilité (attestation, rapport, évaluation) : ils servent à clôturer ton dossier.</li>
<li><b>Ton témoignage</b> : <a href="/partager">raconte ton stage sur Stagavis</a>. C’est exactement ce qui aide le suivant à préparer son départ.</li>
</ul>`],
      ["Ta checklist de départ à cocher", `<div class="gcheck" id="ta-checklist" data-checklist="depart-etranger">
<p class="gcheck__bar"><span data-check-count>${nCheck} étapes</span><button class="linkbtn" type="button" data-check-reset>Tout décocher</button></p>
${CHECK.map(([t, L]) => `<h3>${t}</h3><ul>${L.map(([k, l]) => `<li><label><input type="checkbox" value="${k}"><span>${l}</span></label></li>`).join("")}</ul>`).join("")}
<p class="gcheck__note">Tes cases restent cochées sur cet appareil, rien n’est envoyé.</p>
</div>`],
    ],
    after: cta,
    faq: [
      ["Combien de temps avant faut-il préparer un stage à l’étranger ?", "Compte environ six mois. L’accord de l’école, le visa, la convention et les dossiers d’aide prennent chacun plusieurs semaines et passent par plusieurs personnes : ton école, l’entreprise, l’ambassade. Dans l’Union européenne, sans visa à demander, le calendrier est plus court, mais la convention et l’assurance santé restent à régler avant le départ."],
      ["Quels papiers emporter pour un stage à l’étranger ?", "Ton passeport ou ta carte d’identité, valable selon la règle du pays, ton visa si le pays l’exige, la convention signée par toi, ton école et l’entreprise, ta CEAM ou ton attestation d’assurance santé et rapatriement, et le contrat de ton logement. Garde les originaux dans ton bagage cabine et une copie de chaque document sur ton téléphone et en ligne."],
      ["Combien de temps la carte européenne d’assurance maladie est-elle valable ?", "La CEAM délivrée en France est valable 2 ans, selon le Cleiss. Si tu pars avant de la recevoir, un certificat provisoire de remplacement, valable 3 mois, peut t’être délivré. Elle donne accès aux soins dans l’Union européenne, l’Espace économique européen, en Suisse et au Royaume-Uni, mais ne couvre pas le rapatriement : vérifie ton assurance à part."],
      ["Faut-il s’inscrire au consulat pour un stage à l’étranger ?", "Pour un séjour de moins de six mois, inscris-toi sur Fil d’Ariane, le service gratuit de France Diplomatie qui envoie des alertes de sécurité. Au-delà de six mois, l’inscription au registre des Français établis hors de France n’est pas obligatoire mais vivement conseillée : elle est gratuite, se fait en ligne et vaut 5 ans."],
      ["Que faire en arrivant dans le pays de son stage ?", "Fais les démarches locales : dans l’Union européenne, une déclaration peut être demandée au-delà de 3 mois selon le pays ; ailleurs, respecte les conditions de ton visa. Envoie ton adresse à ton école et à ton assureur, puis demande dès le premier jour qui est ton tuteur et qui prévenir en cas d’absence ou d’accident."],
      ["Que faire au retour d’un stage à l’étranger ?", "Récupère ton attestation de stage et vérifie les dates, termine ton rapport si ton école en demande un, et envoie les documents de fin de mobilité pour clôturer tes aides. Raconte aussi ton stage sur Stagavis : les missions, la gratification et la vie sur place aident directement les étudiants qui préparent le même départ."],
    ],
  };

  const addTo = (g, title, html) => { const sec = g.sections.find((x) => x[0] === title); if (sec) sec[1] += html; };
  const yoSpont = story("yohanin", "Yohanin", `<p>« Pour mon stage en Thaïlande, j’ai envoyé beaucoup de CV depuis la France, un peu à tâtons, et la plupart ne m’ont jamais répondu. Ma place, je l’ai eue en candidature spontanée dans une start-up française de Bangkok : un premier échange sur WhatsApp, puis un entretien en visio. »</p>`);
  addTo(g1, "Où partent les étudiants en stage à l'étranger ?", fig("thailande", "Bangkok, où Yohanin a fait son stage de six mois dans une start-up française. Photo : Mentozs Sys, Unsplash."));
  addTo(g1, "Où trouver un stage à l'étranger", yoSpont);
  addTo(g1, "Candidater dans la langue du pays, et relancer", `${story("iban", "Iban", `<p>« En Irlande, j’ai trouvé ma place dans un hôtel familial de Clonmel par le bouche-à-oreille, puis à force de relancer. Quelques mails de relance, et ça a marché. »</p>`)}<p>Délais, canal et modèles : tout est dans <a href="/guides/relancer-candidature-stage">le guide pour relancer une candidature de stage</a>.</p>`);
  addTo(g2, "Comment calculer ta gratification mois par mois", `<p class="gtool"><a class="btn btn--signal" href="/simulateur-gratification-stage">Ouvrir le simulateur de gratification</a><span>Tes dates et tes horaires, et tu as le montant mois par mois.</span></p>`);
  addTo(g3, "Mail, LinkedIn, téléphone ou sur place ?", yoSpont);
  addTo(g3, "Cibler les entreprises avant d'écrire", `<p>Tu es de l’autre côté, dans une entreprise qui cherche un stagiaire ? Va plutôt sur <a href="/partager-une-offre">publier une offre de stage</a>.</p>`);
  addTo(g3, "Relancer ta candidature spontanée", `<p>Pour aller plus loin (combien de fois relancer, après un entretien, à l’étranger), lis <a href="/guides/relancer-candidature-stage">le guide complet de la relance</a>.</p>`);
  addTo(g8, "Prépare le format et la logistique", story("yohanin", "Yohanin", `<p>« Mon entretien pour Bangkok s’est fait en visio, depuis la France, après un premier échange sur WhatsApp. »</p>`));
  addTo(g8, "Après l’entretien : note les suites", `<p>Sans nouvelles après la date annoncée, relance : <a href="/guides/relancer-candidature-stage">quand et comment relancer après un entretien</a>.</p>`);

  // Guides enrichis le 18/12/2026 (récits, simulateur, liens vers la relance).
  for (const g of [g1, g2, g3, g8]) g.modified = "2026-12-18";
  addTo(g1, "Santé, assurance et sécurité", `<p>Tout ce qu’il faut régler avant le départ, mois par mois, avec une liste à cocher : <a href="/guides/checklist-depart-stage-etranger">la checklist pour partir en stage à l’étranger</a>.</p>`);

  // ---------- Trouver un stage (19/12/2026) ----------
  const srcF16734 = ext("https://www.service-public.gouv.fr/particuliers/vosdroits/F16734", "Service-Public, stage d’un étudiant en milieu professionnel (fiche vérifiée le 1er janvier 2026)");
  const srcEtuGouv = ext("https://www.etudiant.gouv.fr/fr/stages-alternance-jobs-emploi-2339", "etudiant.gouv.fr, stages, alternance, jobs (page publiée le 4 juin 2025)");
  const src1j1s = ext("https://www.1jeune1solution.gouv.fr/stages", "1jeune1solution, rechercher un stage");
  const srcPASS = ext("https://pass.fonction-publique.gouv.fr/", "la Place de l’apprentissage et des stages (PASS)");
  const srcLBB2 = ext("https://labonneboite.francetravail.fr/", "La Bonne Boîte");
  const CH_LABEL = { "Candidature spontanée": "la candidature spontanée", "Réseau, bouche-à-oreille": "le réseau et le bouche-à-oreille", "L'école": "l’école", LinkedIn: "LinkedIn", JobTeaser: "JobTeaser", Indeed: "Indeed" };
  const chOf = (x) => (/école/i.test(x.channel || "") ? "L'école" : x.channel);
  const withCh = X.filter((x) => x.channel);
  const nCh = withCh.length;
  const chAll = Object.entries(withCh.reduce((m, x) => ((m[chOf(x)] = (m[chOf(x)] || 0) + 1), m), {})).sort((p, q) => q[1] - p[1]);
  const chN = (c) => withCh.filter((x) => chOf(x) === c).length;
  const pc = (a, b) => (b ? Math.round((100 * a) / b) : 0);
  const topCh = chAll.filter(([c]) => CH_LABEL[c]);
  const spN = chN("Candidature spontanée"), resN = chN("Réseau, bouche-à-oreille"), ecoN = chN("L'école");
  const siteN = chN("LinkedIn") + chN("JobTeaser") + chN("Indeed");
  const spTop = topCh.length && topCh[0][0] === "Candidature spontanée";
  const stCh = withCh.filter((x) => x.type === "Stage");
  const stSp = stCh.filter((x) => chOf(x) === "Candidature spontanée").length;
  const stRes = stCh.filter((x) => chOf(x) === "Réseau, bouche-à-oreille").length;
  const stEco = stCh.filter((x) => chOf(x) === "L'école").length;
  const recLink = (x) => `<a href="/entreprises/${slug(x.company)}">${esc(x.company)}</a>${x.city ? ` (${esc(x.city)})` : ""}`;
  const findQ = (re) => X.filter((x) => re.test(x.advice || "") && (x.advice || "").length > 15);
  const volQ = findQ(/postul|CV|renonc|insist/i);
  const directQ = findQ(/rendre directement|mail au patron|appeler|par téléphone/i);
  const reseauQ = findQ(/bénévolat|réseau/i);
  const byRec = (re) => X.find((x) => re.test(x.recruitment || ""));
  const recAgence = byRec(/agence avec mon CV/i);
  const recEssai = byRec(/fait directement faire un essai|essai et m/i);
  const recAsso = byRec(/association de l'école/i);
  const recBenev = byRec(/bénévolat/i);
  const ibanStory = story("iban", "Iban", `<p>« En Irlande, j’ai trouvé ma place dans un hôtel familial de Clonmel par le bouche-à-oreille, puis à force de relancer. Quelques mails de relance, et ça a marché. »</p>`);
  const g14 = {
    slug: "trouver-un-stage",
    cat: "candidater",
    short: "Trouver un stage",
    photo: "guide-trouver-stage",
    author: { name: "Yohanin Thirion", role: "cofondateur de Stagavis" },
    published: "2026-12-19",
    modified: "2026-12-26",
    title: "Comment trouver un stage : les canaux qui marchent | Stagavis",
    h1: "Comment trouver un stage : les canaux qui marchent vraiment",
    description: `Comment trouver un stage, même sans réseau : par quels canaux ${nCh} étudiants ont eu leur place, les sites utiles, le bon calendrier et les pièges à éviter.`,
    lead: "Chercher un stage, c’est souvent envoyer des dizaines de mails sans réponse. Plutôt que des conseils généraux, on a regardé comment les étudiants qui témoignent sur Stagavis ont vraiment obtenu leur place, et on en a tiré une méthode.",
    brief: `Pour trouver un stage, ne compte pas seulement sur les sites d’offres : sur les ${nCh} témoignages publiés sur Stagavis qui disent comment la place a été obtenue, ${spN} (${pc(spN, nCh)} %) viennent d’une candidature spontanée, ${resN} (${pc(resN, nCh)} %) du réseau ou du bouche-à-oreille et ${ecoN} de l’école, contre ${siteN} pour LinkedIn, JobTeaser et Indeed réunis. Commence plusieurs mois avant la date de début : la convention de stage est obligatoire et un stage dure au plus 6 mois par entreprise et par année d’enseignement, selon Service-Public.`,
    sections: [
      ["Comment trouver un stage : la méthode en 6 étapes", `<p>Trouver un stage se fait en six étapes, dans cet ordre : savoir ce que tu cherches, préparer tes documents, lister les entreprises, candidater par plusieurs canaux, relancer, puis vérifier l’offre avant de dire oui.</p>
<ol class="gtime">
<li><b>Définis ton stage</b><span>Domaine, missions, dates, durée, ville ou pays, et ce que tu peux dépenser si le stage n’est pas payé. Tu hésites ? <a href="/quel-stage-choisir">Le test « Quel stage choisir ? »</a> propose des métiers et une destination.</span></li>
<li><b>Prépare ton CV et un message court</b><span>Un CV d’une page et un mail de motivation de quelques lignes, à adapter à chaque entreprise.</span></li>
<li><b>Liste 30 à 50 entreprises</b><span>Celles qui t’attirent, celles où des étudiants ont déjà fait un stage, et les PME de ta ville.</span></li>
<li><b>Candidate par plusieurs canaux</b><span>Candidatures spontanées, réseau, école et sites d’offres en même temps, par vagues de quelques jours.</span></li>
<li><b>Relance</b><span>8 à 10 jours après l’envoi, par mail ou par téléphone, deux fois au plus.</span></li>
<li><b>Vérifie avant de signer</b><span>Missions, dates, gratification, tuteur, et la convention signée avant le premier jour.</span></li>
</ol>
<p>Les guides du site détaillent chaque étape : <a href="/guides/cv-stage-etudiant">le CV de stage</a>, <a href="/guides/lettre-de-motivation-stage">la lettre de motivation</a>, <a href="/guides/relancer-candidature-stage">la relance</a> et <a href="/guides/preparer-entretien-stage">l’entretien</a>.</p>`],
      ["Par quel canal les étudiants trouvent-ils leur stage ?", `<p>${spTop ? "La candidature spontanée arrive en tête" : `${esc(CH_LABEL[topCh[0][0]] || topCh[0][0])} arrive en tête`} : c’est ce que disent les étudiants qui ont raconté leur stage, leur alternance ou leur job sur Stagavis. Sur ${nCh} témoignages qui précisent le canal, voici comment la place a été obtenue :</p>
${bars(chAll, nCh)}
${stCh.length ? `<p>Pour les stages seuls (${stCh.length} témoignages), on compte ${stRes} places trouvées par le réseau, ${stSp} par candidature spontanée et ${stEco} par l’école, contre ${stCh.filter((x) => ["LinkedIn", "JobTeaser", "Indeed"].includes(chOf(x))).length} par LinkedIn, JobTeaser ou Indeed.${nA ? ` Hors de France, ${spA} des ${nA} étudiants sont passés par une candidature spontanée.` : ""}</p>` : ""}
<p>La leçon est simple : les sites d’offres ne montrent qu’une partie des places. Dans ces témoignages, ${spN + resN} places sur ${nCh} ont été obtenues sans répondre à une annonce, par une candidature spontanée ou par le réseau. Ces chiffres viennent des témoignages publiés sur le site, pas d’une enquête représentative : ils montrent des tendances, pas une règle.</p>`],
      ["Quand commencer à chercher son stage ?", `<p>Commence plusieurs mois avant la date de début : plutôt trois à six mois pour un stage en France, et environ six mois pour un stage à l’étranger, où il faut ajouter le visa et l’accord de ton école.</p>
<p>Deux règles imposent ce délai. D’abord, <b>la convention de stage</b> est obligatoire : elle est signée par toi, l’entreprise, ton établissement, ton enseignant référent et ton tuteur, et elle doit l’être avant le premier jour. Ensuite, chaque entreprise a un nombre de places limité : une entreprise de moins de 20 salariés ne peut accueillir que 3 stagiaires en même temps, et au-delà, les stagiaires ne peuvent pas dépasser 15 % de l’effectif (${srcF16734}).</p>
<ul>
<li><b>Stage de quelques semaines</b> : deux à trois mois de recherche suffisent souvent, surtout dans les petites structures.</li>
<li><b>Stage de fin d’études ou de six mois</b> : commence tôt, pour avoir le choix des entreprises et le temps de faire signer la convention.</li>
<li><b>Stage à l’étranger</b> : suis <a href="/guides/checklist-depart-stage-etranger">la checklist de départ, de six mois avant au retour</a>.</li>
</ul>
<p>Le détail des signatures et des délais est dans <a href="/guides/convention-de-stage">le guide de la convention de stage</a>.</p>`],
      ["Définir ton stage avant de candidater", `<p>Avant d’envoyer le premier mail, écris en une phrase le stage que tu cherches : « un stage de [durée] en [domaine], à [ville ou pays], à partir de [mois] ». Une candidature précise reçoit plus de réponses qu’une demande ouverte à tout.</p>
<ul>
<li><b>Les missions</b> : ce que tu veux apprendre, et ce que ton école attend pour valider le stage.</li>
<li><b>Les dates et la durée</b> : au plus 6 mois, soit 924 heures, par entreprise et par année d’enseignement (${srcF16734}).</li>
<li><b>La gratification</b> : obligatoire au-delà de deux mois dans le même organisme. Le montant minimum est dans <a href="/guides/gratification-de-stage">le guide de la gratification de stage</a>, et <a href="/simulateur-gratification-stage">le simulateur</a> le calcule mois par mois.</li>
<li><b>Le lieu</b> : la ville où tu peux te loger, ou le pays où tu veux partir.</li>
</ul>
<p>Lis aussi les témoignages des étudiants passés par ton domaine sur <a href="/experiences">la page des témoignages de stage</a> : missions réelles, gratification, recrutement. C’est le meilleur moyen de savoir si une entreprise correspond à ce que tu cherches.</p>`],
      ["Les sites pour trouver un stage", `<p>Utilise deux ou trois sites, pas dix : un site public, la plateforme de ton école et un site de ton secteur. Le portail étudiant de l’État cite notamment ces services (${srcEtuGouv}) :</p>
<ul>
<li><b>1jeune1solution</b>, le site public des offres pour les jeunes : recherche par métier, lieu, domaine et durée de stage (${src1j1s}).</li>
<li><b>La PASS</b>, pour les stages dans la fonction publique : ministères, collectivités, hôpitaux (${srcPASS}).</li>
<li><b>L’Apec, le CIDJ et les offres de L’Etudiant</b>, cités aussi par le portail, ainsi que des plateformes comme Indeed.</li>
<li><b>Les sites de ta région</b> : certaines régions publient leurs propres offres de stage.</li>
<li><b>La plateforme de ton école</b> : JobTeaser ou un espace stages, avec des offres réservées aux étudiants de l’école.</li>
<li><b>LinkedIn</b> : pour les offres, et surtout pour trouver la bonne personne à qui écrire.</li>
</ul>
<p>Sur Stagavis, <a href="/offres">les offres de stage du moment</a> sont classées par zone, avec les témoignages des anciens stagiaires quand il y en a. Et <a href="/entreprises">l’annuaire des entreprises qui prennent des stagiaires</a> donne le site ou la page carrières de chacune : une liste toute prête pour tes candidatures spontanées.</p>
${chN("JobTeaser") + chN("LinkedIn") ? `<p>Dans les témoignages, ${plural(chN("JobTeaser"), "place a été trouvée", "places ont été trouvées")} sur JobTeaser, ${chN("LinkedIn")} sur LinkedIn et ${chN("Indeed")} sur Indeed. Les sites marchent, mais rarement seuls.</p>` : ""}`],
      [`La candidature spontanée${spTop ? ", le canal le plus cité" : ""}`, `<p>Une candidature spontanée, c’est écrire à une entreprise qui n’a publié aucune offre. ${spN} des ${nCh} étudiants qui précisent leur canal sur Stagavis ont obtenu leur place ainsi, en France comme à l’étranger.</p>
${yoSpont}
<p>France Travail donne trois conseils pour qu’elle marche (${srcFranceTravail}) :</p>
<ul>
<li><b>Cible les entreprises</b> : ${srcLBB2} liste celles qui sont susceptibles de recruter dans les six mois, et les PME et ETI reçoivent moins de candidatures que les grands groupes.</li>
<li><b>Écris à une personne</b>, trouvée sur le site de l’entreprise ou sur LinkedIn, plutôt qu’à une adresse générale.</li>
<li><b>Personnalise chaque envoi</b> : une accroche qui ne vaut que pour cette entreprise, un texte court. France Travail conseille un envoi le mardi ou le jeudi, le matin avant 10 heures.</li>
</ul>
${recAgence ? `<p>Le mail n’est pas le seul moyen : au ${recLink(recAgence)}, le CV a été déposé en main propre à l’agence, puis la directrice a rappelé pour un entretien.${recEssai ? ` Chez ${recLink(recEssai)}, il a suffi de pousser la porte : le patron a proposé un essai sur le champ.` : ""}</p>` : ""}
<p>Objet du mail, modèles et personne à qui écrire : tout est dans <a href="/guides/candidature-spontanee">le guide de la candidature spontanée</a>.</p>`],
      ["Trouver un stage par le réseau, même sans réseau", `<p>Le réseau, ce n’est pas seulement connaître un directeur : c’est toute personne qui peut transmettre ton CV ou te dire qu’une place se libère. ${resN} des ${nCh} étudiants qui précisent leur canal sur Stagavis ont trouvé leur place par le réseau ou le bouche-à-oreille.</p>
${ibanStory}
<ul>
<li><b>Les anciens de ton école</b> : demande à ceux qui ont fait un stage dans l’entreprise qui t’intéresse comment ils ont été recrutés.${recAsso ? ` Chez ${recLink(recAsso)}, le contact est venu d’une association de l’école, par une étudiante qui y était déjà en stage.` : ""}</li>
<li><b>Ta famille et tes amis</b> : dis-leur précisément ce que tu cherches, en une phrase. « Un stage » ne déclenche rien, « un stage de six mois en marketing à Bordeaux » fait penser à quelqu’un.</li>
<li><b>Tes jobs et ton bénévolat</b> : une mission bien faite peut ouvrir une porte.${recBenev ? ` Chez ${recLink(recBenev)}, ce sont des missions bénévoles qui ont débouché sur la suite, en intérim.` : ""}</li>
<li><b>LinkedIn</b> : un message court à une personne de l’équipe, pour demander dix minutes d’échange ou le nom de la personne qui recrute.</li>
<li><b>Les forums et salons</b> organisés par ton école : tu y parles directement aux recruteurs.</li>
</ul>
${reseauQ.slice(0, 1).map(quote).join("")}`],
      ["Trouver un stage rapidement ou à la dernière minute", `<p>Pour trouver un stage vite, augmente le volume et passe au contact direct : plus de candidatures, des appels, des visites sur place, et des petites entreprises qui décident vite.</p>
<ul>
<li><b>Envoie par vagues</b> : chaque jour, une dizaine de candidatures personnalisées plutôt qu’un envoi groupé une fois par semaine.</li>
<li><b>Appelle</b> : une candidature suivie d’un appel deux ou trois jours après sort du lot.</li>
<li><b>Va sur place</b> quand c’est possible : commerces, agences, hôtels, restaurants.</li>
<li><b>Vise les PME</b> : elles reçoivent moins de candidatures que les grands groupes, selon France Travail.</li>
<li><b>Élargis</b> : un domaine voisin, une autre ville, une durée plus courte.</li>
<li><b>Relance</b> les candidatures restées sans réponse et les entreprises qui t’ont dit « pas maintenant » : <a href="/guides/relancer-candidature-stage">quand et comment relancer</a>.</li>
</ul>
${volQ.length || directQ.length ? `<p>Les conseils laissés par les étudiants vont dans ce sens :</p>
${[...volQ.slice(0, 3), ...directQ.filter((x) => !volQ.slice(0, 3).includes(x)).slice(0, 2)].map(quote).join("")}` : ""}`],
      ["Trouver un stage à l’étranger", `<p>À l’étranger, la méthode est la même, mais la candidature spontanée et le réseau comptent encore plus : depuis la France, tu ne vois qu’une petite partie des offres locales.${nA ? ` Sur Stagavis, ${nA} étudiants racontent un stage, une alternance ou un job hors de France, dans ${abCountries.length} pays.` : ""}</p>
<ul>
<li><b>Candidate dans la langue du pays</b>, avec un CV adapté aux usages locaux.</li>
<li><b>Prévois les entretiens en visio</b> et tiens compte du décalage horaire.</li>
<li><b>Vérifie le visa tôt</b> : hors de l’Union européenne, il peut conditionner la date de début.</li>
<li><b>Cherche les entreprises françaises installées sur place</b> et les anciens de ton école partis dans le pays.</li>
</ul>
${abCountries.length ? `<p>Pour voir où partent les étudiants et comment ils ont été recrutés : ${lst1(destLinks.slice(0, 6))}.</p>` : ""}
<p>Le <a href="/guides/stage-a-l-etranger">guide complet du stage à l’étranger</a> détaille les démarches, et <a href="/destinations">la carte des destinations</a> regroupe tous les témoignages par pays.</p>`],
      ["Avant de dire oui : les vérifications", `<p>Une offre de stage se vérifie avant d’être acceptée : ce sont les missions, les conditions et la convention qui font un bon stage, pas seulement le nom de l’entreprise.</p>
<ul>
<li><b>Les missions</b> : écrites dans la convention, précises, en lien avec ta formation (${srcConventionLaw}).</li>
<li><b>Le tuteur</b> : une personne nommée, qui suit au plus 3 stagiaires en même temps.</li>
<li><b>La gratification</b> : son montant et sa date de versement, si le stage dépasse deux mois.</li>
<li><b>Les horaires et le lieu</b> : jours de présence, télétravail, logement si besoin.</li>
<li><b>La convention</b> : signée par tout le monde avant le premier jour.</li>
<li><b>Les avis des anciens stagiaires</b> : cherche l’entreprise dans <a href="/entreprises">l’annuaire de Stagavis</a> pour lire ce qu’ils en disent.</li>
</ul>
<p>Et quand ton stage sera fini, <a href="/partager">raconte-le sur Stagavis</a> : la façon dont tu as trouvé ta place aidera la promo suivante.</p>
<p>Tu lis cette page parce que tu recrutes ? La page <a href="/partager-une-offre">publier une offre de stage</a> t’explique où diffuser ton annonce et comment trouver un stagiaire.</p>`],
    ],
    after: cta,
    faq: [
      ["Comment trouver un stage rapidement ?", "Augmente le volume et passe au contact direct : une dizaine de candidatures personnalisées par jour, un appel deux ou trois jours après chaque envoi, des visites sur place dans les commerces et les hôtels, et des petites entreprises qui décident vite. Élargis aussi ta recherche à un domaine voisin, une autre ville ou une durée plus courte, et relance les entreprises restées sans réponse."],
      ["Quel est le meilleur site pour trouver un stage ?", "Il n’y en a pas un seul. Combine un site public comme 1jeune1solution, la plateforme de ton école (souvent JobTeaser), LinkedIn et un site de ton secteur. Sur Stagavis, les étudiants qui précisent leur canal ont surtout trouvé leur place par candidature spontanée, par le réseau ou par l’école : les sites d’offres ne montrent qu’une partie des places."],
      ["Quand faut-il commencer à chercher un stage ?", "Plusieurs mois avant la date de début : trois à six mois pour un stage en France, environ six mois pour un stage à l’étranger, où s’ajoutent le visa et l’accord de l’école. La convention de stage, obligatoire, doit être signée par toi, l’entreprise et ton établissement avant le premier jour, ce qui prend aussi du temps."],
      ["Comment trouver un stage quand on n’a pas de réseau ?", "Le réseau se construit pendant la recherche : écris aux anciens de ton école passés par l’entreprise visée, dis à ton entourage précisément ce que tu cherches, contacte une personne de l’équipe sur LinkedIn et va aux forums de ton école. Et mise sur la candidature spontanée : elle ne demande aucun contact, seulement un message personnalisé envoyé à la bonne personne."],
      ["Combien de candidatures envoyer pour trouver un stage ?", "Il n’existe pas de chiffre officiel. Les étudiants qui témoignent sur Stagavis conseillent surtout de ne pas attendre une seule réponse et d’envoyer beaucoup de candidatures personnalisées, par vagues, en relançant celles qui restent sans réponse après 8 à 10 jours. Une liste de 30 à 50 entreprises ciblées est une bonne base de départ."],
      ["Que faire si je ne trouve pas de stage ?", "Préviens ton école tôt : le service des stages peut te transmettre des offres ou des contacts. Élargis ta recherche (domaine voisin, autre ville, durée plus courte), relance les entreprises qui t’ont répondu « pas maintenant » et revois ton CV et ton message avec quelqu’un. Pense aussi aux PME, moins sollicitées que les grands groupes."],
      ["Combien de temps peut durer un stage ?", "Au plus 6 mois, soit 924 heures de présence, par organisme d’accueil et par année d’enseignement, selon Service-Public. Au-delà de deux mois dans le même organisme, le stage doit être gratifié. Un stage se fait toujours avec une convention signée entre l’étudiant, l’entreprise et l’établissement d’enseignement."],
    ],
  };

  // ---------- Stage ou alternance (19/12/2026) ----------
  const srcApprenti = ext("https://www.service-public.gouv.fr/particuliers/vosdroits/F2918", "Service-Public, contrat d’apprentissage et rémunération de l’apprenti (fiche vérifiée le 1er décembre 2026)");
  const srcSmic = ext("https://www.service-public.gouv.fr/particuliers/vosdroits/F2300", "Service-Public, montant du Smic (décret n° 2026-1082 du 25 novembre 2026)");
  const srcPro = ext("https://www.service-public.gouv.fr/particuliers/vosdroits/F15478", "Service-Public, contrat de professionnalisation (fiche vérifiée le 1er décembre 2026)");
  const srcGratCT = ext("https://code.travail.gouv.fr/fiche-ministere-travail/les-stages-etudiants-en-milieu-professionnel", "Code du travail numérique, stages étudiants");
  const srcLBA = ext("https://labonnealternance.apprentissage.beta.gouv.fr/", "La bonne alternance");
  const SMIC_M = SMIC.mois; // Smic mensuel brut, 35 h : src/data/salaires.mjs
  const euro = (v) => `${(Math.round(v * 100) / 100).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
  const APP = [["16 à 17 ans", [27, 39, 55]], ["18 à 20 ans", [43, 51, 67]], ["21 à 25 ans", [53, 61, 78]], ["26 ans et plus", [100, 100, 100]]];
  const appTable = `<div class="gtable"><table><caption>Salaire minimum brut mensuel de l’apprenti, pour 35 heures par semaine, sur la base du Smic au 1er décembre 2026</caption><thead><tr><th scope="col">Âge</th><th scope="col">1re année</th><th scope="col">2e année</th><th scope="col">3e année</th></tr></thead><tbody>${APP.map(([age, P]) => `<tr><th scope="row">${age}</th>${P.map((p) => `<td><b>${p} %</b><span>${euro((SMIC_M * p) / 100)}</span></td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  const cmpTable = `<div class="gtable"><table><caption>Stage et alternance : les différences principales</caption><thead><tr><th scope="col"></th><th scope="col">Stage</th><th scope="col">Alternance (apprentissage)</th></tr></thead><tbody>
<tr><th scope="row">Statut</th><td>Étudiant, pas salarié</td><td>Salarié de l’entreprise et étudiant</td></tr>
<tr><th scope="row">Document</th><td>Convention de stage (toi, l’entreprise, l’école)</td><td>Contrat de travail (CDD ou CDI)</td></tr>
<tr><th scope="row">Durée</th><td>6 mois au plus par entreprise et par année d’enseignement</td><td>6 mois à 3 ans</td></tr>
<tr><th scope="row">Argent</th><td>Gratification obligatoire au-delà de 2 mois : 4,50 € par heure au minimum</td><td>Salaire de 27 % à 100 % du Smic selon l’âge et l’année</td></tr>
<tr><th scope="row">Rythme</th><td>Une période en entreprise dans l’année d’études</td><td>Allers-retours entre l’entreprise et le centre de formation, au moins 25 % du temps en formation</td></tr>
<tr><th scope="row">Congés</th><td>Selon la convention</td><td>5 semaines de congés payés par an</td></tr>
</tbody></table></div>`;
  const ALT = byType("Alternance"), STG = byType("Stage");
  const altPaid = ALT.filter(isPaid).length, stgPaid = STG.filter(isPaid).length;
  const altCh = Object.entries(ALT.reduce((m, x) => (x.channel ? ((m[chOf(x)] = (m[chOf(x)] || 0) + 1), m) : m), {})).sort((p, q) => q[1] - p[1]);
  const altQ = ALT.filter((x) => (x.advice || "").length > 20);
  const g15 = {
    slug: "stage-ou-alternance",
    cat: "organiser-son-stage",
    short: "Stage ou alternance",
    photo: "guide-alternance",
    author: { name: "Yohanin Thirion", role: "cofondateur de Stagavis" },
    published: "2026-12-19",
    modified: "2026-12-19",
    title: "Stage ou alternance : différences, salaire, que choisir | Stagavis",
    h1: "Stage ou alternance : les différences, le salaire et comment choisir",
    description: "Stage ou alternance : statut, durée, salaire de l’apprenti selon l’âge, gratification du stagiaire, et ce que déclarent les étudiants. Le comparatif pour choisir.",
    lead: "Stage et alternance mettent tous les deux un pied en entreprise, mais ce ne sont pas les mêmes règles : statut, durée, argent, rythme. Voici les différences, avec les montants officiels à jour et ce que racontent les étudiants passés par l’un ou l’autre.",
    brief: `La différence entre stage et alternance est d’abord juridique : le stagiaire reste étudiant et signe une convention de stage, alors que l’alternant est salarié, avec un contrat de travail de 6 mois à 3 ans. Le stagiaire touche une gratification minimale de 4,50 € par heure, obligatoire seulement au-delà de deux mois ; l’apprenti touche un salaire de 27 % à 100 % du Smic selon son âge et son année de contrat, soit ${euro(SMIC_M * 0.53)} brut par mois en 1re année entre 21 et 25 ans (Smic au 1er décembre 2026). Sur Stagavis, ${altPaid} des ${ALT.length} alternants déclarent un salaire, contre ${stgPaid} des ${STG.length} stagiaires.`,
    sections: [
      ["Stage ou alternance : la différence en une phrase", `<p>En stage, tu restes étudiant et tu découvres une entreprise pendant quelques semaines ou quelques mois ; en alternance, tu deviens salarié de l’entreprise pendant toute ta formation, en alternant périodes de travail et périodes de cours.</p>
<p>Tout le reste en découle. Le stagiaire signe une <b>convention de stage</b> avec son école et l’entreprise : il n’a pas de salaire mais une gratification, et il ne cotise pas au chômage (${srcGratCT}). L’alternant signe un <b>contrat de travail</b>, le plus souvent un contrat d’apprentissage : il a un salaire, des congés payés et les droits d’un salarié (${srcApprenti}).</p>
<p>On parle ici surtout de l’apprentissage, le contrat d’alternance le plus courant pour les étudiants. Le contrat de professionnalisation, l’autre forme d’alternance, est expliqué plus bas.</p>`],
      ["Tableau comparatif stage et alternance", `<p>Ce tableau résume les règles de 2026 et 2027 pour un étudiant en France. Les détails et les exceptions sont dans les sections suivantes.</p>
${cmpTable}
<p>Sources : ${srcF16734} ; ${srcApprenti}.</p>`],
      ["Le statut : étudiant ou salarié", `<p>Le stagiaire n’est pas salarié : il reste étudiant, rattaché à son établissement, qui valide le stage dans son cursus. L’alternant est salarié de l’entreprise, avec un contrat de travail, et il est en même temps inscrit dans un centre de formation.</p>
<ul>
<li><b>En stage</b> : la convention est signée par toi, l’entreprise, ton établissement, ton enseignant référent et ton tuteur, avant le premier jour (${srcF16734}). Les missions doivent avoir un lien avec ta formation.</li>
<li><b>En alternance</b> : le contrat d’apprentissage est un CDD de 6 mois à 3 ans, ou un CDI qui commence par une période d’apprentissage. Il est ouvert de 16 à 29 ans révolus, avec des exceptions (personnes handicapées, sportifs de haut niveau, création d’entreprise…) (${srcApprenti}).</li>
<li><b>Le tuteur</b> : en stage, un tuteur dans l’entreprise et un enseignant référent à l’école. En apprentissage, un maître d’apprentissage dans l’entreprise.</li>
</ul>
<p>Le <a href="/guides/convention-de-stage">guide de la convention de stage</a> détaille qui signe quoi, et dans quels délais.</p>`],
      ["Durée et rythme : quelques mois ou plusieurs années", `<p>Un stage dure au plus 6 mois, soit 924 heures de présence, par entreprise et par année d’enseignement (${srcF16734}). Une alternance dure en général toute la formation : de 6 mois à 3 ans pour un contrat d’apprentissage (${srcApprenti}).</p>
<ul>
<li><b>Le rythme de l’alternance</b> : la formation au centre représente au moins 25 % de la durée totale du contrat. Selon les écoles, le rythme est par exemple de 2 jours en cours et 3 jours en entreprise, ou d’un mois et un mois.</li>
<li><b>Le temps de travail</b> : un apprenti travaille 35 heures par semaine, temps de formation compris, comme les autres salariés.</li>
<li><b>Le stage</b> : une seule période en entreprise, à temps plein le plus souvent, placée dans ton année d’études.</li>
</ul>
<p>Concrètement : en alternance, tu suis tes cours et tu travailles toute l’année, avec moins de vacances que tes camarades en formation classique. En stage, tu as une coupure nette entre l’école et l’entreprise.</p>`],
      ["Salaire de l’apprenti : la grille selon l’âge et l’année", `<p>Le salaire minimum d’un apprenti est un pourcentage du Smic, qui dépend de ton âge et de ton année de contrat. À partir de 21 ans, c’est le Smic ou, s’il est plus élevé, le salaire minimum prévu par la convention collective de l’entreprise qui sert de base (${srcApprenti}).</p>
${appTable}
<p>Les montants sont calculés sur le Smic mensuel brut de ${euro(SMIC_M)}, en vigueur depuis le 1er décembre 2026 (${srcSmic}). Ils changeront à la prochaine revalorisation du Smic : les pourcentages, eux, restent les mêmes.</p>
<ul>
<li><b>Ton anniversaire</b> : le passage dans la tranche d’âge suivante prend effet le 1er jour du mois qui suit.</li>
<li><b>Un contrat qui en prolonge un autre</b> : si ton nouveau contrat dure 1 an ou moins et prépare un diplôme de même niveau, dans le prolongement direct du précédent, la rémunération est majorée de 15 points.</li>
<li><b>Les cotisations</b> : pour un contrat commencé depuis le 1er mars 2025, ton salaire est exonéré de cotisations salariales dans la limite de 50 % du Smic. Au-delà, la part qui dépasse est soumise à cotisations : ton net est donc un peu plus bas que ton brut.</li>
<li><b>L’impôt sur le revenu</b> : le salaire de l’apprenti est exonéré dans la limite du montant annuel du Smic.</li>
</ul>`],
      ["Gratification du stagiaire : combien en 2027", `<p>Un stage de plus de deux mois dans la même entreprise doit être gratifié : au minimum 4,50 € par heure de présence en 2027, comme en 2026. Un stage de deux mois ou moins peut ne pas être payé du tout.</p>
<ul>
<li><b>Le montant</b> : ${euro(4.5 * 7 * 22)} pour un mois de 22 jours à 7 heures, ${euro(4.5 * 7 * 20)} pour 20 jours.</li>
<li><b>Brut ou net</b> : au minimum légal, la gratification n’est soumise ni à cotisations ni à CSG ou CRDS : tu touches le montant calculé.</li>
<li><b>Impôt</b> : elle est exonérée dans la limite du montant annuel du Smic (${srcGratCT}).</li>
</ul>
<p>Pour un apprenti de 21 ans en 1re année, la comparaison est nette : ${euro(SMIC_M * 0.53)} brut par mois au minimum, contre ${euro(4.5 * 7 * 22)} pour un stagiaire payé au minimum un mois de 22 jours. Le calcul détaillé est dans <a href="/guides/gratification-de-stage">le guide de la gratification de stage</a>, et <a href="/simulateur-gratification-stage">le simulateur</a> fait le calcul mois par mois avec tes dates.</p>`],
      ["Ce que déclarent les stagiaires et les alternants sur Stagavis", `<p>Les témoignages publiés sur Stagavis confirment l’écart d’argent entre les deux. Sur ${ALT.length} alternants, ${altPaid} déclarent un salaire ; sur ${STG.length} stagiaires, ${stgPaid} déclarent une gratification ou un salaire, les autres ont fait un stage non rémunéré ou n’ont pas répondu.</p>
${ALT.length ? `<h3>En alternance (${ALT.length} témoignages)</h3>${payBars(ALT)}` : ""}
${STG.length ? `<h3>En stage (${STG.length} témoignages)</h3>${payBars(STG)}` : ""}
<p>Ces chiffres viennent des témoignages publiés, en France et à l’étranger, pas d’une enquête représentative. Ils mélangent des montants bruts et nets, déclarés par tranche.</p>
${ALT.length ? `<p>Les alternances racontées sur le site :</p>${tickets(ALT.slice(0, 4))}<p>Toutes les autres sont sur <a href="/experiences?q=alternance">la page des témoignages d’alternance</a>.</p>` : ""}`],
      ["Contrat d’apprentissage ou contrat de professionnalisation", `<p>L’alternance prend deux formes : le contrat d’apprentissage, qui prépare un diplôme ou un titre, et le contrat de professionnalisation, qui vise une qualification professionnelle. Pour un étudiant, l’apprentissage est le cas le plus fréquent.</p>
<ul>
<li><b>Contrat de professionnalisation, la durée</b> : en CDD, 6 à 12 mois au minimum, jusqu’à 24 mois si un accord de branche le prévoit, et jusqu’à 36 mois pour certains publics. La formation dure au moins 150 heures par an (${srcPro}).</li>
<li><b>La rémunération</b> : elle dépend de l’âge et du niveau de diplôme. Avant 21 ans, c’est au moins 55 % du Smic, ou 65 % avec un bac professionnel ou un diplôme de même niveau. Elle augmente ensuite avec l’âge : la fiche Service-Public donne le détail et un simulateur.</li>
</ul>
<p>Avant de signer, demande à ton école quel contrat elle propose : ce n’est pas toi qui choisis seul, la formation et l’entreprise doivent être d’accord.</p>`],
      ["Stage ou alternance : comment choisir", `<p>Choisis l’alternance si tu veux être payé toute l’année et passer longtemps dans la même entreprise ; choisis le stage si tu veux découvrir plusieurs entreprises, partir à l’étranger ou garder le rythme d’études classique.</p>
<ul>
<li><b>Ton budget</b> : l’alternance donne un salaire toute l’année. Un stage court peut ne rien rapporter.</li>
<li><b>L’expérience</b> : l’alternance donne une ou plusieurs années dans une même entreprise ; les stages permettent de voir plusieurs entreprises, voire plusieurs pays.</li>
<li><b>Le rythme</b> : l’alternance demande de tenir les cours et le travail en même temps, avec moins de vacances.</li>
<li><b>L’étranger</b> : un stage à l’étranger se fait avec une convention${nA ? ` : sur Stagavis, ${A.filter((x) => x.type === "Stage").length} des ${nA} témoignages hors de France racontent un stage` : ""} (voir <a href="/guides/stage-a-l-etranger">le guide du stage à l’étranger</a>).</li>
<li><b>Ta formation</b> : toutes les formations ne sont pas ouvertes en alternance. Vérifie auprès de ton école, et avant la rentrée : il faut trouver l’entreprise pour commencer.</li>
</ul>
${altQ.length ? `<p>Ce que conseillent les alternants qui témoignent sur le site :</p>${altQ.slice(0, 2).map(quote).join("")}` : ""}`],
      ["Trouver une alternance ou un stage", `<p>La recherche se fait de la même façon pour les deux : candidatures spontanées, réseau, école et sites d’offres. Pour l’alternance, le site public ${srcLBA} rassemble les offres et les entreprises susceptibles de recruter des apprentis.</p>
${altCh.length ? `<p>Les alternants qui témoignent sur Stagavis ont trouvé leur entreprise ainsi : ${lst1(altCh.map(([c, n]) => `${esc(CH_LABEL[c] || c.toLowerCase())} (${n})`))}.</p>` : ""}
<p>Pour la méthode complète, lis <a href="/guides/trouver-un-stage">comment trouver un stage</a> et <a href="/guides/candidature-spontanee">le guide de la candidature spontanée</a> : ils valent aussi pour l’alternance. Les <a href="/entreprises">entreprises qui accueillent des stagiaires et des alternants</a> sont dans l’annuaire du site.</p>
<p>Et quand ton contrat ou ton stage sera fini, <a href="/partager">raconte-le sur Stagavis</a> : le salaire, le rythme et l’ambiance aideront ceux qui hésitent entre les deux.</p>`],
    ],
    after: cta,
    faq: [
      ["Quelle est la différence entre un stage et une alternance ?", "Le stagiaire reste étudiant : il signe une convention de stage avec son école et l’entreprise, pour 6 mois au plus par entreprise et par année d’enseignement, et touche une gratification au-delà de deux mois. L’alternant est salarié : il signe un contrat de travail de 6 mois à 3 ans, touche un salaire calculé en pourcentage du Smic et alterne entreprise et centre de formation."],
      ["Combien gagne un apprenti en 2027 ?", "Le minimum va de 27 % à 100 % du Smic selon l’âge et l’année de contrat. Sur la base du Smic au 1er décembre 2026 (1 897,35 € brut par mois), un apprenti de 18 à 20 ans touche au moins 815,86 € brut en 1re année, et un apprenti de 21 à 25 ans au moins 1 005,60 €. Ces montants suivent les revalorisations du Smic."],
      ["Un stagiaire est-il payé ?", "Seulement si le stage dure plus de deux mois dans la même entreprise, au sein de la même année d’enseignement. La gratification minimale est alors de 4,50 € par heure de présence en 2027, soit 693 € pour un mois de 22 jours à 7 heures. Un stage de deux mois ou moins peut ne pas être rémunéré, et l’entreprise reste libre de payer plus."],
      ["Le salaire d’un apprenti est-il imposable ?", "Le salaire de l’apprenti est exonéré d’impôt sur le revenu dans la limite du montant annuel du Smic. Côté cotisations, pour un contrat commencé depuis le 1er mars 2025, l’exonération de cotisations salariales est limitée à 50 % du Smic : au-delà, une partie du salaire est soumise à cotisations, et le net est un peu plus bas que le brut."],
      ["Combien de temps dure une alternance ?", "Un contrat d’apprentissage dure de 6 mois à 3 ans en CDD, voire 4 ans dans certains cas, ou peut être un CDI qui commence par une période d’apprentissage. La formation au centre représente au moins 25 % de la durée du contrat. Un contrat de professionnalisation dure de 6 à 12 mois au minimum, jusqu’à 24 ou 36 mois selon les cas."],
      ["Peut-on faire une alternance après 25 ans ?", "Oui. Le contrat d’apprentissage est ouvert jusqu’à 29 ans révolus, et au-delà dans certains cas : personnes handicapées, sportifs de haut niveau, projet de création d’entreprise. À partir de 26 ans, le salaire minimum de l’apprenti est de 100 % du Smic, ou du minimum de la convention collective s’il est plus élevé."],
      ["Stage ou alternance, que choisir ?", "L’alternance convient si tu veux un salaire et une longue expérience dans une même entreprise, en acceptant un rythme chargé. Le stage convient si tu veux découvrir plusieurs entreprises, partir à l’étranger ou garder un rythme d’études classique. Vérifie d’abord que ta formation est ouverte en alternance."],
    ],
  };

  // ---------- Droits du stagiaire (19/12/2026) ----------
  const srcF1911 = ext("https://www.service-public.gouv.fr/particuliers/vosdroits/F1911", "Service-Public, durée du travail d’un salarié à temps plein (fiche vérifiée le 25 septembre 2025)");
  const srcF990 = ext("https://www.service-public.gouv.fr/particuliers/vosdroits/F990", "Service-Public, repos quotidien (fiche vérifiée le 20 septembre 2023)");
  const srcF2327 = ext("https://www.service-public.gouv.fr/particuliers/vosdroits/F2327", "Service-Public, repos hebdomadaire (fiche vérifiée le 26 octobre 2023)");
  const srcF19846 = ext("https://www.service-public.gouv.fr/particuliers/vosdroits/F19846", "Service-Public, remboursement des frais de transport (fiche vérifiée le 28 octobre 2026)");
  const srcDreets = ext("https://ara.dreets.gouv.fr/sites/dreets-auv-ra/files/files-spip/pdf/duree_du_travail_des_stagiaires_v3_14.09_2023-2.pdf", "DREETS Auvergne-Rhône-Alpes (ministère du Travail), réglementation applicable aux stagiaires, 14 septembre 2023");
  const srcCTN = ext("https://code.travail.gouv.fr/fiche-ministere-travail/les-stages-etudiants-en-milieu-professionnel", "Code du travail numérique, stages étudiants (mis à jour le 8 décembre 2026)");
  const longSt = STG.filter((x) => ["3 à 4 mois", "5 à 6 mois"].includes(x.duration)).length;
  const horQ = X.filter((x) => /horaire/i.test(x.advice || ""));
  const droitsTable = `<div class="gtable"><table><caption>Les droits du stagiaire en France, en un coup d’œil</caption><thead><tr><th scope="col">Sujet</th><th scope="col">Ce que prévoit la loi</th></tr></thead><tbody>
<tr><th scope="row">Statut</th><td>Pas salarié : étudiant, avec une convention de stage signée</td></tr>
<tr><th scope="row">Durée</th><td>6 mois au plus (924 heures) par entreprise et par année d’enseignement</td></tr>
<tr><th scope="row">Horaires</th><td>Mêmes maximums et mêmes repos que les salariés, pas d’heures supplémentaires</td></tr>
<tr><th scope="row">Gratification</th><td>Obligatoire au-delà de 2 mois : 4,50 € par heure au minimum, versée chaque mois</td></tr>
<tr><th scope="row">Congés</th><td>Prévus par la convention si le stage dépasse 2 mois ; rémunérés si l’entreprise le décide</td></tr>
<tr><th scope="row">Repas</th><td>Accès au restaurant d’entreprise ou aux titres-restaurant, comme les salariés</td></tr>
<tr><th scope="row">Transport</th><td>Prise en charge de l’abonnement de transport public, comme les salariés</td></tr>
<tr><th scope="row">CSE</th><td>Accès aux activités sociales et culturelles</td></tr>
<tr><th scope="row">Fin du stage</th><td>Attestation de stage remise par l’entreprise</td></tr>
</tbody></table></div>`;
  const g16 = {
    slug: "droits-du-stagiaire",
    cat: "organiser-son-stage",
    short: "Droits du stagiaire",
    photo: "guide-droits",
    author: { name: "Yohanin Thirion", role: "cofondateur de Stagavis" },
    published: "2026-12-19",
    modified: "2026-12-26",
    title: "Droits du stagiaire : horaires, tickets resto, transport | Stagavis",
    h1: "Droits du stagiaire : horaires, tickets resto, transport et tâches interdites",
    description: "Droits du stagiaire en 2027 : horaires et repos, tickets restaurant, transport, tâches interdites, accident, fin de stage. Ce que dit la loi, et que faire.",
    lead: "Un stagiaire n’est pas salarié, mais il n’est pas sans droits : horaires, repos, repas, transport, tâches interdites. Voici ce que prévoit la loi française, point par point, et ce que tu peux faire si ce n’est pas respecté.",
    brief: `Le stagiaire n’est pas salarié, mais la loi lui donne plusieurs droits des salariés : les mêmes durées maximales de présence et les mêmes repos, l’accès au restaurant d’entreprise ou aux titres-restaurant, la prise en charge de son abonnement de transport et l’accès aux activités du CSE. Il ne peut pas faire d’heures supplémentaires ni remplacer un salarié. Au-delà de deux mois, il touche au moins 4,50 € par heure de présence et la convention doit prévoir des congés. Sur Stagavis, ${longSt} des ${STG.length} stages racontés durent plus de deux mois.`,
    sections: [
      ["Le stagiaire est-il un salarié ?", `<p>Non : le stagiaire reste étudiant. Il n’a pas de contrat de travail mais une convention de stage, signée par lui, l’entreprise, son établissement, son enseignant référent et son tuteur (${srcF16734}).</p>
<p>Pourtant, plusieurs règles du Code du travail et du Code de l’éducation s’appliquent à lui : elles lui donnent des droits et visent à éviter qu’un stagiaire occupe un vrai emploi à la place d’un salarié (${srcDreets}). Le stage doit faire partie d’un cursus de formation, et la convention en fixe les conditions : missions, dates, horaires, gratification, congés (${srcCTN}).</p>
<p>Si tu hésites encore entre stage et contrat de travail, le <a href="/guides/stage-ou-alternance">comparatif stage ou alternance</a> détaille les différences de statut.</p>`],
      ["Les droits du stagiaire en un tableau", `<p>Voici l’essentiel des droits d’un stagiaire étudiant en France en 2026 et 2027. Chaque ligne est détaillée dans les sections suivantes.</p>
${droitsTable}
<p>Sources : ${srcF16734} ; ${srcDreets}.</p>`],
      ["Horaires et temps de présence du stagiaire", `<p>Le stagiaire suit les mêmes règles que les salariés pour les durées maximales de présence par jour et par semaine, le travail de nuit, le repos quotidien et hebdomadaire et les jours fériés. En revanche, il ne peut pas faire d’heures supplémentaires, puisqu’il n’a pas de contrat de travail (${srcDreets}).</p>
<p>Pour un adulte, ces maximums sont ceux des salariés à temps plein :</p>
<ul>
<li><b>10 heures par jour</b> au plus, et <b>48 heures</b> sur une même semaine ou 44 heures en moyenne sur 12 semaines (${srcF1911}).</li>
<li><b>20 minutes de pause</b> au moins dès 6 heures de présence d’affilée.</li>
<li><b>11 heures de repos</b> consécutives entre deux journées (${srcF990}).</li>
<li><b>Un repos hebdomadaire</b> d’au moins 24 heures, auxquelles s’ajoutent les 11 heures de repos quotidien, en principe le dimanche (${srcF2327}).</li>
</ul>
<p>Tes horaires et ta durée de présence par semaine sont écrits dans la convention, et l’entreprise doit tenir un décompte de tes heures de présence. Si tu as moins de 18 ans, les règles des jeunes travailleurs s’appliquent : 8 heures par jour et 35 heures par semaine au plus, 12 heures de repos quotidien (${srcDreets}).</p>
${horQ.slice(0, 1).map(quote).join("")}`],
      ["S’absenter pendant un stage", `<p>Au-delà de deux mois de stage, la convention doit prévoir la possibilité de t’absenter et de prendre des jours. La loi ne fixe ni leur nombre ni leur paiement (${srcF16734}). Combien en demander, comment les demander, que faire en cas de refus : tout est dans <a href="/guides/conges-stagiaire">le guide des congés du stagiaire</a>.</p>
<p>Pour un examen ou un cours, préviens ton tuteur dès que tu connais la date, et vérifie ce que prévoit la convention.</p>`],
      ["Gratification : quand et comment elle est versée", `<p>La gratification est obligatoire quand le stage dure plus de deux mois, soit plus de 308 heures, consécutives ou non, dans la même année d’enseignement. Elle est due dès le premier jour et versée chaque mois (${srcDreets}).</p>
<ul>
<li><b>Le minimum</b> : 4,50 € par heure de présence en 2027, comme en 2026.</li>
<li><b>Le versement</b> : à la fin de chaque mois, pas en une fois à la fin du stage (${srcF16734}).</li>
<li><b>Brut et net</b> : au minimum légal, pas de cotisations ni de CSG : tu touches le montant calculé.</li>
</ul>
<p>Le calcul mois par mois, les cas particuliers et ce que déclarent les étudiants sont dans <a href="/guides/gratification-de-stage">le guide de la gratification de stage</a>. Pour ton montant exact, utilise <a href="/simulateur-gratification-stage">le simulateur de gratification</a>.</p>`],
      ["Tickets restaurant, transport et CSE : les avantages du stagiaire", `<p>Le stagiaire a accès au restaurant d’entreprise ou aux titres-restaurant, à la prise en charge de ses frais de transport et aux activités sociales et culturelles du CSE, dans les mêmes conditions que les salariés (${srcF16734}).</p>
<ul>
<li><b>Les titres-restaurant</b> : si l’entreprise en donne à ses salariés, tu y as droit aussi, dans les mêmes conditions.</li>
<li><b>Le transport</b> : si tu prends les transports en commun, l’entreprise doit rembourser une partie de ton abonnement. Pour les salariés, c’est 50 % du tarif de l’abonnement (annuel, mensuel ou hebdomadaire), sur le trajet le plus court ; les tickets à l’unité ne sont pas remboursés (${srcF19846}).</li>
<li><b>La voiture ou le vélo</b> : la prise en charge des frais de transport personnels est facultative. Si l’entreprise la met en place pour ses salariés, les stagiaires en profitent aussi.</li>
<li><b>Le CSE</b> : les activités sociales et culturelles, selon ce que propose le comité de l’entreprise.</li>
</ul>
<p>Pense à demander ces avantages dès le premier jour, avec ton justificatif d’abonnement : ils ne sont pas toujours proposés spontanément aux stagiaires.</p>`],
      ["Ce que l’entreprise ne peut pas te demander", `<p>Un stagiaire ne doit pas occuper un vrai emploi. La loi interdit de lui confier (${srcF16734}) :</p>
<ul>
<li><b>un poste permanent</b> de l’entreprise ;</li>
<li><b>le remplacement d’un salarié</b> absent, suspendu ou licencié ;</li>
<li><b>un surcroît temporaire d’activité</b>, comme un rush à absorber ;</li>
<li><b>un emploi saisonnier</b> ;</li>
<li><b>des tâches dangereuses</b> pour sa santé ou sa sécurité.</li>
</ul>
<p>Tes missions doivent correspondre à celles écrites dans la convention et avoir un lien avec ta formation. L’entreprise ne peut pas non plus te sanctionner comme un salarié : elle peut, avec ton établissement, suspendre ou arrêter le stage dans les conditions prévues par la convention (${srcDreets}).</p>`],
      ["Maladie, accident ou stage interrompu", `<p>Un stage interrompu n’est pas forcément perdu : ton établissement peut le valider s’il a été arrêté pour maladie, accident, grossesse, paternité ou adoption, parce que la convention n’a pas été respectée, ou parce que l’entreprise y a mis fin (${srcF16734}).</p>
<ul>
<li><b>Préviens tout de suite</b> ton tuteur et ton enseignant référent, et garde une trace écrite (mail).</li>
<li><b>En cas d’accident</b> pendant le stage ou sur le trajet, signale-le le jour même à l’entreprise et à ton école : la convention précise la protection sociale qui s’applique.</li>
<li><b>Reporter la fin du stage</b> est possible si tous les signataires de la convention sont d’accord.</li>
<li><b>Rompre la convention</b> : les conditions de suspension et de résiliation sont écrites dans la convention. Relis-les, passe toujours par ton école et suis <a href="/guides/rompre-convention-de-stage">notre marche à suivre</a>.</li>
</ul>
<p>Le <a href="/guides/convention-de-stage">guide de la convention de stage</a> détaille ce qu’elle doit contenir.</p>`],
      ["À la fin du stage : attestation, évaluation, retraite", `<p>À la fin du stage, l’entreprise doit te remettre une <b>attestation de stage</b>, qui indique la durée totale du stage et, s’il y a lieu, le montant total de la gratification versée (${srcF16734}). Garde-la précieusement : elle prouve ton expérience et peut te servir pour ta retraite.</p>
<ul>
<li><b>L’évaluation</b> : tu évalues la qualité de l’accueil dans l’entreprise et tu transmets ce document à ton établissement. Cette évaluation n’entre pas en compte dans l’obtention de ton diplôme.</li>
<li><b>La retraite</b> : certains stages peuvent être pris en compte pour la retraite. L’attestation de stage te servira à faire la démarche.</li>
<li><b>Le rapport</b> : si ton école en demande un, lis <a href="/guides/rapport-de-stage">le guide du rapport de stage</a>.</li>
</ul>
<p>Et pour aider ceux qui viendront après toi, <a href="/partager">raconte ton stage sur Stagavis</a> : horaires, ambiance, gratification, ce que tu as vraiment fait.</p>`],
      ["Que faire si tes droits ne sont pas respectés ?", `<p>Commence par en parler, puis fais intervenir ton école : c’est elle qui a signé la convention avec l’entreprise, et ton enseignant référent est là pour ça.</p>
<ol>
<li><b>Parle à ton tuteur</b> : beaucoup de problèmes (horaires, tickets restaurant, transport) viennent d’un oubli. Appuie-toi sur ta convention.</li>
<li><b>Écris à ton enseignant référent</b> si rien ne change : décris les faits, avec les dates.</li>
<li><b>Contacte le service des stages</b> de ton école, qui peut joindre l’entreprise et, si besoin, mettre fin à la convention.</li>
<li><b>L’administration peut sanctionner</b> : une entreprise qui ne respecte pas les règles des stages risque une amende administrative pouvant aller jusqu’à 2 000 € par stagiaire, et 4 000 € en cas de récidive dans l’année (${srcF16734}).</li>
</ol>
<p>Avant ton prochain stage, lis les témoignages des anciens stagiaires de l’entreprise dans <a href="/entreprises">l’annuaire de Stagavis</a> : horaires, ambiance et gratification y sont racontés par ceux qui y sont passés. Pour trouver la suite, <a href="/guides/trouver-un-stage">comment trouver un stage</a> et <a href="/offres">les offres du moment</a>.</p>`],
    ],
    after: cta,
    faq: [
      ["Un stagiaire a-t-il droit aux tickets restaurant ?", "Oui. Le stagiaire a accès au restaurant d’entreprise ou aux titres-restaurant dans les mêmes conditions que les salariés. Si l’entreprise donne des titres-restaurant à ses salariés, elle doit aussi en donner à ses stagiaires. Demande-les dès ton arrivée : ils ne sont pas toujours proposés spontanément."],
      ["Combien d’heures peut travailler un stagiaire ?", "Le stagiaire suit les durées maximales des salariés : pour un adulte, 10 heures par jour et 48 heures sur une même semaine, ou 44 heures en moyenne sur 12 semaines, avec 11 heures de repos entre deux journées. Il ne peut pas faire d’heures supplémentaires. Ses horaires sont écrits dans la convention, et l’entreprise doit décompter ses heures de présence."],
      ["L’entreprise doit-elle rembourser le transport d’un stagiaire ?", "Oui, s’il utilise les transports en commun : l’entreprise prend en charge une partie de son abonnement, dans les mêmes conditions que pour les salariés, soit 50 % du tarif de l’abonnement sur le trajet le plus court. Les tickets à l’unité ne sont pas remboursés. La prise en charge des frais de voiture ou de vélo est facultative."],
      ["Un stagiaire peut-il travailler le week-end ou le soir ?", "Le stagiaire suit les règles des salariés pour le travail de nuit, le repos hebdomadaire et les jours fériés. Le repos hebdomadaire est d’au moins 24 heures, en principe le dimanche, avec des dérogations selon les secteurs. Ses horaires doivent figurer dans la convention : en cas de doute, vérifie-les avec ton école avant de signer."],
      ["Que peut-on interdire de confier à un stagiaire ?", "La loi interdit de confier à un stagiaire un poste permanent, le remplacement d’un salarié absent, suspendu ou licencié, un surcroît temporaire d’activité, un emploi saisonnier ou des tâches dangereuses pour sa santé ou sa sécurité. Ses missions doivent correspondre à la convention et à sa formation."],
      ["Que faire si mon stage se passe mal ?", "Parle d’abord à ton tuteur en t’appuyant sur ta convention, puis écris à ton enseignant référent en décrivant les faits et les dates. Le service des stages de ton école peut contacter l’entreprise et, si besoin, mettre fin à la convention. Un stage interrompu parce que la convention n’a pas été respectée peut être validé par ton établissement."],
    ],
  };

  // ---------- CV en anglais (19/12/2026) ----------
  const srcNCS = ext("https://nationalcareers.service.gov.uk/careers-advice/cv-sections", "National Careers Service, le service public britannique d’orientation : les sections d’un CV");
  const srcEuropass = ext("https://europass.europa.eu/fr/create-your-europass-cv", "Europass, l’outil de CV de l’Union européenne");
  const srcCECRL = ext("https://europass.europa.eu/fr/common-european-framework-reference-language-skills", "Europass, le cadre européen commun de référence pour les langues");
  const ANGLO = ["Irlande", "Royaume-Uni", "États-Unis", "Australie", "Malte", "Canada", "Nouvelle-Zélande"];
  const angloX = A.filter((x) => ANGLO.includes(x.country));
  const angloC = [...new Set(angloX.map((x) => x.country))];
  const visioA = A.filter((x) => /visio|vid[ée]o|téléphon|telephon|whatsapp/i.test(x.recruitment || ""));
  const engQ = X.filter((x) => /anglais|english|langue/i.test(x.advice || ""));
  const cvLinks = angloC.map((c) => { const cc = abCountries.find((k) => k.name === c); return cc ? `<a href="/destinations/${cc.slug}">${esc(inCountry(c))}</a>` : ""; }).filter(Boolean);
  const vocab = [["Stage", "Internship"], ["Stagiaire", "Intern"], ["Alternance", "Work-study programme (UK) / program (US)"], ["Expérience professionnelle", "Work experience"], ["Formation", "Education"], ["Compétences", "Skills"], ["Langues", "Languages"], ["Centres d’intérêt", "Interests"], ["Bénévolat", "Volunteering"], ["Licence", "Bachelor’s degree (3 years)"], ["Master", "Master’s degree"], ["En cours", "Expected [année] / In progress"], ["Langue maternelle", "Native speaker"], ["Courant", "Fluent"]];
  const vocabTable = `<div class="gtable"><table><caption>Le vocabulaire du CV en anglais</caption><thead><tr><th scope="col">En français</th><th scope="col">En anglais</th></tr></thead><tbody>${vocab.map(([f, e]) => `<tr><th scope="row">${f}</th><td>${e}</td></tr>`).join("")}</tbody></table></div>`;
  const g17 = {
    slug: "cv-en-anglais-stage",
    cat: "candidater",
    short: "CV en anglais",
    photo: "guide-cv-anglais",
    author: { name: "Yohanin Thirion", role: "cofondateur de Stagavis" },
    published: "2026-12-19",
    modified: "2026-12-19",
    title: "CV en anglais pour un stage : modèle et conseils | Stagavis",
    h1: "CV en anglais pour un stage : le modèle, le vocabulaire et les pièges",
    description: "CV en anglais pour un stage à l’étranger : les rubriques dans l’ordre, ce qu’il ne faut pas mettre, le vocabulaire, ton niveau et un modèle à adapter.",
    lead: "Pour un stage à l’étranger, traduire ton CV français ne suffit pas : les rubriques, l’ordre et ce qu’on y met changent. Voici comment écrire un CV en anglais d’étudiant, avec un modèle complet, le vocabulaire et les erreurs qui trahissent une traduction.",
    brief: `Un CV en anglais pour un stage tient en une page, sans photo ni âge, ni situation familiale ni nationalité : le service public britannique d’orientation conseille de ne pas les indiquer. Il commence par tes coordonnées et un court profil de deux ou trois lignes, puis ta formation (en premier quand tu as peu d’expérience), tes expériences en commençant par la plus récente, tes compétences et tes langues, avec un niveau du cadre européen (A1 à C2). ${angloX.length ? `Sur Stagavis, ${angloX.length} étudiants racontent un stage ou un job dans un pays où l’on candidate en anglais.` : ""}`,
    sections: [
      ["CV en anglais : ce qui change par rapport au CV français", `<p>Un CV en anglais n’est pas une traduction : c’est un CV construit selon les habitudes des recruteurs anglophones, plus centré sur ce que tu as fait et sur les résultats, et sans informations personnelles.</p>
<ul>
<li><b>Pas d’informations personnelles</b> : ni âge, ni date de naissance, ni situation familiale, ni nationalité. Le National Careers Service, le service public britannique d’orientation, conseille de ne pas les mettre (${srcNCS}).</li>
<li><b>Pas de photo</b> au Royaume-Uni, en Irlande ou aux États-Unis : c’est l’usage, et elle n’apporte rien au recruteur. Dans d’autres pays, renseigne-toi sur les habitudes locales.</li>
<li><b>Un profil en tête</b> : quelques lignes sous ton nom pour dire qui tu es et ce que tu cherches.</li>
<li><b>Des verbes d’action</b> : chaque expérience se lit comme une liste de réalisations, pas de tâches.</li>
<li><b>Des diplômes expliqués</b> : un recruteur étranger ne connaît pas forcément le BUT, la licence ou ton école. Donne l’équivalent et la durée.</li>
</ul>
<p>Pour le fond (quoi mettre quand on a peu d’expérience), le <a href="/guides/cv-stage-etudiant">guide du CV de stage</a> reste valable : ce guide-ci traite de la version anglaise.</p>`],
      ["Les rubriques d’un CV en anglais, dans l’ordre", `<p>Le service public britannique recommande cet ordre : coordonnées, introduction, formation, expérience, références. Quand tu débutes ou que ton expérience est courte, place ta formation juste après l’introduction (${srcNCS}).</p>
<ol>
<li><b>Contact details</b> : nom, ville et pays, téléphone avec l’indicatif (+33), mail, lien LinkedIn.</li>
<li><b>Profile</b> : deux ou trois lignes. Ton niveau d’études, ton domaine, le stage que tu cherches et tes dates.</li>
<li><b>Education</b> : diplôme, établissement, ville, années, avec l’équivalent anglais du diplôme. Ajoute les cours utiles pour le poste.</li>
<li><b>Work experience</b> : stages, jobs, alternance, de la plus récente à la plus ancienne, avec 2 à 4 puces chacune.</li>
<li><b>Skills</b> : logiciels, outils, compétences techniques.</li>
<li><b>Languages</b> : chaque langue avec son niveau.</li>
<li><b>Volunteering and interests</b> : bénévolat, sport, associations, s’ils disent quelque chose de toi.</li>
<li><b>References</b> : pas de coordonnées de tiers sur le CV. Écris « References available on request » et préviens tes référents (${srcNCS}).</li>
</ol>
<p>Côté forme, le National Careers Service conseille une police claire (Arial, Calibri ou Times New Roman), en taille 11 au moins, des titres et des puces.</p>`],
      ["Modèle de CV en anglais pour un stage", `<p>Voici une base à adapter. Remplace chaque [crochet], garde une seule page et enregistre-la en PDF, nommée « Prenom-Nom-CV.pdf ».</p>
<div class="template">
<p><b>[FIRST NAME LAST NAME]</b><br>[City], [Country] · +33 [phone] · [email] · linkedin.com/in/[profile]</p>
<p><b>PROFILE</b><br>[Second]-year [business / engineering / hospitality] student at [school], looking for a [6]-month internship in [field] from [month year]. [One strength linked to the job, e.g. used to working in English with international teams].</p>
<p><b>EDUCATION</b><br>[Degree in English] – [School], [City], France · [2025 – 2028 (expected)]<br>Relevant courses: [course], [course], [course].</p>
<p><b>WORK EXPERIENCE</b><br>[Job title] Intern – [Company], [City], [Country] · [Month year – Month year]<br>• [Action verb] [what you did] for [who], [result with a number if you have one].<br>• [Action verb] [task] using [tool].<br>[Job title] (part-time job) – [Company], [City] · [Month year – Month year]<br>• [Action verb] [task], [result].</p>
<p><b>SKILLS</b><br>[Software, tools, technical skills]</p>
<p><b>LANGUAGES</b><br>French: native · English: [C1] · [Spanish]: [B1]</p>
<p><b>VOLUNTEERING AND INTERESTS</b><br>[Association, role] · [Sport or activity, level]</p>
<p>References available on request.</p>
</div>
<p>Quelques verbes d’action utiles : <i>managed, organised, created, analysed, improved, coordinated, supported, launched, sold, welcomed</i>. Commence chaque puce par l’un d’eux, au passé pour une expérience terminée.</p>`],
      ["Le vocabulaire du CV en anglais", `<p>Les mots du CV français n’ont pas toujours d’équivalent exact. Voici les plus courants, à utiliser tels quels :</p>
${vocabTable}
<p>Pour un diplôme français, garde le nom d’origine et ajoute l’équivalent entre parenthèses, par exemple « Licence (Bachelor’s degree) in Economics ». Pour ton école, indique ce qu’elle est en quelques mots (« business school », « engineering school ») si son nom ne parle pas à l’étranger.</p>`],
      ["Indiquer ton niveau d’anglais sur ton CV", `<p>Indique ton niveau avec l’échelle européenne : le cadre européen commun de référence pour les langues compte six niveaux, de A1 (débutant) à C2 (maîtrise) (${srcCECRL}). C’est un repère compris par les recruteurs en Europe.</p>
<ul>
<li><b>Sois honnête</b> : ton niveau se verra dès l’entretien, souvent mené en anglais.</li>
<li><b>Ajoute une preuve</b> si tu en as une : un test passé avec son score et son année, un semestre à l’étranger, un stage en anglais.</li>
<li><b>Évite les mots vagues seuls</b> comme « good English » : un niveau (B2, C1) ou un score dit plus.</li>
</ul>
<p>Le site ${srcEuropass} permet aussi de créer un CV au format européen dans plusieurs langues : utile pour l’Union européenne, moins personnalisable qu’un CV fait toi-même.</p>
${engQ.slice(0, 2).map(quote).join("")}`],
      ["Royaume-Uni, Irlande ou États-Unis : les différences", `<p>Les règles de base sont les mêmes partout dans le monde anglophone : pas d’informations personnelles, un profil, des expériences tournées vers les résultats. Les différences tiennent surtout au vocabulaire et à l’orthographe.</p>
<ul>
<li><b>Le nom</b> : on parle de « CV » au Royaume-Uni et en Irlande, et plutôt de « resume » aux États-Unis et au Canada.</li>
<li><b>L’orthographe</b> : anglais britannique (organised, programme) pour le Royaume-Uni, l’Irlande ou Malte ; anglais américain (organized, program) pour les États-Unis. Choisis l’un et garde-le partout.</li>
<li><b>La longueur</b> : pour un stage, une page suffit dans tous les cas.</li>
<li><b>La lettre</b> : la « cover letter » reste souvent demandée. Les conseils du <a href="/guides/lettre-de-motivation-stage">guide de la lettre de motivation</a> s’appliquent, en plus court.</li>
</ul>
${cvLinks.length ? `<p>Pour voir comment les étudiants ont été recrutés dans ces pays, lis les témoignages de stage ${lst1(cvLinks)}.</p>` : ""}`],
      ["Les erreurs qui trahissent un CV traduit", `<p>Un recruteur repère vite un CV traduit mot à mot. Ces erreurs sont les plus fréquentes :</p>
<ul>
<li><b>La photo et la date de naissance</b> laissées par habitude.</li>
<li><b>« Stage » traduit par « stage »</b> : en anglais, un stage est une internship. Un « stage » est une scène de théâtre.</li>
<li><b>Les sigles français</b> non expliqués : BTS, BUT, DUT, IAE, CCI.</li>
<li><b>Les dates au format français</b> : écris « March 2026 » ou « Mar 2026 » plutôt que « 03/2026 », qui se lit différemment selon les pays.</li>
<li><b>Les phrases complètes avec « I »</b> : un CV en anglais se lit en puces courtes qui commencent par un verbe.</li>
<li><b>Les fautes</b> : fais relire ton CV par quelqu’un qui parle bien anglais, ou par le service international de ton école.</li>
</ul>`],
      ["Envoyer ton CV en anglais et passer l’entretien", `<p>Ton CV en anglais part avec un mail court en anglais, envoyé à une personne précise, au début de sa journée de travail dans son fuseau horaire.</p>
<ul>
<li><b>Le mail</b> : trois ou quatre phrases, avec le stage visé, tes dates et une raison de choisir cette entreprise. Le <a href="/guides/candidature-spontanee">guide de la candidature spontanée</a> donne la structure, valable en anglais.</li>
<li><b>La relance</b> : une semaine à dix jours plus tard, en anglais aussi (voir <a href="/guides/relancer-candidature-stage">quand et comment relancer</a>).</li>
<li><b>L’entretien</b> : prépare ta présentation et tes réponses en anglais, à voix haute.${visioA.length ? ` Sur Stagavis, ${visioA.length} des ${nA} étudiants partis à l’étranger racontent un recrutement par visio, téléphone ou WhatsApp : teste ta connexion et ton micro avant.` : ""} Le <a href="/guides/preparer-entretien-stage">guide pour préparer ton entretien de stage</a> t’aide à t’entraîner.</li>
</ul>
<p>Le reste du départ (convention, visa, logement, assurance) est dans <a href="/guides/stage-a-l-etranger">le guide du stage à l’étranger</a>. Et une fois rentré, <a href="/partager">raconte ton stage</a> pour aider ceux qui préparent le même départ.</p>`],
    ],
    after: cta,
    faq: [
      ["Faut-il mettre une photo sur un CV en anglais ?", "Non, en général. Au Royaume-Uni, en Irlande et aux États-Unis, l’usage est de ne pas mettre de photo. Le service public britannique d’orientation conseille aussi de ne pas indiquer l’âge, la date de naissance, la situation familiale ni la nationalité. Dans d’autres pays, renseigne-toi sur les habitudes locales avant d’envoyer ton CV."],
      ["Quelle longueur pour un CV en anglais pour un stage ?", "Une page suffit pour un stage. Un étudiant a rarement de quoi remplir deux pages utiles, et un recruteur parcourt vite chaque CV. Garde l’essentiel : coordonnées, profil de deux ou trois lignes, formation, expériences avec deux à quatre puces chacune, compétences et langues."],
      ["Comment dire stage en anglais sur un CV ?", "Un stage se dit « internship », et un stagiaire « intern ». Sur ton CV, écris par exemple « Marketing Intern – [entreprise], [ville] ». Une alternance peut se traduire par « work-study programme » au Royaume-Uni ou « work-study program » aux États-Unis, en précisant le rythme entre l’école et l’entreprise."],
      ["Comment indiquer son niveau d’anglais sur un CV ?", "Utilise le cadre européen commun de référence pour les langues, qui compte six niveaux, de A1 à C2, et ajoute une preuve si tu en as une : un test avec son score et son année, un semestre ou un stage à l’étranger. Évite les formules vagues comme « good English » seules, et reste honnête : l’entretien se fera souvent en anglais."],
      ["Comment traduire ses diplômes français en anglais ?", "Garde le nom d’origine du diplôme et ajoute un équivalent entre parenthèses, par exemple « Licence (Bachelor’s degree) in Economics » ou « Master’s degree in Management ». Explique les sigles comme BTS ou BUT, et précise ce qu’est ton école (« business school », « engineering school ») si son nom n’est pas connu à l’étranger."],
      ["CV ou resume : quelle différence ?", "Les deux désignent le document qu’on envoie pour candidater. On dit plutôt « CV » au Royaume-Uni et en Irlande, et « resume » aux États-Unis et au Canada. Pour un stage, le contenu est le même : une page, sans informations personnelles, avec un profil, la formation, les expériences, les compétences et les langues."],
    ],
  };

  // ---------- Année de césure (19/12/2026) ----------
  const srcCesBac = ext("https://www.onisep.fr/orientation/l-enseignement-superieur/parcoursup-2027/cesure-parcoursup-comment-faire-une-pause-dans-ses-etudes", "Onisep, la césure sur Parcoursup 2027");
  const srcCesure = ext("https://www.etudiant.gouv.fr/fr/la-cesure-comment-ca-marche-1453", "etudiant.gouv.fr, la césure, comment ça marche (page publiée le 29 août 2022)");
  const srcGuideStages = ext("https://www.enseignementsup-recherche.gouv.fr/sites/default/files/2025-06/guide-des-stages-2026-37111.pdf", "Ministère de l’Enseignement supérieur, guide des stages 2026, partie « Le stage sous forme de césure »");
  const sixM = STG.filter((x) => x.duration === "5 à 6 mois").length;
  const sixMA = STG.filter((x) => x.duration === "5 à 6 mois" && abroad(x)).length;
  const g18 = {
    slug: "annee-de-cesure",
    cat: "organiser-son-stage",
    short: "Année de césure",
    photo: "guide-cesure",
    author: { name: "Yohanin Thirion", role: "cofondateur de Stagavis" },
    published: "2026-12-19",
    modified: "2026-12-26",
    title: "Année de césure : règles, demande, après le bac, stage | Stagavis",
    h1: "Année de césure : les règles, la demande et le stage pendant la césure",
    description: "Année de césure : durée, demande et lettre de motivation, frais, bourse, retour en formation, et comment faire un stage pendant ta césure, en France ou à l’étranger.",
    lead: "Une césure, c’est mettre tes études en pause pour un semestre ou une année, sans perdre ta place. Beaucoup en profitent pour faire un stage, souvent à l’étranger. Voici les règles officielles, comment la demander, et ce qui change quand ta césure prend la forme d’un stage.",
    brief: `La césure est une suspension temporaire de tes études, d’un semestre ou d’une année au plus, une seule fois par cycle (licence, master, doctorat). Elle est facultative, se demande par une lettre de motivation au président de ton établissement, et ne peut pas être prise après la dernière année du cursus. Tu restes étudiant, avec des droits d’inscription réduits, et ta réintégration est garantie par une convention. Depuis 2021, elle peut prendre la forme d’un stage, avec une convention de stage et les mêmes règles qu’un stage classique : 6 mois au plus par entreprise et une gratification au-delà de deux mois.`,
    sections: [
      ["Qu’est-ce qu’une année de césure ?", `<p>La césure est une période pendant laquelle tu suspends tes études pour vivre une autre expérience : stage, emploi, volontariat, projet personnel ou formation dans un autre domaine. Elle est facultative et se fait à ton initiative (${srcCesure}).</p>
<ul>
<li><b>Sa durée</b> : un semestre ou une année universitaire au plus, une seule fois par cycle (licence, master, doctorat).</li>
<li><b>Quand</b> : dès le début de ta première année, y compris avant d’entrer dans le supérieur (en le signalant sur Parcoursup), mais jamais après la dernière année de ton cursus. Après le master 2, elle n’est possible que si tu continues en doctorat.</li>
<li><b>Pour qui</b> : les étudiants en formation initiale.</li>
</ul>
<p>La différence avec une année sabbatique : pendant une césure, tu restes inscrit dans ton établissement, qui t’accompagne et te garantit ta place au retour. Une année sabbatique, c’est arrêter tes études sans ce cadre.</p>`],
      ["Que faire pendant une césure ?", `<p>La césure peut prendre plusieurs formes, en France ou à l’étranger, seules ou combinées (${srcCesure}) :</p>
<ul>
<li><b>Un stage</b>, en France ou à l’étranger (voir plus bas les règles propres au stage en césure) ;</li>
<li><b>un emploi</b>, avec un contrat de travail ;</li>
<li><b>un volontariat</b> : service civique, corps européen de solidarité, volontariat international en entreprise ou en administration (VIE, VIA), volontariat de solidarité internationale ;</li>
<li><b>du bénévolat</b> ou un engagement associatif ;</li>
<li><b>un projet d’entrepreneuriat</b>, avec le statut d’étudiant-entrepreneur ;</li>
<li><b>une formation</b> dans un autre domaine que le tien.</li>
</ul>
<p>Le stage est la forme la plus proche de ce que racontent les étudiants sur Stagavis : ${sixM ? `${sixM} des ${STG.length} stages racontés durent 5 à 6 mois${sixMA === sixM ? ", tous à l’étranger" : sixMA ? `, dont ${sixMA} à l’étranger` : ""}, la durée typique d’un semestre de césure.` : "parcours les témoignages pour voir à quoi ressemblent des stages longs."} Pour trouver des idées, parcours <a href="/experiences">les témoignages de stage</a> et <a href="/destinations">les destinations</a>.</p>`],
      ["Comment demander une année de césure", `<p>La césure se demande à ton établissement, par une lettre de motivation adressée à son président ou à son directeur. Elle est examinée par une commission, puis acceptée ou refusée par écrit (${srcCesure}).</p>
<ol class="gtime">
<li><b>Lis le règlement de ton établissement</b><span>Le calendrier, le dossier et les règles de validation sont fixés par chaque établissement, dans son règlement des études.</span></li>
<li><b>Construis ton projet</b><span>Ce que tu veux faire, où, combien de temps, et ce que tu veux en retirer pour ta formation.</span></li>
<li><b>Écris ta lettre de motivation</b><span>Elle décrit la nature, les modalités et les objectifs de ta césure. D’autres pièces peuvent être demandées.</span></li>
<li><b>Dépose ta demande</b><span>Dans les délais de ton établissement : prépare-la plusieurs mois avant le début prévu.</span></li>
<li><b>Signe la convention de césure</b><span>Elle fixe l’accompagnement, la validation et ta réintégration.</span></li>
</ol>
<p>En cas de refus, la décision doit être motivée, et tu peux faire un recours.</p>`],
      ["Faire une césure après le bac", `<p>C’est possible, à condition de passer par Parcoursup : tu gardes ainsi ta place dans la formation qui t’a accepté. Si tu ne t’inscris nulle part, ce n’est plus une césure mais une année sabbatique, sans statut étudiant ni place réservée. L’Onisep décrit la marche à suivre (${srcCesBac}) :</p>
<ol>
<li><b>Coche la case « césure »</b> dans ton dossier Parcoursup, au moment des vœux.</li>
<li><b>Attends les réponses</b> : ta demande n’est transmise à l’établissement qu’une fois sa proposition acceptée. Elle ne joue pas sur l’examen de tes vœux.</li>
<li><b>Confirme la demande</b> lors de ton inscription administrative.</li>
<li><b>Signe la convention de césure</b> si l’établissement accepte ton projet.</li>
</ol>
<p>À la fin de l’année, tu entres dans la formation prévue sans repasser par Parcoursup. Si tu veux en changer, il faut candidater de nouveau. La césure peut se faire en France ou à l’étranger : <a href="/quel-stage-choisir#p=etranger">notre test t’aide à choisir un pays</a>, et <a href="/guides/stage-a-l-etranger">le guide du stage à l’étranger</a> détaille les démarches.</p>`],
      ["La lettre de motivation de césure", `<p>Ta lettre doit convaincre que ta césure est un vrai projet, utile pour ta formation ou ton orientation. Elle tient sur une page et répond à quatre questions :</p>
<ul>
<li><b>Quoi</b> : le stage, l’emploi ou le volontariat prévu, avec l’organisme s’il est déjà trouvé.</li>
<li><b>Où et quand</b> : le pays ou la ville, les dates de début et de fin, le semestre de reprise.</li>
<li><b>Pourquoi</b> : ce que cette expérience t’apportera, en lien avec tes études ou ton projet professionnel.</li>
<li><b>Comment</b> : ton budget, ton logement, tes démarches (visa, assurance) si tu pars à l’étranger.</li>
</ul>
<p>Les conseils du <a href="/guides/lettre-de-motivation-stage">guide de la lettre de motivation</a> valent aussi ici : des phrases courtes, des faits précis, pas de formules toutes faites.</p>`],
      ["Statut, frais d’inscription, bourse : ce qui change", `<p>Pendant ta césure, tu restes étudiant : tu es inscrit dans ton établissement et tu gardes ta carte d’étudiant (${srcCesure}).</p>
<ul>
<li><b>Les frais d’inscription</b> : pour un diplôme national, tu paies des droits au taux réduit. La CVEC (contribution de vie étudiante et de campus) reste due, sauf exonération.</li>
<li><b>La bourse sur critères sociaux</b> : son maintien est possible, sous conditions. Renseigne-toi auprès de ton établissement avant de déposer ta demande de césure.</li>
<li><b>L’accompagnement</b> : ton établissement doit t’accompagner, avant, pendant et après ta césure.</li>
<li><b>Les établissements privés</b> peuvent avoir leurs propres règles de frais : vérifie avec ton école.</li>
</ul>`],
      ["Faire un stage pendant sa césure : les règles", `<p>Depuis la loi du 24 décembre 2020 et le décret du 3 septembre 2021, une césure peut prendre la forme d’un stage, même sans lien avec ton cursus. Hormis ce point, toutes les règles des stages s’appliquent de la même façon (${srcGuideStages}).</p>
<ul>
<li><b>Une convention de stage reste obligatoire</b>, adaptée à la césure : une convention type existe en annexe du guide de la césure du ministère.</li>
<li><b>6 mois au plus par organisme</b> et par année d’enseignement : une césure de 12 mois ne peut donc pas se faire en un seul stage dans la même entreprise. Il faut deux stages, ou un stage et une autre activité.</li>
<li><b>La gratification</b> suit les règles habituelles : obligatoire au-delà de deux mois, au moins 4,50 € par heure en 2027 (<a href="/guides/gratification-de-stage">le guide de la gratification</a>).</li>
<li><b>Pas de stage obligatoire en césure</b> : un stage de fin d’études obligatoire pour ton diplôme ne peut pas être fait sous forme de césure. Il doit s’agir d’un stage facultatif.</li>
<li><b>Un référent</b> de ton établissement t’accompagne et signe la convention.</li>
</ul>
<p>Le ministère donne un exemple d’organisation : un stage facultatif de juin à décembre, puis la reprise de la formation au semestre de janvier.</p>`],
      ["Validation et retour en formation", `<p>Ta réintégration est garantie par la convention de césure : tu reprends au semestre ou à l’année qui suit ceux que tu avais validés avant de partir (${srcCesure}). Si tu changes d’établissement, il faut l’accord du nouveau.</p>
<ul>
<li><b>Les ECTS</b> : la césure peut donner des crédits, selon les modalités de ta convention. Ils figurent alors dans le supplément au diplôme, sans remplacer les enseignements ou stages obligatoires de ta formation (${srcGuideStages}).</li>
<li><b>Le bilan</b> : tu fais un bilan de ta césure avec ton établissement. Pour une césure en stage, la restitution de fin de stage n’est pas obligatoire.</li>
<li><b>Attention</b> : un établissement qui ne valide les césures que par une dispense d’enseignements, et pas par des ECTS, peut refuser une césure sous forme de stage. Lis son règlement avant de te lancer.</li>
</ul>`],
      ["Préparer une césure à l’étranger", `<p>Une césure à l’étranger demande les mêmes démarches qu’un stage à l’étranger : visa, assurance santé, logement, budget. Compte environ six mois de préparation, en plus de la demande de césure.</p>
<ul>
<li><b>Le visa</b> : vérifie tôt ce que demande le pays pour un stage ou un emploi. Les pages destination de Stagavis donnent l’essentiel par pays.</li>
<li><b>L’assurance</b> : la CEAM en Europe, une assurance santé et rapatriement ailleurs (<a href="/guides/assurance-stage-a-l-etranger">le guide de l’assurance</a>).</li>
<li><b>Les aides</b> : certaines aides à la mobilité dépendent d’un cursus ; vérifie qu’elles s’appliquent à une césure (<a href="/guides/aides-financieres-stage-etranger">le guide des aides</a>).</li>
<li><b>La liste complète</b> : <a href="/guides/checklist-depart-stage-etranger">la checklist de départ, de six mois avant au retour</a>.</li>
</ul>
${abCountries.length ? `<p>Les destinations les plus racontées sur Stagavis : ${lst1(destLinks.slice(0, 5))}.</p>` : ""}
<p>Pour trouver ton stage de césure, suis <a href="/guides/trouver-un-stage">la méthode pour trouver un stage</a> et regarde <a href="/offres">les offres du moment</a>. Et à ton retour, <a href="/partager">raconte ton stage</a>.</p>`],
    ],
    after: cta,
    faq: [
      ["Peut-on faire une année de césure après le bac ?", "Oui. Coche la case « césure » dans ton dossier Parcoursup au moment des vœux, accepte une proposition d’admission, puis confirme ta demande à l’inscription. Si l’établissement accepte, une convention est signée et ta place t’attend l’année suivante, sans repasser par Parcoursup. La demande n’influence pas l’examen de tes vœux."],
      ["Quelle différence entre année sabbatique et année de césure ?", "Pendant une césure, tu restes inscrit dans un établissement : tu gardes ton statut d’étudiant, un accompagnement et ta place au retour. Une année sabbatique se fait hors de ce cadre : tu n’es plus étudiant, et tu devras refaire une demande d’admission pour reprendre des études. Sans établissement, tu ne peux pas non plus avoir de convention de stage."],
      ["Combien de temps dure une année de césure ?", "Une césure dure au plus une année universitaire, soit deux semestres, et ne peut être prise qu’une fois par cycle (licence, master, doctorat). Elle peut durer un seul semestre. Si elle prend la forme d’un stage, celui-ci est limité à 6 mois par organisme et par année d’enseignement : une césure d’un an demande donc deux stages ou un stage et une autre activité."],
      ["Comment faire une demande de césure ?", "Lis d’abord le règlement des études de ton établissement, qui fixe le calendrier et le dossier. Écris ensuite une lettre de motivation au président ou au directeur, qui décrit la nature, les modalités et les objectifs de ta césure. Une commission l’examine. Si elle est acceptée, tu signes une convention de césure qui garantit ton retour en formation."],
      ["Peut-on faire un stage pendant une année de césure ?", "Oui. Depuis 2021, une césure peut prendre la forme d’un stage, même sans lien avec ton cursus. Il faut une convention de stage adaptée à la césure, le stage est limité à 6 mois par organisme, et la gratification est obligatoire au-delà de deux mois. Un stage obligatoire pour ton diplôme ne peut pas être fait en césure."],
      ["Garde-t-on sa bourse pendant une césure ?", "La bourse sur critères sociaux peut être maintenue pendant une césure, sous conditions qui dépendent de ta situation et de ce que tu fais pendant ta césure. Renseigne-toi auprès de ton établissement avant de déposer ta demande, pour connaître les règles et les démarches à faire."],
      ["Faut-il payer ses frais d’inscription pendant une césure ?", "Oui, mais à un taux réduit pour un diplôme national : tu restes inscrit et tu gardes ta carte d’étudiant. La CVEC reste due, sauf si tu en es exonéré. Dans un établissement privé, les règles de frais peuvent être différentes : vérifie avec ton école."],
      ["Peut-on prendre une césure après le master 2 ?", "Non, sauf si tu poursuis en doctorat. La césure ne peut jamais être prise après la dernière année d’un cursus : elle sert à suspendre des études que tu reprendras ensuite. Pour une expérience après ton diplôme, il s’agit d’un emploi ou d’un volontariat classique, pas d’une césure."],
    ],
  };

  // ---------- Entretien en anglais (19/12/2026) ----------
  const srcNCSInt = ext("https://nationalcareers.service.gov.uk/careers-advice/interview-advice", "National Careers Service, conseils d’entretien");
  const srcSTAR = ext("https://nationalcareers.service.gov.uk/careers-advice/interview-advice/the-star-method", "National Careers Service, la méthode STAR");
  const recA = A.filter((x) => /entretien|visio|appel/i.test(x.recruitment || "") && (x.recruitment || "").length > 15);
  const intQ = X.filter((x) => /entretien|naturel|se vendre|savoir parler anglais/i.test(x.advice || "") && (x.advice || "").length > 25);
  const QA = [
    ["Tell me about yourself.", "Présente-toi en quatre phrases : tes études, une expérience, ce qui t’attire dans ce stage, tes dates.", "I’m a [second]-year [business] student at [school] in France. Last summer, I worked as [job] at [company], where I [one achievement]. I’m looking for a [6]-month internship in [field] from [month], and your [project / product] is exactly what I want to learn about."],
    ["Why do you want to work for us?", "Cite un fait précis sur l’entreprise : un produit, un projet, un client, une valeur.", "I’ve been following [company] since [fact]. I like the way you [specific thing], and I’d like to contribute to [team or project]."],
    ["What are your strengths?", "Une qualité, avec un exemple court.", "I’m very organised. During my [project], I [example], and we [result]."],
    ["What is your main weakness?", "Un vrai point à améliorer, et ce que tu fais pour progresser.", "I sometimes find it hard to say no to extra tasks. I’ve learnt to list my priorities each morning and to ask my manager when I’m not sure."],
    ["Tell me about a time you solved a problem.", "Réponds avec la méthode STAR (voir plus bas).", "During my job at [company], [situation]. My task was to [task]. I [action]. As a result, [result], and I learnt [lesson]."],
    ["Why did you choose [country]?", "Le métier d’abord, le pays ensuite : la langue, le marché, une expérience à l’international.", "I want to work in English every day and understand how [industry] works outside France. [Country] is a key market for [field]."],
    ["When can you start, and for how long?", "Tes dates exactes et ta convention de stage.", "I can start on [date] for [6] months, until [date]. My school will sign an internship agreement with you."],
  ];
  const qaHtml = QA.map(([q, tip, ans]) => `<h3>${q}</h3><p>${tip}</p><div class="template"><p>${ans}</p></div>`).join("");
  const askQ = ["What would a typical day look like for me?", "Who would I work with, and who would be my supervisor?", "What would you expect me to achieve in the first month?", "What are the next steps in the process?"];
  const g19 = {
    slug: "entretien-stage-en-anglais",
    cat: "candidater",
    short: "Entretien en anglais",
    photo: "guide-entretien-anglais",
    author: { name: "Yohanin Thirion", role: "cofondateur de Stagavis" },
    published: "2026-12-19",
    modified: "2026-12-19",
    title: "Entretien de stage en anglais : questions et réponses | Stagavis",
    h1: "Entretien de stage en anglais : les questions, des réponses types et la méthode STAR",
    description: "Entretien de stage en anglais : les 7 questions qui reviennent, des réponses à adapter, la méthode STAR, les questions à poser et la visio.",
    lead: "Un entretien en anglais fait peur, surtout en visio depuis la France. Pourtant, les questions sont presque toujours les mêmes : avec des réponses préparées à voix haute, tu peux être à l’aise même avec un niveau moyen. Voici les questions, des réponses à adapter et la méthode pour raconter une expérience.",
    brief: `Pour réussir un entretien de stage en anglais, prépare à voix haute les sept questions qui reviennent presque toujours (te présenter, pourquoi cette entreprise, tes qualités, un défaut, un problème résolu, pourquoi ce pays, tes dates), raconte tes expériences avec la méthode STAR (situation, tâche, action, résultat) et garde trois ou quatre questions pour la fin. N’hésite pas à faire répéter une question : le service public britannique d’orientation le conseille.${visioA.length ? ` Sur Stagavis, ${visioA.length} des ${nA} étudiants partis à l’étranger racontent un recrutement par visio, téléphone ou WhatsApp.` : ""}`,
    sections: [
      ["Comment se passe un entretien de stage en anglais ?", `<p>Un entretien de stage en anglais ressemble à un entretien en français : une présentation, des questions sur ton parcours et tes motivations, parfois une mise en situation, puis tes questions. Ce qui change, c’est la langue, et souvent le format : à distance, en visio ou par téléphone.</p>
${recA.length ? `<p>Les étudiants qui ont raconté leur stage à l’étranger sur Stagavis décrivent des recrutements souvent courts :</p>
<ul>${recA.slice(0, 5).map((x) => `<li><a href="/entreprises/${slug(x.company)}">${esc(x.company)}</a>${x.city ? ` (${esc(x.city)})` : ""} : ${esc(String(x.recruitment).replace(/\s+/g, " ").trim().slice(0, 140))}${String(x.recruitment).trim().length > 140 ? "…" : ""}</li>`).join("")}</ul>` : ""}
<p>Pour la préparation générale (se renseigner sur l’entreprise, s’habiller, la logistique), lis aussi <a href="/guides/preparer-entretien-stage">le guide pour préparer ton entretien de stage</a>. Ce guide-ci se concentre sur l’anglais.</p>`],
      ["Les 7 questions d’entretien en anglais à préparer", `<p>Ces questions reviennent dans presque tous les entretiens de stage. Prépare chaque réponse en 30 secondes à une minute, puis répète-la à voix haute, sans l’apprendre par cœur mot à mot.</p>
${qaHtml}`],
      ["La méthode STAR pour raconter une expérience", `<p>La méthode STAR sert à répondre aux questions du type « Tell me about a time when… ». Le National Careers Service, le service public britannique d’orientation, la décrit en quatre étapes (${srcSTAR}) :</p>
<ol>
<li><b>Situation</b> : le contexte auquel tu as fait face.</li>
<li><b>Task</b> : la tâche qui t’a été confiée.</li>
<li><b>Action</b> : ce que tu as fait, toi. Dis « I », pas « we ».</li>
<li><b>Result</b> : ce qui s’est passé grâce à ton action, et ce que tu en as appris.</li>
</ol>
<p>Prépare deux ou trois histoires STAR tirées de tes stages, jobs, projets d’école ou associations : un travail en équipe, un problème résolu, une initiative. Elles servent pour beaucoup de questions différentes. Un chiffre dans le résultat (un délai tenu, des ventes, des inscrits) rend l’histoire plus concrète.</p>`],
      ["Les questions à poser à la fin de l’entretien", `<p>Garde trois ou quatre questions pour la fin : elles montrent que tu t’intéresses au poste. Le National Careers Service conseille de les préparer et de les noter avant l’entretien, et de demander quand tu auras des nouvelles (${srcNCSInt}).</p>
<div class="template">${askQ.map((q) => `<p>${q}</p>`).join("")}</div>
<p>Pose aussi les questions pratiques qui comptent pour un stage à l’étranger : la gratification, les horaires, l’aide au logement, et qui signera la convention de stage. Le <a href="/guides/stage-a-l-etranger">guide du stage à l’étranger</a> liste ce qu’il faut vérifier avant de dire oui.</p>`],
      ["Entretien en anglais en visio ou par téléphone", `<p>À distance, la technique compte autant que l’anglais. Le National Careers Service conseille de vérifier ta connexion et ton matériel et d’être prêt cinq à dix minutes avant l’heure (${srcNCSInt}).</p>
<ul>
<li><b>L’heure</b> : vérifie le fuseau horaire de l’entreprise et note l’heure de l’entretien dans les deux fuseaux.</li>
<li><b>Le lien et l’outil</b> : teste l’application la veille (Zoom, Teams, Google Meet, WhatsApp), avec ton prénom et ton nom affichés.</li>
<li><b>Le son</b> : des écouteurs avec micro, une pièce calme. Un mauvais son rend l’anglais deux fois plus difficile à comprendre.</li>
<li><b>Le cadre</b> : la caméra à hauteur des yeux, une lumière de face, un fond neutre.</li>
<li><b>Tes notes</b> : ton CV en anglais et tes histoires STAR à côté de l’écran, en mots-clés, pas en phrases à lire.</li>
</ul>
${visioA.length ? `<p>Sur Stagavis, ${visioA.length} des ${nA} étudiants partis à l’étranger racontent un recrutement par visio, téléphone ou WhatsApp : c’est la norme quand l’entreprise est loin.</p>` : ""}`],
      ["Si tu ne comprends pas une question", `<p>Fais-la répéter : c’est normal, et le National Careers Service conseille de demander de répéter une question que tu n’as pas comprise (${srcNCSInt}). Mieux vaut une question en plus qu’une réponse à côté.</p>
<div class="template"><p>Sorry, could you repeat the question, please?</p><p>Do you mean [reformulation]?</p><p>Let me think for a second.</p><p>Could you give me an example of what you mean?</p></div>
<p>Prends deux secondes avant de répondre. Un silence court passe beaucoup mieux qu’une phrase commencée trois fois.</p>`],
      ["Le vocabulaire utile en entretien", `<p>Quelques mots et tournures reviennent souvent dans un entretien de stage. Apprends-les dans des phrases, pas en liste :</p>
<ul>
<li><b>Internship / intern</b> : stage / stagiaire. « I’m looking for a six-month internship. »</li>
<li><b>Internship agreement</b> : convention de stage.</li>
<li><b>Supervisor / manager</b> : ton tuteur, ton responsable.</li>
<li><b>Skills</b> : compétences. « I developed my communication skills. »</li>
<li><b>I was in charge of…</b> : j’étais responsable de…</li>
<li><b>I’m keen to learn about…</b> : j’ai envie d’apprendre…</li>
<li><b>Available from [date]</b> : disponible à partir de…</li>
</ul>
<p>Pour parler de tes expériences passées terminées, utilise le prétérit (« I managed », « I organised ») : c’est aussi ce qui se lit sur ton <a href="/guides/cv-en-anglais-stage">CV en anglais</a>.</p>`],
      ["S’entraîner et après l’entretien", `<p>Le meilleur entraînement, c’est de parler : enregistre-toi en répondant aux sept questions, réécoute, recommence. Fais ensuite une simulation avec quelqu’un qui parle bien anglais, ou avec le service international ou carrière de ton école.</p>
<ul>
<li><b>Dans les jours qui précèdent</b> : écoute de l’anglais tous les jours (podcasts, vidéos sur ton secteur), pour que ton oreille soit prête.</li>
<li><b>Le jour même</b> : relis le site de l’entreprise et tes notes, pas une liste de vocabulaire.</li>
<li><b>Après</b> : envoie un mail de remerciement court en anglais. Le National Careers Service conseille un suivi par mail ou téléphone, et de demander un retour si tu n’es pas retenu (${srcNCSInt}).</li>
<li><b>Sans nouvelles</b> : relance après la date annoncée (<a href="/guides/relancer-candidature-stage">quand et comment relancer</a>).</li>
</ul>
${intQ.slice(0, 2).map(quote).join("")}
<p>Une fois ton stage décroché et vécu, <a href="/partager">raconte-le sur Stagavis</a>, avec la façon dont s’est passé ton entretien : c’est exactement ce que cherchent ceux qui préparent le leur. Pour voir où partent les étudiants, parcours <a href="/destinations">les destinations</a>.</p>`],
    ],
    after: cta,
    faq: [
      ["Quelles sont les questions les plus fréquentes en entretien de stage en anglais ?", "Les mêmes reviennent presque toujours : « Tell me about yourself », « Why do you want to work for us? », « What are your strengths? », « What is your main weakness? », une question sur un problème que tu as résolu, « Why this country? » et tes dates de disponibilité. Prépare chaque réponse en 30 secondes à une minute et répète-la à voix haute."],
      ["Comment se présenter en anglais en entretien de stage ?", "En quatre phrases : ton année et ta formation, une expérience marquante avec un résultat, ce qui t’attire dans ce stage et cette entreprise, et tes dates. Par exemple : « I’m a second-year business student at [school]. Last summer, I worked as… I’m looking for a six-month internship in marketing from April. » Reste naturel, sans réciter."],
      ["Qu’est-ce que la méthode STAR en entretien ?", "C’est une façon de raconter une expérience en quatre temps : Situation (le contexte), Task (la tâche confiée), Action (ce que tu as fait, toi) et Result (ce qui s’est passé et ce que tu en as appris). Elle sert pour les questions du type « Tell me about a time when… ». Prépare deux ou trois histoires STAR avant l’entretien."],
      ["Que faire si on ne comprend pas une question en anglais ?", "Demande de la répéter, tout simplement : « Sorry, could you repeat the question, please? » ou « Do you mean…? ». Le service public britannique d’orientation le conseille. Prends deux secondes avant de répondre : un court silence passe mieux qu’une réponse à côté de la question."],
      ["Comment réussir un entretien en anglais en visio ?", "Teste l’outil et ta connexion la veille, vérifie l’heure dans le fuseau de l’entreprise, connecte-toi cinq à dix minutes avant, utilise des écouteurs avec micro dans une pièce calme, et place la caméra à hauteur des yeux. Garde ton CV et tes notes en mots-clés à côté de l’écran, sans les lire."],
      ["Quel niveau d’anglais faut-il pour un stage à l’étranger ?", "Cela dépend du poste et du pays. Un recruteur cherche surtout quelqu’un qui comprend et se fait comprendre au travail. Indique ton niveau honnêtement sur ton CV, avec l’échelle européenne de A1 à C2, et prépare tes réponses à voix haute : un entretien bien préparé compense souvent un niveau moyen."],
    ],
  };

  // ---------- Embauche après un stage (19/12/2026) ----------
  const srcEssaiStage = ext("https://code.travail.gouv.fr/fiche-service-public/embauche-a-la-fin-dun-stage-quelles-consequences-sur-la-periode-dessai", "Code du travail numérique, embauche à la fin d’un stage et période d’essai (mis à jour le 20 février 2026)");
  const srcAncStage = ext("https://www.service-public.gouv.fr/particuliers/vosdroits/F34857", "Service-Public, embauche à la fin d’un stage et ancienneté (fiche vérifiée le 20 février 2026)");
  const srcF1643 = ext("https://www.service-public.gouv.fr/particuliers/vosdroits/F1643", "Service-Public, période d’essai d’un CDI (fiche vérifiée le 12 août 2026)");
  const offAns = X.filter((x) => x.offer === "Oui" || x.offer === "Non");
  const offYes = offAns.filter((x) => x.offer === "Oui");
  const offStg = offAns.filter((x) => x.type === "Stage");
  const offStgYes = offStg.filter((x) => x.offer === "Oui");
  const essaiTable = `<div class="gtable"><table><caption>Exemple : période d’essai de 4 mois (cadre), stage de 3 mois, embauche dans les 3 mois</caption><thead><tr><th scope="col">Poste proposé</th><th scope="col">Déduction</th><th scope="col">Période d’essai restante</th></tr></thead><tbody>
<tr><th scope="row">Même activité que pendant le stage</th><td>Toute la durée du stage</td><td><b>1 mois</b></td></tr>
<tr><th scope="row">Autre poste</th><td>Dans la limite de la moitié de la période d’essai</td><td><b>2 mois</b></td></tr>
<tr><th scope="row">Embauche plus de 3 mois après le stage</th><td>Aucune (sauf convention plus favorable)</td><td><b>4 mois</b></td></tr>
</tbody></table></div>`;
  const g20 = {
    slug: "embauche-apres-stage",
    cat: "organiser-son-stage",
    short: "Embauche après un stage",
    photo: "guide-embauche",
    author: { name: "Yohanin Thirion", role: "cofondateur de Stagavis" },
    published: "2026-12-19",
    modified: "2026-12-26",
    title: "Embauche après un stage : période d’essai, ancienneté | Stagavis",
    h1: "Être embauché après son stage : période d’essai, ancienneté et comment le provoquer",
    description: "Embauche après un stage : durée du stage déduite de la période d’essai, ancienneté, et comment transformer ton stage de fin d’études en premier emploi.",
    lead: "Pour beaucoup d’étudiants, le stage de fin d’études est la porte d’entrée vers le premier emploi. La loi prévoit même des avantages si l’entreprise t’embauche juste après : une période d’essai plus courte et une ancienneté qui compte ton stage. Voici les règles, et comment mettre toutes les chances de ton côté.",
    brief: `Si tu es embauché dans les 3 mois qui suivent un stage fait en dernière année d’études, la durée du stage est déduite de ta période d’essai : en totalité si le poste correspond à tes missions de stage, dans la limite de la moitié sinon. Un stage d’au moins deux mois compte aussi pour ton ancienneté dans l’entreprise. ${offAns.length ? `Sur Stagavis, ${offYes.length} des ${offAns.length} étudiants qui ont répondu à la question disent qu’on leur a proposé une embauche ou une prolongation à la fin de leur stage, de leur alternance ou de leur job.` : ""}`,
    sections: [
      ["Peut-on être embauché à la fin de son stage ?", `<p>Oui : rien n’empêche l’entreprise de t’embaucher à la fin de ton stage, en CDI ou en CDD. Le stage sert alors de période d’observation pour les deux côtés, et la loi en tient compte dans ta période d’essai et ton ancienneté (${srcF16734}).</p>
<p>Ces avantages concernent un stage fait <b>pendant ta dernière année d’études</b>, suivi d’une embauche dans la même entreprise (${srcAncStage}). C’est pour ça que le stage de fin d’études compte autant : c’est souvent là que se décide le premier emploi.</p>`],
      ["Ce que disent les étudiants sur Stagavis", `${offAns.length ? `<p>Le questionnaire de Stagavis demande à chaque étudiant si une embauche ou une prolongation lui a été proposée à la fin. Sur ${offAns.length} réponses, ${offYes.length} disent oui.${offStg.length ? ` Pour les stages seuls, c’est ${offStgYes.length} sur ${offStg.length}.` : ""}</p>
${bars([["Embauche ou prolongation proposée", offYes.length], ["Pas de proposition", offAns.length - offYes.length]], offAns.length)}
<p>Ces réponses viennent des témoignages publiés, en France et à l’étranger, pas d’une enquête représentative. Elles mélangent stages courts et stages de fin d’études : pour un stage de quelques semaines, une embauche est rarement en jeu.</p>
${offYes.length ? `<p>Quelques étudiants à qui une suite a été proposée :</p>${tickets(offYes.slice(0, 4))}` : ""}` : `<p>Les témoignages publiés sur Stagavis indiquent, quand l’étudiant a répondu, si une embauche ou une prolongation lui a été proposée.</p>`}
<p>Sur chaque <a href="/entreprises">fiche entreprise</a>, tu vois si les anciens stagiaires se sont vu proposer une suite.</p>`],
      ["Période d’essai après un stage : la durée du stage est déduite", `<p>Si tu es embauché dans les 3 mois suivant la fin d’un stage fait en dernière année d’études, la durée de ton stage est retirée de ta période d’essai (${srcEssaiStage}) :</p>
<ul>
<li><b>Le poste correspond à tes missions de stage</b> : toute la durée du stage est déduite.</li>
<li><b>Le poste est différent</b> : la déduction est limitée à la moitié de la période d’essai.</li>
<li><b>L’embauche arrive plus de 3 mois après la fin du stage</b> : rien n’est déduit, sauf si la convention collective prévoit mieux.</li>
</ul>
${essaiTable}
<p>Pour rappel, la période d’essai initiale d’un CDI dure au plus 2 mois pour un employé ou un ouvrier, 3 mois pour un agent de maîtrise ou un technicien et 4 mois pour un cadre, renouvelable une fois sous conditions (${srcF1643}).</p>`],
      ["Ancienneté : ton stage compte", `<p>Un stage d’au moins deux mois, fait en dernière année d’études et suivi d’une embauche dans la même entreprise, compte pour l’ouverture et le calcul de tes droits liés à l’ancienneté. Un stage plus court ne compte pas, sauf convention plus favorable (${srcAncStage}).</p>
<p>Concrètement, tu commences ton contrat avec quelques mois d’ancienneté au lieu de zéro. Garde ton <b>attestation de stage</b> : elle indique la durée exacte du stage, et c’est elle qui le prouve.</p>`],
      ["Comment transformer ton stage en embauche", `<p>Une embauche se prépare pendant le stage, pas le dernier jour. Ce que tu peux faire :</p>
<ol>
<li><b>Dis-le tôt</b> : dès le premier mois, dis à ton tuteur que tu aimerais rester si l’occasion se présente. Une entreprise ne propose pas un poste à quelqu’un dont elle ignore l’envie.</li>
<li><b>Demande un point à mi-stage</b> : ce qui va bien, ce que tu peux améliorer, et si un recrutement est envisagé dans l’équipe.</li>
<li><b>Note tes résultats</b> : chaque projet terminé, avec un chiffre quand c’est possible. Ils serviront pour ton bilan et ta négociation.</li>
<li><b>Élargis ton cercle</b> : déjeune avec d’autres équipes, demande à rencontrer les personnes qui recrutent. Un poste peut s’ouvrir ailleurs dans l’entreprise.</li>
<li><b>Demande le calendrier</b> : à quel moment l’entreprise décide-t-elle de ses recrutements de jeunes diplômés ? Parfois bien avant la fin de ton stage.</li>
<li><b>Prépare un bilan</b> à la fin : ce que tu as fait, ce que tu as appris, et ce que tu pourrais apporter dans un poste.</li>
</ol>
<p>Le choix de l’entreprise compte aussi : lis les témoignages des anciens stagiaires avant de signer, pour savoir si des embauches ont déjà été proposées (<a href="/guides/trouver-un-stage">comment trouver un stage</a>).</p>`],
      ["Le stage de fin d’études : le bon moment pour se faire embaucher", `<p>Le stage de fin d’études est le dernier stage de ton cursus, souvent le plus long : jusqu’à 6 mois par entreprise et par année d’enseignement (${srcF16734}). C’est aussi le seul qui ouvre droit aux avantages de période d’essai et d’ancienneté, puisqu’ils concernent un stage fait en dernière année.</p>
<ul>
<li><b>Choisis l’entreprise pour la suite</b> : une entreprise qui recrute des jeunes diplômés, dans le secteur où tu veux travailler.</li>
<li><b>Vérifie la durée</b> : un stage d’au moins deux mois compte pour l’ancienneté, et la gratification est obligatoire au-delà de deux mois (<a href="/guides/gratification-de-stage">le guide de la gratification</a>).</li>
<li><b>Pense au calendrier</b> : l’embauche doit arriver dans les 3 mois après la fin du stage pour que la période d’essai soit réduite.</li>
<li><b>À l’étranger</b> : un stage de fin d’études peut aussi déboucher sur un contrat sur place, avec les règles du pays et un visa de travail. Les <a href="/destinations">témoignages par destination</a> racontent ce qui a été proposé.</li>
</ul>`],
      ["Quand une embauche t’est proposée", `<p>Une proposition d’embauche se lit attentivement avant d’être acceptée. Demande-la par écrit, avec :</p>
<ul>
<li><b>le type de contrat</b> : CDI, CDD (et sa durée), ou une alternance si tu continues tes études (<a href="/guides/stage-ou-alternance">stage ou alternance : les différences</a>) ;</li>
<li><b>le poste et les missions</b> : ils déterminent si toute la durée du stage est déduite de ta période d’essai ;</li>
<li><b>la date de début</b> : dans les 3 mois après ton stage pour garder la réduction de la période d’essai ;</li>
<li><b>le salaire</b> et la convention collective de l’entreprise, qui fixe souvent un minimum par poste ;</li>
<li><b>la durée de la période d’essai</b> écrite dans le contrat, pour vérifier que la déduction a bien été faite.</li>
</ul>`],
      ["Côté entreprise : embaucher un stagiaire en CDI", `<p>Rien de spécial à demander : un ancien stagiaire s’embauche comme n’importe quel salarié, en CDI ou en CDD, avec un contrat de travail et une déclaration préalable à l’embauche. Ce qui change, c’est la prise en compte du stage (${srcEssaiStage}).</p>
<ul>
<li><b>Le moment</b> : l’embauche peut avoir lieu dès la fin du stage. Si elle a lieu dans les 3 mois, la durée du stage est déduite de la période d’essai, dans les conditions vues plus haut.</li>
<li><b>L’ancienneté</b> : un stage d’au moins deux mois compte.</li>
<li><b>Avant la fin du stage</b> : si le stagiaire doit valider son année, l’école doit donner son accord avant d’écourter la convention.</li>
<li><b>Le salaire</b> : c’est un vrai salaire, au moins au Smic ou au minimum de la convention collective, et non plus une gratification.</li>
</ul>
<p>Tu recrutes et tu cherches encore la bonne personne ? Tu peux <a href="/partager-une-offre">publier une offre de stage gratuitement</a> sur Stagavis.</p>`, "embaucher-un-stagiaire-cdi"],
      ["Si l’entreprise ne te propose rien", `<p>Une absence de proposition ne veut pas dire que ton stage a échoué : beaucoup d’entreprises n’ont simplement pas de poste ouvert au bon moment.</p>
<ul>
<li><b>Demande une recommandation</b> à ton tuteur, par écrit ou sur LinkedIn.</li>
<li><b>Récupère ton attestation de stage</b>, et garde le contact : un poste peut s’ouvrir quelques mois plus tard.</li>
<li><b>Demande un retour</b> : ce qui t’aurait manqué pour un poste, et qui, dans le secteur, recrute.</li>
<li><b>Valorise ton stage</b> dans tes candidatures : résultats, missions, outils (<a href="/guides/cv-stage-etudiant">le guide du CV</a>).</li>
</ul>
<p>Et raconte ton stage sur <a href="/partager">Stagavis</a> en indiquant si une suite t’a été proposée : c’est une information précieuse pour ceux qui hésitent entre plusieurs entreprises.</p>`],
    ],
    after: cta,
    faq: [
      ["La durée du stage est-elle déduite de la période d’essai ?", "Oui, si tu es embauché dans les 3 mois après la fin d’un stage fait en dernière année d’études. La durée du stage est déduite entièrement si le poste correspond à tes missions de stage, et dans la limite de la moitié de la période d’essai si le poste est différent. Au-delà de 3 mois, rien n’est déduit, sauf convention collective plus favorable."],
      ["Le stage compte-t-il dans l’ancienneté ?", "Oui, si le stage a duré au moins deux mois, qu’il a été fait pendant ta dernière année d’études et qu’il est suivi d’une embauche dans la même entreprise. Sa durée compte alors pour l’ouverture et le calcul des droits liés à l’ancienneté. Un stage plus court ne compte pas, sauf convention plus favorable."],
      ["Comment embaucher un stagiaire en CDI ?", "Comme un autre salarié : un contrat de travail et une déclaration préalable à l’embauche. Si l’embauche a lieu dans les 3 mois après un stage fait en dernière année d’études, la durée du stage est déduite de la période d’essai, en totalité si le poste correspond aux missions du stage. Un stage d’au moins deux mois compte dans l’ancienneté."],
      ["Combien de temps après le stage peut-on être embauché ?", "Il n’y a pas de délai pour être embauché, mais pour que la durée du stage soit déduite de ta période d’essai, l’embauche doit intervenir dans les 3 mois qui suivent la fin du stage. Au-delà, tu gardes une période d’essai complète, sauf si la convention collective de l’entreprise prévoit mieux."],
      ["Comment demander une embauche à la fin de son stage ?", "Dis tôt à ton tuteur que tu aimerais rester, demande un point à mi-stage pour savoir si un recrutement est envisagé, et note tes résultats tout au long du stage. À la fin, prépare un bilan de ce que tu as fait et de ce que tu pourrais apporter dans un poste, et demande à quel moment l’entreprise décide de ses recrutements."],
      ["Quelle est la durée de la période d’essai d’un CDI ?", "La période d’essai initiale d’un CDI dure au plus 2 mois pour un employé ou un ouvrier, 3 mois pour un agent de maîtrise ou un technicien et 4 mois pour un cadre. Elle peut être renouvelée une fois sous conditions. Après un stage de fin d’études, elle est réduite de la durée du stage si l’embauche a lieu dans les 3 mois."],
    ],
  };

  // ---------- Se loger pendant un stage en France (19/12/2026) ----------
  const srcBailMob = ext("https://www.service-public.gouv.fr/particuliers/vosdroits/F34759", "Service-Public, bail mobilité (fiche vérifiée le 6 juin 2025)");
  const srcAPL = ext("https://www.service-public.gouv.fr/particuliers/vosdroits/F12006", "Service-Public, aide personnalisée au logement (fiche vérifiée le 1er juillet 2026)");
  const srcCaution = ext("https://www.service-public.gouv.fr/particuliers/vosdroits/F31429", "Service-Public, caution du locataire (fiche vérifiée le 10 avril 2025)");
  const srcVisale = ext("https://www.service-public.gouv.fr/particuliers/vosdroits/F31267", "Service-Public, la garantie Visale");
  const srcMobJ = ext("https://www.actionlogement.fr/aide-mobili-jeune", "Action Logement, aide Mobili-Jeune");
  const FR = X.filter((x) => !abroad(x));
  const frCities = Object.entries(FR.reduce((m, x) => (x.city ? ((m[x.city] = (m[x.city] || 0) + 1), m) : m), {})).sort((p, q) => q[1] - p[1]);
  const logQ = X.filter((x) => /logement|loyer|se loger|appart/i.test(x.advice || ""));
  const bailTable = `<div class="gtable"><table><caption>Le bail mobilité en bref</caption><tbody>
<tr><th scope="row">Pour qui</th><td>Stagiaire, étudiant, alternant, service civique, formation, mutation ou mission temporaire</td></tr>
<tr><th scope="row">Durée</th><td>1 à 10 mois, ni renouvelable ni reconductible</td></tr>
<tr><th scope="row">Logement</th><td>Meublé, avec un équipement minimum</td></tr>
<tr><th scope="row">Dépôt de garantie</th><td>Interdit</td></tr>
<tr><th scope="row">Préavis pour partir</th><td>1 mois, à tout moment, par écrit</td></tr>
<tr><th scope="row">Garant</th><td>Caution possible, ou garantie Visale</td></tr>
</tbody></table></div>`;
  const g21 = {
    slug: "logement-stage-france",
    cat: "gratification-et-budget",
    short: "Se loger pendant un stage",
    photo: "guide-logement-france",
    author: { name: "Yohanin Thirion", role: "cofondateur de Stagavis" },
    published: "2026-12-19",
    modified: "2026-12-19",
    title: "Logement pour un stage en France : bail mobilité, aides | Stagavis",
    h1: "Se loger pendant un stage en France : bail mobilité, garant et aides",
    description: "Logement pour un stage en France : le bail mobilité de 1 à 10 mois sans dépôt de garantie, la garantie Visale, l’APL, l’aide Mobili-Jeune et les pièges.",
    lead: "Trouver un logement pour quelques mois de stage, loin de chez toi, est souvent plus dur que trouver le stage. Bonne nouvelle : la loi a prévu un bail fait pour ça, et plusieurs aides existent. Voici les options, les règles officielles et les erreurs à éviter.",
    brief: `Pour un stage en France loin de chez toi, le bail mobilité est fait pour les stagiaires : un logement meublé loué de 1 à 10 mois, sans dépôt de garantie, que tu peux quitter avec un mois de préavis. La garantie Visale d’Action Logement, gratuite et accessible aux étudiants, peut remplacer un garant. Selon ta situation, l’APL peut réduire ton loyer, et les alternants de moins de 30 ans peuvent demander l’aide Mobili-Jeune, de 10 à 100 € par mois.${FR.length ? ` Sur Stagavis, ${FR.length} témoignages racontent un stage, une alternance ou un job en France.` : ""}`,
    sections: [
      ["Quelles solutions pour se loger pendant un stage ?", `<p>Pour un stage de quelques semaines ou quelques mois, quatre solutions reviennent : un logement meublé en bail mobilité, une chambre en colocation, une chambre chez l’habitant, ou une résidence étudiante qui accepte les séjours courts.</p>
<ul>
<li><b>Le bail mobilité</b> : un studio ou un appartement meublé, loué pour la durée exacte de ton stage. C’est la solution prévue par la loi pour les stagiaires (détails plus bas).</li>
<li><b>La colocation</b> : moins chère, souvent meublée, et plus simple pour arriver dans une ville où tu ne connais personne.</li>
<li><b>La chambre chez l’habitant</b> : pratique pour un stage court, avec un loyer souvent plus bas.</li>
<li><b>Les résidences étudiantes</b> : certaines acceptent des séjours de quelques mois. Renseigne-toi directement auprès d’elles et du Crous de ta ville de stage.</li>
</ul>
<p>Quelle que soit la solution, commence à chercher dès que ta convention est en route : les logements meublés pour quelques mois partent vite, surtout au printemps et en septembre.</p>`],
      ["Le bail mobilité, fait pour les stagiaires", `<p>Le bail mobilité est un bail de 1 à 10 mois pour un logement meublé, réservé aux personnes en stage, en études supérieures, en formation, en apprentissage, en service civique, en mutation ou en mission temporaire. Tu dois justifier ta situation, par exemple avec ta convention de stage (${srcBailMob}).</p>
${bailTable}
<ul>
<li><b>Pas de dépôt de garantie</b> : le propriétaire ne peut pas t’en demander. Une clause qui en prévoit un est nulle.</li>
<li><b>Une durée fixe</b> : de 1 à 10 mois, non renouvelable. Elle peut être modifiée une seule fois par avenant, sans dépasser 10 mois au total. Fais coïncider la date de fin avec celle de ton stage.</li>
<li><b>Un départ souple</b> : tu peux partir à tout moment avec un préavis d’un mois, par lettre recommandée, remise en main propre ou acte de commissaire de justice. Un simple mail ne suffit pas.</li>
<li><b>Un logement équipé</b> : literie, plaques de cuisson, réfrigérateur, vaisselle… Un inventaire est joint au bail.</li>
<li><b>L’assurance habitation</b> est obligatoire, comme pour toute location.</li>
<li><b>Le loyer</b> est libre, sauf dans les villes où il est encadré.</li>
</ul>`],
      ["Le garant : caution ou garantie Visale", `<p>Le propriétaire peut demander un garant. Si tes parents ne peuvent pas se porter caution, la garantie Visale d’Action Logement peut les remplacer : elle est gratuite, accessible aux étudiants, et prend la forme d’un visa que tu remets au propriétaire (${srcVisale}).</p>
<ul>
<li><b>La caution</b> : une personne (souvent un parent) s’engage à payer le loyer si tu ne le fais pas.</li>
<li><b>Une règle utile</b> : un propriétaire qui a souscrit une assurance contre les loyers impayés ne peut pas demander de caution, sauf si le locataire est étudiant ou apprenti. Et un bailleur personne morale (une société) ne peut pas en demander à un étudiant boursier (${srcCaution}).</li>
<li><b>Visale</b> : fais ta demande en ligne avant de visiter, pour pouvoir présenter ton visa tout de suite. Les conditions exactes sont sur le site d’Action Logement.</li>
</ul>`],
      ["APL : une aide au logement pendant ton stage", `<p>Un étudiant qui loue un logement peut toucher l’aide personnalisée au logement (APL), selon ses ressources. Le logement doit être ta résidence principale, en France, décent et conventionné (${srcAPL}).</p>
<ul>
<li><b>Les ressources</b> : la Caf tient compte de tes revenus personnels (salaires, bourses, revenus d’épargne) et les actualise tous les trois mois. Demande-lui si et comment ta gratification de stage est comptée.</li>
<li><b>La démarche</b> : crée ton compte sur caf.fr et fais la demande en ligne dès la signature du bail. Service-Public indique un délai moyen de 36,5 jours pour un dossier complet.</li>
<li><b>Le versement</b> : l’APL est versée directement à ton propriétaire, qui la déduit de ton loyer.</li>
<li><b>Un logement de stage en plus du tien</b> : l’APL ne concerne que ta résidence principale. Si tu gardes ton logement habituel pendant un stage court, demande à la Caf ce qui s’applique à ton cas.</li>
</ul>
<p>Pour les étudiants de nationalité extérieure à l’Union européenne avec un titre de séjour études, des conditions supplémentaires s’appliquent depuis le 1er juillet 2026 : vérifie-les sur la fiche Service-Public.</p>`],
      ["Alternants : l’aide Mobili-Jeune", `<p>Si tu es en alternance (apprentissage ou contrat de professionnalisation) et que tu as moins de 30 ans, l’aide Mobili-Jeune d’Action Logement peut prendre en charge une partie de ton loyer, de 10 à 100 € par mois (${srcMobJ}).</p>
<ul>
<li><b>Conditions</b> : être alternant dans une entreprise privée non agricole, avec un salaire brut inférieur ou égal à 120 % du Smic, et un logement proche du lieu de formation ou de travail.</li>
<li><b>Montant</b> : calculé sur ton loyer, charges comprises, après déduction de l’APL ; 1 100 € au plus par année de formation, sur deux ans maximum.</li>
<li><b>Quand demander</b> : entre 3 mois avant et 5 mois après le début du contrat.</li>
<li><b>Cumul</b> : Action Logement indique qu’elle se cumule avec l’avance Loca-Pass et la garantie Visale.</li>
</ul>
<p>Les stagiaires ne sont pas concernés par Mobili-Jeune. Pour comparer les deux statuts, lis <a href="/guides/stage-ou-alternance">stage ou alternance : les différences</a>.</p>`],
      ["Calculer ton budget logement avec ta gratification", `<p>Avant de signer, compare ton loyer à ta gratification : au minimum légal, un stage de plus de deux mois rapporte 4,50 € par heure de présence, soit ${euro(4.5 * 7 * 22)} pour un mois de 22 jours à 7 heures, en 2027.</p>
<ul>
<li><b>Loyer et charges</b>, assurance habitation comprise.</li>
<li><b>Le transport</b> : l’entreprise rembourse la moitié de ton abonnement de transport public (<a href="/guides/droits-du-stagiaire">les droits du stagiaire</a>).</li>
<li><b>Les repas</b> : titres-restaurant ou restaurant d’entreprise, si l’entreprise en propose à ses salariés.</li>
<li><b>Le double loyer</b> : si tu gardes ton logement habituel, compte les deux.</li>
</ul>
<p>Pour ton montant exact mois par mois, utilise <a href="/simulateur-gratification-stage">le simulateur de gratification</a>. Et pour les autres aides, lis <a href="/guides/gratification-de-stage">le guide de la gratification</a>.</p>`],
      ["Les pièges à éviter", `<p>Les arnaques au logement visent souvent les étudiants qui cherchent à distance. Quelques signaux d’alerte :</p>
<ul>
<li><b>Un paiement avant la visite</b> ou avant la signature du bail, surtout par mandat cash, crypto ou virement à l’étranger.</li>
<li><b>Un loyer très en dessous des prix</b> du quartier, avec un propriétaire « à l’étranger » qui ne peut pas faire visiter.</li>
<li><b>Un dépôt de garantie</b> demandé pour un bail mobilité : c’est interdit.</li>
<li><b>Un bail sans inventaire</b> du mobilier pour une location meublée.</li>
</ul>
<p>Le <a href="/guides/logement-stage-a-l-etranger">guide du logement pour un stage à l’étranger</a> détaille aussi comment repérer une annonce frauduleuse.</p>
${logQ.slice(0, 2).map(quote).join("")}`],
      ["Où font leur stage les étudiants qui témoignent", `${frCities.length ? `<p>En France, les villes les plus représentées dans les témoignages de Stagavis sont ${lst1(frCities.slice(0, 5).map(([c, n]) => `${esc(c)} (${n})`))}.</p>` : ""}
<p>Pour lire les témoignages et les offres par région : <a href="/france/pays-basque">le Pays basque</a>, <a href="/france/landes">les Landes</a>, <a href="/france/gironde">la Gironde</a> et <a href="/france/bearn-bigorre">le Béarn et la Bigorre</a>, ou <a href="/france">toute la France</a>. Pour la recherche elle-même, suis <a href="/guides/trouver-un-stage">la méthode pour trouver un stage</a>.</p>
<p>Et une fois ton stage terminé, <a href="/partager">raconte-le</a>, logement compris : c’est souvent l’information qui manque le plus à ceux qui arrivent.</p>`],
    ],
    after: cta,
    faq: [
      ["Qu’est-ce que le bail mobilité ?", "C’est un bail de 1 à 10 mois pour un logement meublé, réservé notamment aux stagiaires, étudiants, alternants et personnes en service civique ou en mission temporaire. Le propriétaire ne peut pas demander de dépôt de garantie, et le locataire peut partir à tout moment avec un mois de préavis. Il n’est ni renouvelable ni reconductible."],
      ["Un stagiaire peut-il toucher l’APL ?", "Un étudiant qui loue un logement peut toucher l’APL selon ses ressources, si le logement est sa résidence principale, décent et conventionné. La demande se fait en ligne sur caf.fr, et l’aide est versée au propriétaire. Demande à la Caf comment ta gratification de stage est prise en compte, et ce qui s’applique si tu gardes ton logement habituel."],
      ["Faut-il un garant pour louer pendant un stage ?", "Le propriétaire peut en demander un. Si personne ne peut se porter caution pour toi, la garantie Visale d’Action Logement peut la remplacer : elle est gratuite, accessible aux étudiants, et prend la forme d’un visa à remettre au propriétaire. Fais ta demande avant de visiter pour pouvoir la présenter tout de suite."],
      ["Peut-on demander un dépôt de garantie pour un bail mobilité ?", "Non. Le dépôt de garantie est interdit dans un bail mobilité, et une clause qui en prévoit un est nulle. Le propriétaire peut en revanche demander une caution ou accepter la garantie Visale. Si on te réclame un dépôt pour un bail mobilité, c’est un signal d’alerte."],
      ["Quelle aide au logement pour un alternant ?", "En plus de l’APL, un alternant de moins de 30 ans, dans une entreprise privée non agricole et payé au plus 120 % du Smic, peut demander l’aide Mobili-Jeune d’Action Logement : de 10 à 100 € par mois, 1 100 € au plus par année de formation, sur deux ans maximum. La demande se fait entre 3 mois avant et 5 mois après le début du contrat."],
    ],
  };
  // ---------- Congés du stagiaire (23/12/2026) ----------
  const srcAN15840 = ext("https://www.assemblee-nationale.fr/dyn/16/questions/QANR5L16QE15840", "réponse du ministère de l’Éducation nationale à la question écrite n° 15840, Journal officiel du 21 mai 2024");
  const srcGuide26 = ext("https://www.enseignementsup-recherche.gouv.fr/sites/default/files/2025-06/guide-des-stages-2026-37111.pdf", "ministère de l’Enseignement supérieur, Guide des stages 2026 (PDF)");
  const srcF2918 = ext("https://www.service-public.gouv.fr/particuliers/vosdroits/F2918", "Service-Public, contrat d’apprentissage (fiche vérifiée le 1er décembre 2026)");
  const srcRtt = ext("https://www.justice.fr/fiche/reduction-temps-travail-rtt", "Justice.fr, réduction du temps de travail");
  const srcRttAN = ext("https://questions.assemblee-nationale.fr/dyn/13/questions/QANR5L13QE74599.pdf", "réponse à la question écrite n° 74599");
  const cgLong = STG.filter((x) => ["3 à 4 mois", "5 à 6 mois"].includes(x.duration));
  const congesTable = `<div class="gtable"><table><caption>Congés du stagiaire selon la durée du stage</caption><thead><tr><th scope="col">Durée du stage</th><th scope="col">Congés dans la convention</th><th scope="col">Nombre de jours</th></tr></thead><tbody>
<tr><th scope="row">2 mois ou moins</th><td>Facultatifs</td><td>Ce que l’entreprise accepte</td></tr>
<tr><th scope="row">3 ou 4 mois</th><td>La possibilité doit être prévue</td><td>Aucun minimum légal : à négocier</td></tr>
<tr><th scope="row">6 mois</th><td>La possibilité doit être prévue</td><td>Aucun minimum légal : à négocier</td></tr>
<tr><th scope="row">Alternance</th><td>Congés payés des salariés</td><td>5 semaines par an</td></tr>
</tbody></table></div>`;
  const g22 = {
    slug: "conges-stagiaire",
    cat: "organiser-son-stage",
    short: "Congés du stagiaire",
    photo: "guide-conges",
    author: { name: "Yohanin Thirion", role: "cofondateur de Stagavis" },
    published: "2026-12-23",
    modified: "2026-12-26",
    title: "Congés stagiaire : combien de jours pour 3, 4 ou 6 mois ? | Stagavis",
    h1: "Un stagiaire a-t-il droit à des congés ? Jours, paiement et demande",
    description: "Un stagiaire a-t-il droit à des congés ? Ce que dit la loi pour un stage de 2, 3 ou 6 mois : nombre de jours, paiement, RTT, et un modèle de mail.",
    lead: "Un mariage en plein stage, des partiels, une semaine pour souffler au bout de quatre mois : peux-tu poser des jours quand tu es stagiaire ? Oui, mais pas comme un salarié. Voici ce que dit la loi, et comment demander tes jours sans te compliquer la vie.",
    brief: "Oui, un stagiaire peut prendre des congés. Si le stage dure plus de deux mois, la convention doit même prévoir cette possibilité (article L. 124-13 du Code de l’éducation). En revanche, la loi ne fixe aucun nombre de jours minimum et n’oblige pas l’entreprise à les payer : tout se décide dans la convention de stage. Pour un stage de deux mois ou moins, l’entreprise n’est pas obligée d’en accorder. Le bon réflexe : demander tes jours avant de signer.",
    sections: [
      ["Un stagiaire a-t-il droit à des congés ?", `<p>Oui, si ton stage dure plus de deux mois : la convention de stage doit prévoir la possibilité de prendre des congés et des autorisations d’absence. Pour un stage de deux mois ou moins, ce n’est pas obligatoire (${srcF16734}).</p>
<p>Attention au mot « possibilité ». Un stagiaire n’est pas salarié : il ne cumule pas de jours de congés payés chaque mois, comme le ferait un salarié ou un alternant. Il a le droit que le sujet soit prévu par écrit, puis il prend les jours convenus avec l’entreprise et l’école.</p>
${cgLong.length ? `<p>La question se pose souvent : sur Stagavis, ${cgLong.length} des ${STG.length} stages racontés durent trois mois ou plus.</p>` : ""}`],
      ["Combien de jours de congés pour un stage de 3, 4 ou 6 mois ?", `<p>Il n’existe pas de nombre légal. Le ministère de l’Éducation nationale l’a confirmé en 2024 : la loi n’a pas fixé de nombre minimal de jours de congés pour les stagiaires (${srcAN15840}). C’est donc la convention qui le dit, après accord entre toi, l’entreprise et ton établissement.</p>
${congesTable}
<p>Sources : ${srcF16734} ; ${srcF2918}.</p>
<p>Pour fixer une demande raisonnable, demande au service des stages ce qu’il accepte d’habitude, et à l’entreprise ce qu’elle a accordé aux stagiaires précédents. Vérifie aussi la durée minimale exigée par ton école : tes congés ne doivent pas te faire passer en dessous.</p>`],
      ["Les congés d’un stagiaire sont-ils payés ?", `<p>Pas forcément. La gratification rémunère tes heures de présence : un jour de congé n’entre pas dans le calcul, et le payer est facultatif. L’entreprise doit le faire seulement si la convention de stage ou un accord applicable chez elle le prévoit (${srcAN15840}).</p>
<p>Un exemple au minimum légal de 2027, soit 4,50 € par heure : une journée de 7 heures non payée représente 31,50 € en moins sur ta gratification, et une semaine de 35 heures 157,50 €.</p>
<ul>
<li><b>Pour être fixé</b>, cherche dans la convention la ligne sur les congés et celle sur la gratification. Si rien n’est écrit sur le paiement, demande par mail.</li>
<li><b>Si tu es payé par lissage</b> (le même montant chaque mois), l’entreprise régularise selon les heures vraiment faites.</li>
<li><b>Pour calculer ta gratification</b> avec ou sans ces jours, utilise <a href="/simulateur-gratification-stage">le simulateur de gratification</a>.</li>
</ul>`],
      ["Un stagiaire a-t-il droit aux RTT ?", `<p>Pas automatiquement. Les jours de RTT compensent, pour un salarié, une durée de travail supérieure à 35 heures par semaine, et c’est l’accord appliqué dans l’entreprise qui dit qui en profite (${srcRtt}). Un stagiaire n’est pas salarié : il n’y a droit que si l’entreprise l’étend aux stagiaires ou si sa convention le prévoit.</p>
<ul>
<li><b>Tu fais 35 heures</b> : la question ne se pose pas, même pour un salarié.</li>
<li><b>Ton équipe fait 37 ou 39 heures avec des RTT</b> : demande avant de signer si tu suivras le même rythme, et si tu auras les mêmes jours. Fais-le écrire dans la convention.</li>
<li><b>Dans une administration de l’État</b> : le ministère de l’Écologie avait répondu en 2010 qu’il n’y a pas de droit formel aux RTT pour ses stagiaires, et que la convention fixe la règle. En pratique, ils suivaient souvent le régime de leur service (${srcRttAN}).</li>
</ul>
<p>Dans tous les cas, ta gratification se calcule sur tes heures de présence : si tu fais plus de 35 heures, ces heures comptent aussi.</p>`],
      ["Comment demander des congés pendant un stage", `<p>Le meilleur moment, c’est avant de signer la convention : le ministère rappelle que l’étudiant peut négocier ses congés à ce moment-là, ou plus tard avec un avenant (${srcGuide26}).</p>
<ol>
<li><b>Avant la signature</b> : donne les dates que tu connais déjà (examens, mariage, voyage réservé) et demande qu’elles soient écrites dans la convention.</li>
<li><b>Pendant le stage</b> : parles-en d’abord à ton tuteur, puis confirme par mail.</li>
<li><b>Préviens ton école</b> : si l’absence n’était pas prévue ou si la date de fin change, il faut un avenant, signé par les mêmes personnes que la convention.</li>
<li><b>Garde la réponse écrite.</b> Une absence non autorisée peut être signalée à ton établissement.</li>
</ol>
<div class="template"><p><b>Objet : demande d’absence du [date] au [date]</b></p>
<p>Bonjour [prénom du tuteur],</p>
<p>Je souhaiterais m’absenter du [date] au [date], soit [nombre] jours, pour [raison en quelques mots].</p>
<p>D’ici là, j’aurai terminé [mission en cours] et je préparerai un point écrit pour l’équipe. Est-ce que ces dates vous conviennent ?</p>
<p>Si vous êtes d’accord, je préviens mon école, qui me dira si un avenant à la convention est nécessaire.</p>
<p>Merci d’avance,<br>[Prénom Nom]</p></div>`],
      ["Examens, maladie, jours fériés, grossesse : les autres absences", `<p>Toutes les absences ne sont pas des congés. Certaines sont prévues à part.</p>
<ul>
<li><b>Examens et réunions de l’école</b> : la convention précise les conditions dans lesquelles tu peux t’absenter pour tes obligations d’étudiant. Annonce les dates dès que tu les connais.</li>
<li><b>Jours fériés</b> : ils suivent les règles de l’entreprise. Si tes collègues ne travaillent pas le 14 juillet, toi non plus.</li>
<li><b>Maladie</b> : préviens l’entreprise et ton école, et envoie un certificat médical. Au montant minimum de gratification, un stagiaire n’a pas d’indemnités journalières (${srcGuide26}).</li>
<li><b>Grossesse, paternité, adoption</b> : tu as des congés et des autorisations d’absence d’une durée équivalente à ceux des salariés. L’entreprise n’est pas obligée de maintenir la gratification pendant ce temps (${srcF16734}).</li>
<li><b>Rendez-vous médical, événement familial</b> : une courte absence peut être accordée, même si elle n’était pas prévue.</li>
</ul>
<p>Pour l’ensemble des règles (horaires, repas, transport), lis <a href="/guides/droits-du-stagiaire">les droits du stagiaire</a>.</p>`],
      ["Les congés comptent-ils dans la durée du stage ?", `<p>Oui, quand ils sont prévus par la convention. Le guide du ministère indique que les congés et autorisations d’absence prévus dans la convention entrent dans le calcul de la durée du stage : ils comptent donc pour savoir si tu dépasses deux mois et si la gratification est obligatoire (${srcGuide26}).</p>
<p>Ils ne changent pas le reste du calcul : la gratification reste due pour chaque heure de présence, à partir du premier jour. Le détail est dans <a href="/guides/gratification-de-stage">le guide de la gratification</a>.</p>`],
      ["Et si l’entreprise refuse tes congés ?", `<p>L’entreprise peut refuser des dates, surtout si rien n’était prévu. En revanche, pour un stage de plus de deux mois, la convention ne devrait pas rester muette sur les congés : c’est une mention obligatoire.</p>
<ol>
<li><b>Relis ta convention</b>, à la rubrique « congés » ou « autorisations d’absence ».</li>
<li><b>Propose une autre solution</b> : d’autres dates, une demi-journée, des heures décalées dans la limite autorisée.</li>
<li><b>Demande à ton enseignant référent</b> d’en parler avec le tuteur : l’école a signé la convention, elle peut proposer un avenant.</li>
</ol>
<p>Si le désaccord cache un problème plus grave, lis <a href="/guides/rompre-convention-de-stage">comment arrêter un stage qui se passe mal</a>.</p>`],
      ["En alternance, c’est différent", `<p>Un apprenti est un salarié : il a 5 semaines de congés payés par an, plus 5 jours ouvrables payés pour préparer ses examens (${srcF2918}). Si les congés comptent dans ton choix, compare les deux dans <a href="/guides/stage-ou-alternance">stage ou alternance</a>.</p>
<p>Et si tu as déjà fait ton stage, <a href="/partager">raconte-le</a> : dire si tu as pu poser des jours aide vraiment ceux qui arrivent.</p>`],
    ],
    after: cta,
    faq: [
      ["Un stagiaire a-t-il droit à des congés payés ?", "Non, pas au sens des salariés : un stagiaire ne cumule pas de congés payés. Pour un stage de plus de deux mois, la convention doit prévoir la possibilité de prendre des congés, mais leur paiement est facultatif. L’entreprise les paie seulement si la convention de stage ou un accord applicable chez elle le prévoit."],
      ["Combien de jours de congés pour un stage de 6 mois ?", "La loi ne donne aucun chiffre. Pour un stage de 6 mois, la convention doit prévoir la possibilité de prendre des congés, mais le nombre de jours se négocie entre toi, l’entreprise et ton école. Demande-le avant de signer et fais-le écrire dans la convention."],
      ["Un stagiaire a-t-il droit aux RTT ?", "Pas automatiquement : les RTT sont prévus pour les salariés qui travaillent plus de 35 heures par semaine, par un accord dans l’entreprise. Un stagiaire en bénéficie seulement si l’entreprise les étend aux stagiaires ou si sa convention le prévoit. Si ton équipe fait plus de 35 heures, pose la question avant de signer."],
      ["Un stagiaire de 2 mois peut-il prendre des congés ?", "C’est possible si l’entreprise est d’accord, mais elle n’est pas obligée : pour un stage de deux mois ou moins, la convention n’a pas à prévoir de congés. Si tu as une date importante, annonce-la dès l’entretien et fais-la noter dans la convention."],
      ["Peut-on poser des congés sans l’accord de son tuteur ?", "Non. Une absence non autorisée peut être signalée à ton établissement, et les heures non faites peuvent être retirées de ta gratification. Demande par écrit, attends la réponse et garde-la. Si l’absence change la date de fin du stage, il faut un avenant à la convention."],
      ["Un stagiaire travaille-t-il les jours fériés ?", "Il suit les règles de l’entreprise, comme les salariés. Si le jour férié est chômé dans l’entreprise, le stagiaire ne vient pas. Si l’entreprise travaille ce jour-là, il peut être présent, sauf le 1er mai, en principe chômé pour tous."],
      ["Un stagiaire malade est-il payé ?", "La gratification est versée pour les heures de présence, donc un jour d’absence pour maladie n’est en principe pas payé. Au montant minimum de gratification, il n’y a pas non plus d’indemnités journalières. Préviens vite l’entreprise et ton école, et envoie un certificat médical."],
    ],
  };

  // ---------- Rompre une convention de stage (23/12/2026) ----------
  const srcL12415 = ext("https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000029234219", "Code de l’éducation, article L. 124-15");
  const srcSignal = ext("https://www.service-public.gouv.fr/particuliers/vosdroits/R50241", "Service-Public, signaler des violences sexistes ou sexuelles en ligne");
  const ruptTable = `<div class="gtable"><table><caption>Arrêt d’un stage : ton école peut-elle le valider ?</caption><thead><tr><th scope="col">Pourquoi le stage s’arrête</th><th scope="col">Ce que prévoit la loi</th></tr></thead><tbody>
<tr><th scope="row">Maladie, accident</th><td>L’école valide le stage ou propose une autre solution</td></tr>
<tr><th scope="row">Grossesse, paternité, adoption</th><td>L’école valide le stage ou propose une autre solution</td></tr>
<tr><th scope="row">Convention non respectée</th><td>Idem, si l’école est d’accord avec l’arrêt</td></tr>
<tr><th scope="row">L’entreprise met fin au stage</th><td>L’école valide le stage ou propose une autre solution</td></tr>
<tr><th scope="row">Autre raison (ennui, autre offre, CDI)</th><td>Rien de garanti : cela dépend de ton école</td></tr>
</tbody></table></div>`;
  const g23 = {
    slug: "rompre-convention-de-stage",
    cat: "organiser-son-stage",
    short: "Arrêter un stage",
    photo: "guide-rupture",
    author: { name: "Iban Saint Pierre", role: "cofondateur de Stagavis" },
    published: "2026-12-23",
    modified: "2026-12-23",
    title: "Rompre une convention de stage : la marche à suivre | Stagavis",
    h1: "Rompre une convention de stage : quand et comment arrêter un stage",
    description: "Stage qui se passe mal ou autre offre ? Comment rompre une convention de stage, dans quels cas il peut être validé quand même, et un modèle de mail.",
    lead: "Missions qui n’ont rien à voir, ambiance invivable, problème de santé, ou tout simplement une autre opportunité : un stage peut s’arrêter avant la fin. Mais pas du jour au lendemain, ni sans ton école. Voici comment faire proprement.",
    brief: "Oui, tu peux arrêter un stage avant la fin. La règle : prévenir par écrit l’entreprise et ton établissement, qui examinent la situation avec toi avant l’arrêt définitif. Si tu arrêtes pour maladie, accident, grossesse, paternité, adoption, ou parce que la convention n’est pas respectée (avec l’accord de ton école), ton établissement valide le stage ou te propose une autre solution. Pour une autre raison, comme un CDI, tout dépend de ton école : parle-lui avant d’annoncer ton départ.",
    sections: [
      ["Peut-on arrêter un stage avant la fin ?", `<p>Oui. Une convention de stage n’est pas un contrat de travail : il n’y a ni démission ni licenciement. Mais elle est signée par plusieurs parties, et l’arrêt les concerne toutes.</p>
<p>La convention type du ministère prévoit la règle suivante : la partie qui veut arrêter (toi, l’entreprise ou l’école) prévient immédiatement les deux autres par écrit, les raisons sont examinées ensemble, et la décision définitive vient seulement après cette discussion (${srcGuide26}).</p>
<p>Ta propre convention peut ajouter un délai ou une démarche. Commence toujours par la relire, à la rubrique « interruption », « suspension » ou « résiliation » : cette mention est obligatoire.</p>`],
      ["Dans quels cas ton stage peut-il être validé quand même ?", `<p>Un stage arrêté n’est pas forcément perdu. La loi cite plusieurs situations où ton établissement doit valider le stage, même incomplet, ou te proposer une autre façon de valider ta formation (${srcL12415}).</p>
${ruptTable}
<p>Autre solution possible : reporter la fin du stage, si tous les signataires de la convention sont d’accord (${srcF16734}).</p>`],
      ["Ton stage se passe mal : ce que tu peux essayer d’abord", `<p>Beaucoup de stages se débloquent avec une discussion et un appel de l’école. Avant de partir, essaie dans cet ordre :</p>
<ol>
<li><b>Note des faits</b> : dates, missions demandées, horaires, phrases exactes. C’est plus utile que « ça se passe mal ».</li>
<li><b>Parle à ton tuteur</b> avec une demande précise : une mission qui correspond à la convention, un point par semaine, des horaires respectés.</li>
<li><b>Écris à ton enseignant référent</b> dès que ça coince. Il est là pour suivre le stage, et il peut appeler l’entreprise.</li>
<li><b>Compare avec la convention</b> : missions, horaires, gratification. Si elle n’est pas respectée, dis-le par écrit. Les règles sont dans <a href="/guides/droits-du-stagiaire">les droits du stagiaire</a>.</li>
</ol>
<p>S’il s’agit de <b>harcèlement, de violences ou d’un danger</b>, n’attends pas : mets-toi en sécurité, préviens ton école le jour même et un proche. Le stagiaire est protégé contre le harcèlement moral et sexuel comme un salarié (${srcF16734}). Tu peux aussi faire un signalement en ligne (${srcSignal}).</p>`],
      ["Comment rompre une convention de stage, étape par étape", `<ol>
<li><b>Relis la convention</b> : délai à respecter, forme de la demande, personnes à prévenir.</li>
<li><b>Appelle ton école avant d’annoncer quoi que ce soit.</b> Demande ce qui se passe pour ton année : validation partielle, nouveau stage, rattrapage.</li>
<li><b>Préviens par écrit l’entreprise et l’école</b>, avec la raison et la date souhaitée. Un mail suffit souvent ; si la convention demande un courrier recommandé, envoie-le.</li>
<li><b>Participez à la discussion</b> : l’école, l’entreprise et toi examinez les raisons et cherchez une solution.</li>
<li><b>Fais écrire la décision</b> : date de fin, signatures, conséquences pour la validation.</li>
<li><b>Récupère tes papiers</b> : attestation de stage, dernier versement, documents de travail que tu as le droit de garder pour ton rapport.</li>
</ol>`],
      ["Modèle de mail pour arrêter un stage", `<p>Reste factuel et poli, même si tu es en colère : ce mail pourra être relu par ton école.</p>
<div class="template"><p><b>Objet : demande d’arrêt de mon stage, [Prénom Nom]</b></p>
<p>Bonjour [nom du tuteur], bonjour [nom de l’enseignant référent],</p>
<p>Je suis en stage chez [entreprise] depuis le [date], jusqu’au [date prévue]. Je souhaite mettre fin à ce stage à partir du [date].</p>
<p>La raison est la suivante : [deux ou trois phrases, avec des faits et des dates].</p>
<p>Comme le prévoit la convention, je vous propose d’en parler ensemble cette semaine. Je suis disponible [jours et horaires].</p>
<p>D’ici là, je termine [mission en cours] et je prépare un point écrit pour la suite.</p>
<p>Cordialement,<br>[Prénom Nom], [téléphone]</p></div>`],
      ["Arrêter un stage pour un CDI ou un autre stage", `<p>La loi ne cite pas une meilleure offre parmi les raisons qui garantissent la validation du stage. C’est donc possible, mais avec l’accord de ton école et de l’entreprise (${srcGuide26}).</p>
<ul>
<li><b>Demande d’abord à la nouvelle entreprise</b> si elle peut attendre la fin de ton stage. Quelques semaines d’attente règlent souvent le problème.</li>
<li><b>Vérifie ton diplôme</b> : si le stage est obligatoire, l’arrêter peut bloquer ton année.</li>
<li><b>Si l’offre vient de ton entreprise de stage</b>, tu as un avantage : en cas d’embauche dans les 3 mois après le stage, sa durée est déduite de la période d’essai (${srcF16734}). Le détail est dans <a href="/guides/embauche-apres-stage">se faire embaucher après un stage</a>.</li>
</ul>`],
      ["Quand c’est l’entreprise qui met fin au stage", `<p>L’entreprise peut arrêter le stage si le stagiaire ne respecte pas certaines règles : faute grave, discipline, confidentialité, sécurité, horaires. Elle doit alors informer l’enseignant référent et l’établissement, et leur donner les éléments qui le justifient. Elle ne peut pas te sanctionner elle-même : seule ton école peut prendre une sanction disciplinaire (${srcGuide26}).</p>
<p>Dans ce cas, ton école valide le stage ou te propose une autre solution : c’est prévu par la loi (${srcL12415}). Donne-lui ta version, avec des dates et des documents.</p>`],
      ["Gratification et attestation après un arrêt", `<p>Ce que tu as fait reste dû. Quand un stage s’arrête définitivement, la gratification est régularisée selon les heures vraiment effectuées. L’entreprise doit aussi te remettre une attestation de stage, avec la durée totale et le montant versé (${srcF16734}).</p>
<p>Pour vérifier la somme, compte tes heures et passe par <a href="/simulateur-gratification-stage">le simulateur</a>. Ensuite, si tu dois retrouver un stage vite, commence par <a href="/guides/trouver-un-stage">notre méthode pour trouver un stage</a> et <a href="/offres">les offres du moment</a>.</p>
<p>Un stage qui s’est mal passé peut aussi se raconter, avec des faits et sans régler ses comptes : <a href="/partager">ton témoignage</a> peut être anonyme.</p>`],
    ],
    after: cta,
    faq: [
      ["Un stagiaire peut-il rompre sa convention de stage ?", "Oui. Il prévient par écrit l’entreprise et son établissement, qui examinent la situation avec lui avant l’arrêt définitif. Il faut relire la convention, qui précise les conditions de suspension et de résiliation, et parler à l’école en premier pour connaître les conséquences sur le diplôme."],
      ["Y a-t-il un préavis pour arrêter un stage ?", "La loi ne fixe pas de préavis. Ta convention peut en prévoir un : regarde la rubrique « interruption » ou « résiliation ». Sans délai écrit, propose une date raisonnable qui te laisse le temps de terminer ta mission en cours et de transmettre ton travail."],
      ["Un stage interrompu est-il validé ?", "Si l’arrêt vient d’une maladie, d’un accident, d’une grossesse, d’une paternité, d’une adoption, d’une convention non respectée (avec l’accord de l’école) ou d’une décision de l’entreprise, l’établissement valide le stage ou propose une autre solution. Pour une autre raison, c’est l’établissement qui décide."],
      ["Peut-on arrêter un stage pour un CDI ?", "C’est possible avec l’accord de ton école et de l’entreprise, mais la loi ne garantit pas la validation du stage dans ce cas. Demande d’abord au nouvel employeur s’il peut attendre, et vérifie que l’arrêt ne bloque pas ton diplôme."],
      ["L’entreprise peut-elle renvoyer un stagiaire ?", "Elle peut mettre fin au stage, par exemple en cas de faute grave ou de non-respect des horaires ou de la sécurité. Elle doit prévenir l’établissement et l’enseignant référent et expliquer les raisons. Seule l’école peut prendre une sanction disciplinaire."],
      ["Est-on payé si on arrête son stage ?", "Oui, pour les heures déjà faites si le stage donne droit à une gratification. À l’arrêt définitif, l’entreprise régularise le montant selon les heures vraiment effectuées. Elle doit aussi te remettre une attestation de stage qui indique la durée et la somme versée."],
    ],
  };

  // ---------- Mails de remerciement (23/12/2026) ----------
  const srcFTMerci = ext("https://www.francetravail.fr/candidat/vos-recherches/preparer-votre-candidature/cv-lettre-de-motivation-e-mail/le-mail-post-entretien-pour-fair.html", "France Travail, l’e-mail post-entretien (page consultée le 23 décembre 2026)");
  const merciTable = `<div class="gtable"><table><caption>Quel mail de remerciement, et quand l’envoyer</caption><thead><tr><th scope="col">Situation</th><th scope="col">Quand</th><th scope="col">Le plus important</th></tr></thead><tbody>
<tr><th scope="row">Après un entretien</th><td>Sous 2 jours</td><td>Un détail précis de l’échange</td></tr>
<tr><th scope="row">Stage accepté</th><td>Le jour même</td><td>Ton accord, les dates, la convention</td></tr>
<tr><th scope="row">Stage refusé par toi</th><td>Dès que tu as décidé</td><td>Une réponse claire et courte</td></tr>
<tr><th scope="row">Fin de stage</th><td>Le dernier jour ou le lendemain</td><td>Ce que tu as appris, avec un exemple</td></tr>
</tbody></table></div>`;
  const g24 = {
    slug: "mail-de-remerciement-stage",
    cat: "candidater",
    short: "Mail de remerciement",
    photo: "guide-merci",
    author: { name: "Yohanin Thirion", role: "cofondateur de Stagavis" },
    published: "2026-12-23",
    modified: "2026-12-23",
    title: "Mail de remerciement de stage : 6 exemples à copier | Stagavis",
    h1: "Mail de remerciement de stage : 6 exemples selon ta situation",
    description: "Mail de remerciement après un entretien de stage, pour un stage accepté, en fin de stage ou pour refuser une offre : 6 exemples courts à adapter.",
    lead: "Un mail de remerciement prend cinq minutes et laisse une bonne dernière impression. Encore faut-il qu’il ne ressemble pas à un copier-coller. Voici six exemples courts, pour chaque moment du stage, et ce qui fait la différence.",
    brief: "Un bon mail de remerciement tient en 5 à 10 lignes : merci, un détail précis, la suite. Après un entretien, envoie-le sous deux jours, c’est le délai conseillé par France Travail. Quand ton stage est accepté, réponds le jour même en confirmant les dates et la convention. En fin de stage, écris à ton tuteur le dernier jour ou le lendemain, avec un exemple de ce que tu as appris.",
    sections: [
      ["Quand envoyer un mail de remerciement", `<p>À quatre moments : après l’entretien, quand le stage est accepté, quand tu refuses une offre et à la fin du stage. Le ton change peu, mais le but n’est pas le même.</p>
${merciTable}
<p>Source pour le délai après l’entretien : ${srcFTMerci}.</p>`],
      ["Mail de remerciement après un entretien de stage", `<p>France Travail conseille d’écrire dans les deux jours, en 5 à 10 lignes, avec un remerciement et un rappel de ce qui a été dit, sans répéter ta lettre de motivation (${srcFTMerci}).</p>
<div class="template"><p><b>Objet : merci pour notre échange, stage [intitulé]</b></p>
<p>Bonjour [Madame / Monsieur Nom],</p>
<p>Merci pour le temps que vous m’avez accordé [hier / mardi]. Notre échange sur [sujet précis abordé] m’a donné une idée plus concrète du poste.</p>
<p>[Une phrase qui relie ce sujet à ce que tu sais faire ou as déjà fait.]</p>
<p>Ce stage, du [date] au [date], m’intéresse toujours autant, et je reste disponible si vous avez besoin d’une information de plus.</p>
<p>Bonne journée,<br>[Prénom Nom], [téléphone]</p></div>
<p>Pas de nouvelles après une dizaine de jours ? Passe à <a href="/guides/relancer-candidature-stage">la relance</a>.</p>`],
      ["Mail pour confirmer et remercier : stage accepté", `<p>Réponds vite et confirme par écrit ce qui a été dit. C’est aussi le bon moment pour lancer la convention, car il faut toutes les signatures avant le premier jour.</p>
<div class="template"><p><b>Objet : confirmation de mon stage du [date] au [date]</b></p>
<p>Bonjour [Madame / Monsieur Nom],</p>
<p>Merci pour cette bonne nouvelle. Je vous confirme que j’accepte le stage de [intitulé], du [date] au [date], à [ville].</p>
<p>Pour préparer la convention, pourriez-vous m’indiquer le nom de mon tuteur, les horaires et le montant de la gratification ? Je transmets le tout à mon école cette semaine.</p>
<p>J’ai hâte de rejoindre l’équipe.</p>
<p>Bien à vous,<br>[Prénom Nom], [téléphone]</p></div>
<p>La liste complète des informations à demander est dans <a href="/guides/convention-de-stage">le guide de la convention de stage</a>.</p>`],
      ["Mail de remerciement de fin de stage à ton tuteur", `<p>C’est celui qui compte le plus : ton tuteur peut te recommander, te rappeler pour un poste ou parler de toi. Cite une chose précise qu’il t’a apprise.</p>
<div class="template"><p><b>Objet : merci pour ces [nombre] mois</b></p>
<p>Bonjour [prénom],</p>
<p>Mon stage se termine aujourd’hui et je voulais vous remercier pour votre accompagnement.</p>
<p>Je retiens surtout [une mission ou un moment précis] : j’y ai appris à [compétence], et je m’en resservirai pour [suite de tes études ou projet].</p>
<p>J’ai laissé [dossier, fichier, mode d’emploi] à [endroit ou personne], pour que la suite soit simple. J’espère que nos chemins se recroiseront. Voici mon adresse personnelle : [adresse].</p>
<p>Encore merci,<br>[Prénom Nom]</p></div>`],
      ["Mail de fin de stage à toute l’équipe", `<p>Plus court, plus léger, et envoyé avant que ton adresse professionnelle ne soit coupée.</p>
<div class="template"><p><b>Objet : dernier jour, et merci !</b></p>
<p>Bonjour à tous,</p>
<p>C’est mon dernier jour parmi vous. Merci pour votre accueil et pour toutes les questions auxquelles vous avez répondu, surtout sur [sujet, avec une touche d’humour si l’ambiance s’y prête].</p>
<p>Je garde un très bon souvenir de [moment ou projet]. Pour rester en contact : [adresse personnelle ou LinkedIn].</p>
<p>À bientôt,<br>[Prénom]</p></div>`],
      ["Demander une recommandation en remerciant", `<p>Quelques jours après la fin du stage, quand tout est encore frais, tu peux demander une lettre ou une recommandation sur LinkedIn. Facilite le travail de ton tuteur : rappelle-lui deux ou trois missions.</p>
<div class="template"><p><b>Objet : une recommandation après mon stage ?</b></p>
<p>Bonjour [prénom],</p>
<p>Encore merci pour ces mois passés dans votre équipe. Je prépare maintenant [suite : candidature, master, alternance].</p>
<p>Accepteriez-vous d’écrire quelques lignes de recommandation ? Si cela vous aide, voici ce que j’ai fait pendant le stage : [mission 1], [mission 2], [résultat dont tu es fier].</p>
<p>Je comprendrais tout à fait si vous n’avez pas le temps.</p>
<p>Bonne journée,<br>[Prénom Nom]</p></div>
<p>Si tu espères plutôt être embauché, lis <a href="/guides/embauche-apres-stage">se faire embaucher après un stage</a>.</p>`],
      ["Refuser une offre de stage par mail, poliment", `<p>Tu as reçu deux réponses positives ? Préviens vite l’entreprise que tu ne choisis pas : elle pourra proposer la place à quelqu’un d’autre. Inutile de te justifier longuement.</p>
<div class="template"><p><b>Objet : votre proposition de stage, [intitulé]</b></p>
<p>Bonjour [Madame / Monsieur Nom],</p>
<p>Merci pour votre proposition et pour le temps que vous m’avez consacré. Après réflexion, j’ai choisi une autre offre, plus proche de mon projet de [domaine].</p>
<p>Je préfère vous le dire rapidement pour ne pas bloquer votre recrutement. J’ai beaucoup apprécié notre échange et je vous souhaite une bonne continuation.</p>
<p>Cordialement,<br>[Prénom Nom]</p></div>
<p>Si tu as déjà signé une convention, ce n’est plus un simple refus : lis <a href="/guides/rompre-convention-de-stage">comment rompre une convention de stage</a>.</p>`],
      ["Les erreurs qui gâchent un mail de remerciement", `<ul>
<li><b>Le texte passe-partout</b> : sans un détail précis, le mail n’apporte rien.</li>
<li><b>Le roman</b> : au-delà d’une dizaine de lignes, il ne sera pas lu en entier.</li>
<li><b>Se croire déjà pris</b> : après un entretien, tu restes candidat. Pas de « quand je commencerai ».</li>
<li><b>La demande cachée</b> : un merci suivi de « et au fait, vous avez décidé ? » devient une relance maladroite. Garde ta question pour plus tard.</li>
<li><b>L’erreur de nom</b> : relis le nom de la personne et de l’entreprise, surtout si tu réutilises un modèle.</li>
<li><b>Le retard</b> : deux semaines après l’entretien, ce n’est plus un merci, c’est une relance.</li>
</ul>
<p>Et une fois ton stage terminé, le plus beau merci pour la promo suivante, c’est <a href="/partager">ton témoignage</a>. Il t’aidera aussi à préparer <a href="/guides/rapport-de-stage">ton rapport de stage</a>.</p>`],
    ],
    after: cta,
    faq: [
      ["Faut-il envoyer un mail de remerciement après un entretien de stage ?", "Ce n’est pas obligatoire, mais c’est utile : il confirme ta motivation et rappelle ton nom au recruteur. France Travail conseille de l’envoyer dans les deux jours, en 5 à 10 lignes, avec un élément précis de l’échange. Évite d’y recopier ta lettre de motivation."],
      ["Comment remercier son tuteur à la fin du stage ?", "Écris-lui le dernier jour ou le lendemain. Remercie-le pour son accompagnement, cite une mission ou un conseil qui t’a marqué, dis ce que tu en feras et laisse ton adresse personnelle. Un mot dit de vive voix en plus du mail fait toujours plaisir."],
      ["Que répondre quand un stage est accepté ?", "Remercie, confirme que tu acceptes, rappelle l’intitulé et les dates, puis demande les informations pour la convention : nom du tuteur, horaires, gratification. Réponds le jour même si tu es sûr de toi. Le stage ne commence qu’une fois la convention signée par tous."],
      ["Quel objet mettre dans un mail de remerciement ?", "Un objet court qui permet de te retrouver : « merci pour notre échange, stage marketing » après un entretien, ou « merci pour ces six mois » en fin de stage. Évite « Remerciements » tout seul, qui ne dit ni qui tu es ni de quoi tu parles."],
      ["Comment refuser une offre de stage par mail ?", "Remercie pour la proposition, dis clairement que tu ne l’acceptes pas et donne une raison courte, comme une offre plus proche de ton projet. Envoie ta réponse dès que ta décision est prise. Si la convention est déjà signée, préviens d’abord ton école."],
    ],
  };

  // ---------- Convention de stage sans école (23/12/2026) ----------
  const srcF14102 = ext("https://www.service-public.gouv.fr/particuliers/vosdroits/F14102", "Service-Public, période de mise en situation en milieu professionnel (fiche vérifiée le 20 mars 2026)");
  const srcImmersion = ext("https://immersion-facile.beta.gouv.fr/", "Immersion Facilitée");
  const srcF13278 = ext("https://www.service-public.gouv.fr/particuliers/vosdroits/F13278", "Service-Public, service civique (fiche vérifiée le 17 juillet 2026)");
  const sansTable = `<div class="gtable"><table><caption>Faire un stage sans école : quelle solution selon ta situation</caption><thead><tr><th scope="col">Ta situation</th><th scope="col">La solution</th><th scope="col">Qui contacter</th></tr></thead><tbody>
<tr><th scope="row">Sans emploi</th><td>Immersion professionnelle (PMSMP)</td><td>France Travail</td></tr>
<tr><th scope="row">Moins de 26 ans, sorti de l’école</th><td>Immersion professionnelle (PMSMP)</td><td>Mission locale</td></tr>
<tr><th scope="row">En situation de handicap</th><td>Immersion professionnelle (PMSMP)</td><td>Cap emploi</td></tr>
<tr><th scope="row">Au RSA</th><td>Immersion professionnelle (PMSMP)</td><td>Conseil départemental</td></tr>
<tr><th scope="row">Étudiant, stage non prévu au programme</th><td>Stage facultatif avec convention</td><td>Le service des stages de ton école</td></tr>
<tr><th scope="row">Étudiant en année de césure</th><td>Césure sous forme de stage</td><td>Ton établissement</td></tr>
</tbody></table></div>`;
  const g25 = {
    slug: "convention-de-stage-sans-ecole",
    cat: "organiser-son-stage",
    short: "Stage sans école",
    photo: "guide-sans-ecole",
    author: { name: "Iban Saint Pierre", role: "cofondateur de Stagavis" },
    published: "2026-12-23",
    modified: "2026-12-23",
    title: "Convention de stage sans école : les vraies solutions | Stagavis",
    h1: "Convention de stage sans école : est-ce possible, et comment faire ?",
    description: "Convention de stage sans école : pourquoi c’est impossible pour un stage étudiant, et les solutions légales et gratuites (France Travail, mission locale, césure).",
    lead: "Tu as terminé tes études, tu es entre deux formations ou ton école refuse de signer, et une entreprise te demande une convention ? Voici ce qui est possible légalement, à qui t’adresser, et les offres payantes dont il faut se méfier.",
    brief: "Sans école ni organisme de formation, tu ne peux pas avoir de convention de stage étudiant : elle doit être signée par un établissement, dans une formation d’au moins 200 heures de cours par an. Mais il existe un équivalent gratuit : la période de mise en situation en milieu professionnel (PMSMP), aussi appelée immersion. Elle dure un mois au plus, avec une convention signée via France Travail, la mission locale (moins de 26 ans), Cap emploi ou le conseil départemental. Si tu es encore étudiant, demande plutôt un stage facultatif ou une césure à ton école.",
    sections: [
      ["Peut-on avoir une convention de stage sans école ?", `<p>Non, pas pour un stage étudiant. La convention est signée par cinq personnes, dont ton établissement et ton enseignant référent (${srcF16734}). Sans eux, il n’y a pas de convention de stage.</p>
<p>Le stage doit aussi faire partie d’une formation d’au moins 200 heures de cours par an, sans compter le stage lui-même. Si la formation comporte moins de 50 heures en présence des élèves, l’établissement doit obtenir une dérogation (${srcGuide26}). Seule exception au rattachement à un cursus : la césure sous forme de stage.</p>
<p>Une entreprise qui t’accueille « en stage » sans convention prend un risque, et toi aussi : rien n’encadre tes missions, tes horaires, ta gratification ni ta protection en cas d’accident.</p>`],
      ["Quelle solution selon ta situation ?", `<p>Il existe une solution légale et gratuite dans la plupart des cas. Repère ta ligne :</p>
${sansTable}
<p>Sources : ${srcF14102} ; ${srcGuide26}.</p>`],
      ["La PMSMP, le « stage » sans école", `<p>La période de mise en situation en milieu professionnel sert à découvrir un métier, confirmer un projet ou amorcer un recrutement. C’est ce qui ressemble le plus à un stage quand tu n’as plus d’école (${srcF14102}).</p>
<ul>
<li><b>Durée</b> : un mois au plus, en continu ou par morceaux. Elle peut être renouvelée une fois si l’objectif n’est pas atteint.</li>
<li><b>Chez le même employeur</b> : deux conventions au plus, avec des objectifs différents, et 60 jours au total sur 12 mois.</li>
<li><b>Ton statut</b> : tu n’es pas l’employé de l’entreprise, et tu gardes ton allocation chômage ou ton RSA si tu en touches.</li>
<li><b>Paiement</b> : la structure qui t’accueille peut te verser une gratification, mais elle n’y est pas obligée.</li>
<li><b>Règles sur place</b> : mêmes horaires et mêmes repos que les salariés.</li>
</ul>
<p>La convention est signée par toi, la structure d’accueil et l’organisme qui prescrit l’immersion.</p>`],
      ["Comment demander une immersion, étape par étape", `<ol>
<li><b>Trouve ton interlocuteur</b> : France Travail (inscrit ou non), la mission locale si tu as moins de 26 ans, Cap emploi ou le conseil départemental.</li>
<li><b>Trouve une entreprise</b> : tu peux proposer celle qui te plaît, ou chercher sur le site public ${srcImmersion}, qui liste des entreprises prêtes à accueillir et permet de remplir la demande de convention en ligne.</li>
<li><b>Écris ton objectif</b> en une phrase : le métier que tu veux découvrir ou la compétence que tu veux tester.</li>
<li><b>Fais valider la convention</b> avant de commencer : dates, horaires, tâches, objectifs.</li>
<li><b>Prépare la suite</b> : demande un retour écrit à la fin, utile pour ton CV ou une embauche.</li>
</ol>
<p>Pour convaincre l’entreprise, les mêmes méthodes qu’un stage fonctionnent : <a href="/guides/candidature-spontanee">la candidature spontanée</a> et <a href="/guides/relancer-candidature-stage">la relance</a>.</p>`],
      ["Tu es étudiant, mais ton école ne prévoit pas de stage", `<p>Tu peux quand même faire un stage. Le guide du ministère le précise : un stage qui ne rapporte pas de crédits est possible, à l’initiative de l’étudiant, si l’équipe pédagogique l’autorise (${srcGuide26}).</p>
<ul>
<li><b>Demande au service des stages</b> si les stages facultatifs sont acceptés, et jusqu’à quelle date.</li>
<li><b>Explique le lien</b> entre les missions et ta formation : c’est ce que l’équipe vérifie.</li>
<li><b>Pense à la césure</b> si tu veux plusieurs mois : tout est dans <a href="/guides/annee-de-cesure">le guide de l’année de césure</a>.</li>
</ul>
<p>Une fois l’accord obtenu, la démarche est la même que pour un stage obligatoire : suis <a href="/guides/convention-de-stage">le guide de la convention de stage</a>.</p>`],
      ["S’inscrire quelque part juste pour une convention : attention", `<p>Des sites vendent une inscription à une formation en ligne avec convention de stage. Ce n’est pas forcément illégal, mais la formation doit être réelle. Avant de payer, vérifie :</p>
<ul>
<li><b>200 heures de cours par an</b> au minimum, sans compter le stage ;</li>
<li><b>une dérogation du rectorat</b> si la formation comporte moins de 50 heures en présentiel : demande à la voir ;</li>
<li><b>un vrai suivi</b> : un enseignant référent, un programme, une évaluation ;</li>
<li><b>un lien avec le stage</b> : les missions doivent correspondre à la formation.</li>
</ul>
<p>Si l’organisme te promet une convention « en 24 heures » sans te parler de cours, passe ton chemin (règles : ${srcGuide26}).</p>`],
      ["Les autres façons d’avoir une première expérience", `<ul>
<li><b>Un contrat court</b> : si l’entreprise a vraiment besoin de toi, un CDD ou un job étudiant est plus simple et mieux payé qu’un stage. Des étudiants racontent les leurs dans <a href="/experiences">les témoignages</a>.</li>
<li><b>L’alternance</b> : tu es salarié et tu prépares un diplôme. Compare dans <a href="/guides/stage-ou-alternance">stage ou alternance</a>.</li>
<li><b>Le service civique</b> : une mission d’intérêt général de 6 mois à 1 an, indemnisée et ouverte sans condition de diplôme (${srcF13278}).</li>
</ul>
<p>Pour voir quelles entreprises accueillent des débutants près de chez toi, parcours <a href="/entreprises">les entreprises racontées par les étudiants</a> et <a href="/offres">les offres du moment</a>.</p>`],
    ],
    after: cta,
    faq: [
      ["Peut-on faire un stage sans être inscrit dans une école ?", "Pas un stage étudiant, car la convention doit être signée par un établissement. En revanche, tu peux faire une période de mise en situation en milieu professionnel (PMSMP), avec une convention gratuite passée via France Travail, la mission locale, Cap emploi ou le conseil départemental."],
      ["France Travail peut-il signer une convention de stage ?", "France Travail ne signe pas de convention de stage étudiant, mais il peut prescrire une immersion professionnelle, la PMSMP, avec sa propre convention. Elle est ouverte aux demandeurs d’emploi, inscrits ou non, et dure un mois au plus, avec un renouvellement possible."],
      ["La mission locale peut-elle faire une convention de stage ?", "La mission locale accompagne les jeunes de moins de 26 ans et peut prescrire une immersion en entreprise (PMSMP). La convention est signée par toi, l’entreprise et la mission locale. Prends rendez-vous avec celle de ta ville et viens si possible avec le nom d’une entreprise intéressée."],
      ["Peut-on faire un stage de 6 mois sans école ?", "Non : l’immersion professionnelle est limitée à un mois, renouvelable une fois, et à 60 jours sur 12 mois chez le même employeur. Pour une expérience de plusieurs mois, regarde plutôt un CDD, l’alternance ou le service civique, ou une césure si tu es encore étudiant."],
      ["Les conventions de stage vendues en ligne sont-elles légales ?", "Seulement si elles vont avec une vraie formation : au moins 200 heures de cours par an, un enseignant référent et, pour moins de 50 heures en présentiel, une dérogation du rectorat. Une convention vendue seule, sans cours, ne remplit pas ces conditions."],
      ["Est-on payé pendant une PMSMP ?", "Tu n’es pas l’employé de la structure, mais tu gardes ton allocation chômage ou ton RSA si tu en touches. La structure d’accueil peut te verser une gratification, mais ce n’est pas obligatoire. Vérifie ce point avec l’organisme qui signe la convention avant de commencer."],
    ],
  };
  return [g1, g2, g3, g4, g5, g6, g7, g8, g9, g10, g11, g12, g13, g14, g15, g16, g17, g18, g19, g20, g21, g22, g23, g24, g25, ...pupilGuides({ photo })];
}
