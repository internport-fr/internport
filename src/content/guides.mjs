// Guides : texte éditorial + chiffres calculés à partir des témoignages publiés.
import { esc, clean, PAY, isPaid, abroad, author, schoolOf, plural } from "../../public/assets/js/shared.mjs";

const quote = (x) => `<blockquote class="pq"><p>${esc(x.advice)}</p><footer>${esc(author(x))}${schoolOf(x) ? `, ${esc(schoolOf(x))}` : ""} · ${esc(x.role)} chez <a href="/entreprises/${x.cslug}">${esc(x.company)}</a>, ${esc(x.city || x.meta.name)}</footer></blockquote>`;
const cta = `<div class="wrap"><div class="card card--signal invite"><div><h2 class="h3">Tu es déjà passé par là ?</h2><p>Ton témoignage rendra ce guide plus juste pour la promo suivante.</p></div><a class="btn btn--ink" href="/partager">Partager mon stage</a></div></div>`;

export function guides(D, { tickets, bars, inCountry }) {
  const { X, stats } = D;
  const A = X.filter(abroad);
  const nA = A.length;
  const spA = A.filter((x) => x.channel === "Candidature spontanée").length;
  const paidA = A.filter(isPaid).length;
  const advA = A.filter((x) => clean(x.advice) && x.advice.length > 15);
  const adv = X.filter((x) => clean(x.advice) && x.advice.length > 15);
  const relance = adv.filter((x) => /relanc|rappel|appel|telephon|mail/i.test(x.advice));
  const spont = X.filter((x) => x.channel === "Candidature spontanée");
  const pct = stats.pct;
  const byType = (t) => X.filter((x) => x.type === t);
  const payBars = (arr) => bars(PAY.map((p) => [p, arr.filter((x) => x.pay === p).length]), arr.length);
  const destList = [...new Set(A.map((x) => x.meta.name))];

  // Stage à l'étranger : chiffres calculés à partir des témoignages publiés.
  const stA1 = A.filter((x) => x.type === "Stage");
  const abCountries = (D.countries || []).filter((c) => c.slug !== "france" && c.items.length).sort((p, q) => q.items.length - p.items.length || p.name.localeCompare(q.name, "fr"));
  const destLinks = abCountries.map((c) => `<a href="/destinations/${c.slug}">${esc(inCountry(c.name))}</a> (${c.items.length})`);
  const chanA = Object.entries(A.reduce((m, x) => (x.channel ? ((m[x.channel] = (m[x.channel] || 0) + 1), m) : m), {})).sort((p, q) => q[1] - p[1]);
  const lst1 = (arr) => (arr.length <= 1 ? arr.join("") : arr.slice(0, -1).join(", ") + " et " + arr[arr.length - 1]);
  const ext = (href, label) => `<a href="${href}" target="_blank" rel="noopener">${label}</a>`;
  const srcStage = ext("https://www.service-public.gouv.fr/particuliers/vosdroits/F16734", "Service-Public, stage d'un étudiant en milieu professionnel (fiche vérifiée le 1er janvier 2026)");
  const srcErasmus = ext("https://www.service-public.gouv.fr/particuliers/vosdroits/F382", "Service-Public, faire un stage dans une entreprise en Europe (fiche vérifiée le 30 octobre 2025)");
  const srcUE = ext("https://europa.eu/youreurope/citizens/residence/residence-rights/index_fr.htm", "Your Europe, le portail de l'Union européenne sur les droits de séjour");
  const srcCeam = ext("https://www.ameli.fr/assure/adresses-et-contacts/votre-carte-vitale-appli-carte-vitale-carte-europeenne-d-assurance-maladie-ceam/commander-une-carte-europeenne-d-assurance-maladie-ceam", "Ameli, commander une CEAM");
  const srcCleiss = ext("https://www.cleiss.fr/particuliers/ceam.html", "Cleiss, la carte européenne d'assurance maladie");
  const srcConseils = ext("https://www.diplomatie.gouv.fr/fr/conseils-aux-voyageurs/", "les Conseils aux voyageurs de France Diplomatie");
  const srcAriane = ext("https://fildariane.diplomatie.gouv.fr/", "Fil d'Ariane");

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
    brief: `Pour trouver un stage à l'étranger, vise des entreprises plutôt que des offres, écris court dans la langue du pays, relance, puis lance la convention et le visa dès le premier oui. Sur Stagavis, ${plural(nA, "témoignage vient", "témoignages viennent")} de l'étranger, dans ${plural(abCountries.length, "pays", "pays")} ; ${spA} ${spA > 1 ? "places ont été décrochées" : "place a été décrochée"} en candidature spontanée et ${paidA} ${paidA > 1 ? "étaient payées" : "était payée"}. Le minimum de gratification français ne s'applique pas hors de France : en Europe, la bourse Erasmus+ peut aider à financer un stage de 2 à 12 mois.`,
    sections: [
      ["Où partent les étudiants en stage à l'étranger ?", `<p>Les étudiants de Stagavis sont partis ${abCountries.length ? `dans ${plural(abCountries.length, "pays", "pays")} : ${lst1(destLinks)}` : "dans plusieurs pays"}. Chaque destination a sa page, avec les témoignages, les entreprises et l'essentiel pour partir.</p>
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
${chanA.length ? `<p>Comment ils ont décroché leur place :</p>${bars(chanA, nA)}` : ""}
<ul>
<li><b>Candidature spontanée</b> : une liste de 30 à 50 entreprises dans la ville visée, et un mail à une personne précise. ${spA ? `C'est ainsi que ${spA} des ${nA} étudiants partis à l'étranger ont trouvé.` : ""}</li>
<li><b>Ton école</b> : les offres de stage du service des relations entreprises, les anciens partis dans le pays, les partenaires Erasmus+.</li>
<li><b>Ton réseau</b> : famille, anciens de ton école, contacts LinkedIn sur place.</li>
<li><b>Les entreprises françaises implantées à l'étranger</b>, et les entreprises de l'<a href="/entreprises">annuaire Stagavis</a> où d'autres étudiants sont déjà passés.</li>
<li><b>Les plateformes</b> : LinkedIn, JobTeaser et les sites d'offres du pays.</li>
</ul>`],
      ["Candidater dans la langue du pays, et relancer", `<p>Écris dans la langue de l'entreprise, court et précis : ta formation, tes dates et la durée, ce que tu peux apporter, ton CV en pièce jointe.</p>
<ul>
<li><b>CV</b> : adapte-le aux habitudes du pays (photo ou non, longueur, rubriques). Indique ton niveau de langue précis.</li>
<li><b>Mail</b> : cinq lignes maximum, à une personne précise.</li>
<li><b>Entretien</b> : il peut se faire en visio, dans la langue de l'entreprise. Prépare ta présentation et tes questions à l'avance.</li>
<li><b>Relance</b> : une semaine après, par mail puis par téléphone.</li>
</ul>
${(relance.length ? relance : advA).length ? `<p>Ce qu'en disent les étudiants :</p>${(relance.length ? relance : advA).slice(0, 3).map(quote).join("")}` : ""}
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
      ["Financer ton stage à l'étranger", `<p>Le minimum légal français de gratification (4,50 € de l'heure) ne s'applique pas à un stage fait hors de France : tout dépend du pays et de l'entreprise.</p>
${stA1.length ? `<p>Sur les ${stA1.length} stages à l'étranger racontés ici, ${stA1.filter(isPaid).length} étaient payés :</p>${payBars(stA1)}` : ""}
<ul>
<li><b>Bourse Erasmus+</b> : pour un stage de 2 à 12 mois en Europe (Union européenne, Espace économique européen, Turquie, Macédoine du Nord et Serbie), en lien avec ton diplôme, si ton école a la charte Erasmus. Elle aide à payer le voyage et le séjour, son montant dépend de la durée et du pays, et elle se cumule avec la bourse sur critères sociaux. Un stage Erasmus+ par cycle d'études (${srcErasmus}).</li>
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
${advA.length ? `<p>Les conseils des étudiants partis à l'étranger :</p>${advA.filter((x) => !relance.includes(x)).slice(0, 3).map(quote).join("")}` : ""}
<p>Les pages destination donnent les repères de chaque ville : quartier, transports, logement.</p>`],
      ["Ce qu'en disent ceux qui sont partis", `${tickets(A.slice(0, 6))}<p>Tous les avis sont sur <a href="/experiences">les témoignages de stage</a>. Tu es parti ? <a href="/partager">Raconte ton stage</a> : il aidera le prochain à choisir.</p>`],
    ],
    after: cta,
    faq: [
      ["Comment trouver un stage à l'étranger sans réseau ?", `En écrivant directement aux entreprises : sur Stagavis, ${spA} des ${nA} étudiants partis à l'étranger ont décroché leur place par candidature spontanée. Fais une liste de 30 à 50 entreprises dans la ville visée, écris un mail court dans la langue du pays à une personne précise, puis relance au bout d'une semaine par mail et par téléphone.`],
      ["Faut-il un visa pour un stage à l'étranger ?", "Pas dans l'Union européenne pour un citoyen européen : tu peux y séjourner librement, avec seulement une déclaration possible au-delà de 3 mois selon le pays. Hors Europe, un visa ou un permis est presque toujours nécessaire pour un stage. Vérifie les règles auprès de l'ambassade du pays et sur France Diplomatie avant de signer ta convention."],
      ["Un stage à l'étranger est-il payé ?", `Pas forcément : le minimum légal français de 4,50 € de l'heure ne s'applique pas hors de France, tout dépend du pays et de l'entreprise. Sur ${stA1.length} stages à l'étranger racontés sur Stagavis, ${stA1.filter(isPaid).length} étaient payés. En Europe, la bourse Erasmus+ peut aider à financer le voyage et le séjour.`],
      ["La convention de stage est-elle obligatoire à l'étranger ?", "Oui. Elle est signée par toi, l'entreprise d'accueil et ton école, et fixe les missions, les dates, la gratification et la protection sociale. Pour un stage à l'étranger, une fiche sur les droits et devoirs du stagiaire dans le pays d'accueil doit y être annexée. Lance-la dès l'accord de l'entreprise : sa validation prend du temps."],
      ["Qui peut obtenir une bourse Erasmus+ pour un stage ?", "Un étudiant inscrit dans un établissement qui a la charte Erasmus, de la première année au doctorat, pour un stage de 2 à 12 mois en lien avec son diplôme, en Europe. Elle est possible une fois par cycle d'études et dans l'année qui suit le diplôme si tu candidates encore inscrit. Elle se cumule avec la bourse sur critères sociaux."],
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
  const topCos = [...new Map(topStages.map((x) => [x.cslug, x])).values()];
  const listFr = (arr) => (arr.length <= 1 ? arr.join("") : arr.slice(0, -1).join(", ") + " et " + arr[arr.length - 1]);
  const coLink = (x) => `<a href="/entreprises/${x.cslug}">${esc(x.company)}</a>${x.city ? ` (${esc(x.city)})` : ""}`;
  const moneyAdv = adv.filter((x) => /frais|budget|logement|loyer|argent|grati|salaire|n[ée]goci|€/i.test(x.advice));
  const SP = (href, label) => `<a href="${href}" target="_blank" rel="noopener">${label}</a>`;
  const spGrat = SP("https://entreprendre.service-public.gouv.fr/vosdroits/F32131", "Service-Public, gratification minimale d'un stagiaire (fiche vérifiée le 1er janvier 2026)");
  const spStage = SP("https://www.service-public.gouv.fr/particuliers/vosdroits/F16734", "Service-Public, stage d'un étudiant en milieu professionnel (fiche vérifiée le 1er janvier 2026)");
  const spPlafond = SP("https://www.service-public.gouv.fr/particuliers/actualites/A15386", "Service-Public, plafond de la Sécurité sociale 2027 (mis à jour le 2 décembre 2026)");
  const spSimu = SP("https://entreprendre.service-public.gouv.fr/simulateur/calcul/gratification-stagiaire", "le simulateur officiel de Service-Public");

  const g2 = {
    slug: "gratification-de-stage",
    cat: "gratification-et-budget",
    short: "Gratification de stage",
    photo: "equipe-table",
    author: { name: "Iban Saint Pierre", role: "cofondateur de Stagavis" },
    title: "Gratification de stage 2027 : montant et calcul | Stagavis",
    h1: "Gratification de stage 2027 : le minimum légal et ce que touchent vraiment les étudiants",
    description: `Gratification de stage 2027 : 4,50 € de l'heure, obligatoire après 2 mois. Calcul mois par mois, impôts, étranger, et ce que déclarent ${stats.n} étudiants.`,
    lead: "Le droit fixe un minimum. Les témoignages montrent ce que les étudiants touchent vraiment. Voici les deux, avec les calculs.",
    brief: `En France, la gratification de stage est obligatoire quand le stage dure plus de deux mois (à partir de la 309e heure). En 2027, comme en 2026, elle est d'au moins 4,50 € par heure de présence, soit ${eur(H * 140)} pour un mois de 20 jours à 7 heures et ${eur(H * 154)} pour 22 jours. Elle est versée chaque mois et n'est pas imposable dans la limite du Smic annuel. Sur Stagavis, ${stats.paid} étudiants sur ${stats.n} déclarent avoir été payés, tous types de contrats confondus.`,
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
<p>Sources : ${spPlafond} ; ${spGrat}.</p>`],
      ["Comment calculer ta gratification mois par mois", `<p>La formule est simple : <b>nombre d'heures de présence dans le mois × 4,50 €</b>. Le montant change donc d'un mois à l'autre selon le nombre de jours travaillés.</p>
<p>Pour un stage à temps plein, à 7 heures par jour :</p>
<ul>
<li><b>20 jours</b> de présence, soit 140 heures : ${eur(H * 140)}</li>
<li><b>21 jours</b> de présence, soit 147 heures : ${eur(H * 147)}</li>
<li><b>22 jours</b> de présence, soit 154 heures : ${eur(H * 154)}</li>
<li><b>Stage de 6 mois</b> au maximum de 924 heures : ${eur(H * 924)} au total</li>
</ul>
<p>L'entreprise peut te payer le nombre réel d'heures de chaque mois, ou lisser le total pour te verser la même somme tous les mois. Elle paie à la fin de chaque mois, pas à la fin du stage. Pendant un congé maternité, paternité ou une autre absence autorisée, elle n'est pas obligée de maintenir la gratification. Si le stage s'arrête plus tôt, le montant est recalculé sur les heures réellement faites.</p>
<p>Pour vérifier ton cas, utilise ${spSimu}.</p>`],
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
${topCos.length ? `<p>Les stages déclarés à plus de 1 000 € par mois ont eu lieu chez ${listFr(topCos.map(coLink))}. Leur fiche détaille la note, la gratification et le recrutement.</p>` : ""}
<p>Ces montants sont déclarés par les étudiants, par tranche, et ne remplacent pas ta convention. Tous les avis sont dans <a href="/experiences">les témoignages de stage</a>.</p>`],
      ["Stage à l'étranger : la gratification n'est pas garantie", `<p>Le minimum français de 4,50 € de l'heure ne s'applique pas à un stage fait hors de France : tout dépend de la loi du pays et de l'entreprise. La convention doit alors contenir une fiche sur les droits et devoirs du stagiaire dans le pays d'accueil (${spStage}).</p>
${stAb.length ? `<p>Sur les ${stAb.length} stages à l'étranger racontés ici, ${stAb.filter(isPaid).length} étaient payés :</p>${payBars(stAb)}` : ""}
${moneyAdv.length ? moneyAdv.slice(0, 2).map(quote).join("") : ""}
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
      ["Un stage à l'étranger doit-il être payé ?", "Le minimum français ne s'applique pas hors de France : la rémunération dépend de la loi du pays et de l'entreprise, et certains stages ne sont pas payés. La convention signée avec ton école reste obligatoire, avec une fiche sur les droits du stagiaire dans le pays d'accueil. Vérifie le montant avant de signer et prévois ton budget sur place."],
      ["Peut-on négocier sa gratification de stage ?", "Oui, dans une entreprise privée : le minimum légal est un plancher. Le bon moment est entre la proposition de stage et la signature de la convention. Mets en avant ton niveau d'études, tes expériences et tes missions, et pense aux avantages comme les titres-restaurant ou le transport. Dans le secteur public, la gratification ne peut pas dépasser le minimum."],
    ],
  };

  // Candidature spontanée : chiffres calculés à partir des témoignages publiés.
  const spCos = [...new Map(spont.map((x) => [x.cslug, x])).values()];
  const nSp = spont.length;
  const spFr = spont.filter((x) => !abroad(x));
  const spAb = spont.filter(abroad);
  const spPaid = spont.filter(isPaid).length;
  const topChan = stats.byChannel[0];
  const isTop = topChan && topChan[0] === "Candidature spontanée";
  const second = stats.byChannel.find(([k]) => k !== "Candidature spontanée");
  const persist = adv.filter((x) => /postul|candidat|\bcv\b|mail|relanc|insist|renon|acharn|sur place|appel|r[ée]ponse/i.test(x.advice));
  const spRec = spont.filter((x) => clean(x.recruitment) && x.recruitment.length > 15 && /entretien|visio|appel|rendez|whatsapp|patron|verre|minute|t[ée]l[ée]phone/i.test(x.recruitment));
  const coA = (x) => `<a href="/entreprises/${x.cslug}">${esc(x.company)}</a>`;
  const listFr3 = (arr) => (arr.length <= 1 ? arr.join("") : arr.slice(0, -1).join(", ") + " et " + arr[arr.length - 1]);
  const spStage3 = `<a href="https://www.service-public.gouv.fr/particuliers/vosdroits/F16734" target="_blank" rel="noopener">Service-Public, stage d'un étudiant en milieu professionnel (fiche vérifiée le 1er janvier 2026)</a>`;

  const g3 = {
    slug: "candidature-spontanee",
    cat: "candidater",
    short: "Candidature spontanée",
    photo: "etudiants-discussion",
    author: { name: "Iban Saint Pierre", role: "cofondateur de Stagavis" },
    title: "Candidature spontanée stage : méthode et modèles | Stagavis",
    h1: "Candidature spontanée de stage : la méthode pour décrocher une place sans offre",
    description: `${pct(stats.spontaneous)} % des étudiants de Stagavis ont décroché leur place en candidature spontanée. Cibler, écrire, relancer : la méthode et les modèles de mail.`,
    lead: "Pas besoin d'attendre une offre pour décrocher un stage. Voici comment les étudiants de Stagavis les ont décrochés, étape par étape, avec les modèles à copier.",
    brief: `Une candidature spontanée, c'est proposer ta candidature à une entreprise qui n'a publié aucune offre. Sur Stagavis, ${stats.spontaneous} étudiants sur ${stats.n} (${pct(stats.spontaneous)} %) ont décroché leur stage, leur alternance ou leur job ainsi${isTop ? ", ce qui en fait le premier moyen cité" : ""}. La méthode tient en trois étapes : cibler 30 à 50 entreprises, envoyer un mail court à une personne précise, puis relancer au bout d'une semaine.`,
    sections: [
      ["Pourquoi la candidature spontanée marche pour un stage", `<p>Elle marche parce que tu arrives avant l'offre, souvent sans concurrence. Sur Stagavis, c'est ${isTop ? "le premier" : "l'un des"} moyen${isTop ? "" : "s"} de trouver sa place :</p>${bars(stats.byChannel, stats.n)}
<p>${nSp ? `${plural(nSp, "étudiant a", "étudiants ont")} décroché sa place en candidature spontanée${second ? `, contre ${second[1]} par ${esc(second[0].toLowerCase())}` : ""}. ${spFr.length ? `${spFr.length} en France` : ""}${spFr.length && spAb.length ? " et " : ""}${spAb.length ? `${spAb.length} à l'étranger` : ""}, et ${spPaid} ${spPaid > 1 ? "étaient payés" : "était payé"}.` : ""}</p>
${spCos.length ? `<p>Ils sont entrés ainsi chez ${listFr3(spCos.map(coA))}.</p>` : ""}`],
      ["Quand envoyer ta candidature spontanée", `<p>Le plus tôt possible : une entreprise qui n'a pas prévu de stagiaire a besoin de temps pour trouver une mission, un tuteur et signer la convention.</p>
<ul>
<li><b>Commence plusieurs mois avant</b> la date de début demandée par ton école.</li>
<li><b>Envoie par vagues</b> : 10 à 15 candidatures par semaine, plutôt que 50 le même jour. Tu peux ainsi relancer chaque vague à temps.</li>
<li><b>Évite d'attendre une seule réponse</b> : continue à envoyer tant que tu n'as pas signé.</li>
</ul>`],
      ["Cibler les entreprises avant d'écrire", `<p>Une bonne candidature spontanée commence par une liste de 30 à 50 entreprises dans ton secteur et ta ville cible.</p>
<ol>
<li><b>Pars de ce que tu veux faire</b> : un domaine (marketing, achats, finance…), une ville, une durée.</li>
<li><b>Liste les entreprises</b> : celles que tu connais, leurs concurrents, les PME de ta ville. Les <a href="/entreprises">fiches entreprises de Stagavis</a> montrent où d'autres étudiants ont été pris, et les <a href="/france">pages par région et par ville</a> les regroupent près de chez toi.</li>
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
<p>Le modèle est au vouvoiement parce qu'il s'adresse à l'entreprise. Adapte la troisième ligne à chaque entreprise : c'est elle qui fait la différence.</p>`],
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
</ul>
${spRec.length ? `<p>Comment ça s'est passé pour les étudiants pris en candidature spontanée :</p><ul>${spRec.slice(0, 5).map((x) => `<li><b>${coA(x)}</b> : ${esc(x.recruitment)}</li>`).join("")}</ul>` : ""}`],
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
<p>[Prénom Nom] · [téléphone]</p></div>
${(persist.length ? persist : adv).length ? `<p>Les étudiants de Stagavis le répètent :</p>${(persist.length ? persist : adv).slice(0, 4).map(quote).join("")}` : ""}`],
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
${spAb.length ? `<p>Sur Stagavis, ${plural(spAb.length, "stage à l'étranger a été décroché", "stages à l'étranger ont été décrochés")} en candidature spontanée, chez ${listFr3([...new Map(spAb.map((x) => [x.cslug, x])).values()].map((x) => `${coA(x)} (${esc(x.city || x.meta.name)})`))}.</p>` : ""}
<p>Pour un stage hors de France, la convention doit contenir une fiche sur les droits et devoirs du stagiaire dans le pays d'accueil (${spStage3}). Visa, budget et logement : tout est dans le guide <a href="/guides/stage-a-l-etranger">stage à l'étranger</a>, et pays par pays dans <a href="/destinations">les destinations</a>.</p>`],
      ["Après le « oui » : entretien et convention", `<p>Un « oui » passe en général par un entretien, parfois très informel. Prépare-le sérieusement.</p>
<ol>
<li><b>Prépare deux ou trois idées de missions</b> : l'entreprise n'a pas de fiche de poste, aide-la à imaginer ton stage.</li>
<li><b>Confirme les dates et la durée</b>, puis demande le nom du tuteur.</li>
<li><b>Lance la convention</b> avec ton école dès l'accord : c'est elle qui officialise le stage.</li>
<li><b>Vérifie la gratification</b> si le stage dépasse deux mois.</li>
</ol>
<p>Une fois le stage terminé, <a href="/partager">raconte-le sur Stagavis</a> : ton témoignage aidera ceux qui écriront à la même entreprise.</p>`],
    ],
    after: cta,
    faq: [
      ["La candidature spontanée marche-t-elle pour un stage ?", `Oui. Sur Stagavis, ${stats.spontaneous} étudiants sur ${stats.n}, soit ${pct(stats.spontaneous)} %, ont décroché leur place en candidature spontanée, sans offre publiée. Elle marche d'autant mieux que la liste d'entreprises est large, le mail court et adressé à une personne précise, et que tu relances au bout d'une semaine.`],
      ["Que mettre dans un mail de candidature spontanée pour un stage ?", "Cinq lignes suffisent : ta formation, le stage recherché avec sa durée et sa date de début, ce qui t'attire dans l'entreprise, une réalisation concrète, puis une demande d'échange. L'objet reprend le domaine, la durée et le mois de début. Joins ton CV en PDF et signe avec ton téléphone et ton profil LinkedIn."],
      ["Faut-il une lettre de motivation pour une candidature spontanée ?", "Pas forcément. Pour la plupart des PME, un mail court et personnalisé est plus efficace qu'une lettre d'une page. Garde la lettre de motivation pour les grands groupes ou les entreprises qui la demandent, et dans ce cas évite de répéter ton CV : explique plutôt pourquoi cette entreprise et ce que tu peux y apporter."],
      ["Quand relancer une candidature spontanée ?", "Au bout d'une semaine sans réponse, par un mail court envoyé en réponse au premier. Quelques jours plus tard, un appel à la personne contactée permet souvent d'obtenir une réponse. Sans nouvelles après deux relances, passe à la suite : tu pourras réécrire plus tard avec de nouvelles dates."],
      ["À combien d'entreprises envoyer une candidature spontanée ?", "Prévois une liste de 30 à 50 entreprises, envoyée par vagues de 10 à 15 par semaine pour pouvoir relancer chacune à temps. Les étudiants de Stagavis insistent sur le volume : envoyer beaucoup de candidatures, sans attendre la réponse d'une seule entreprise, est ce qui leur a permis de décrocher leur place."],
      ["Une entreprise peut-elle refuser parce qu'elle a déjà des stagiaires ?", "Oui. Une entreprise de moins de 20 salariés peut accueillir au maximum 3 stagiaires en même temps, et une entreprise plus grande au maximum 15 % de son effectif. Un stage ne peut pas non plus remplacer un salarié ni pourvoir un emploi saisonnier. Si on te répond que c'est complet, propose d'autres dates."],
      ["Peut-on faire une candidature spontanée pour un stage à l'étranger ?", "Oui, avec la même méthode : liste d'entreprises, mail court, relance. Écris dans la langue de l'entreprise et vérifie tôt avec ton école que la convention est possible pour ce pays. La convention doit alors comporter une fiche sur les droits du stagiaire dans le pays d'accueil."],
    ],
  };

  return [g1, g2, g3];
}
