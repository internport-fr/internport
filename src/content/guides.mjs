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

  const g1 = {
    slug: "stage-a-l-etranger",
    cat: "partir-a-l-etranger",
    short: "Stage à l'étranger",
    photo: "sac-a-dos",
    title: "Stage à l'étranger : la méthode de ceux qui l'ont fait | Stagavis",
    h1: "Trouver un stage à l'étranger : la méthode de ceux qui l'ont fait",
    description: `Comment décrocher un stage à l'étranger : cibler, candidater, relancer, gérer visa et convention. Avec ${nA} témoignages d'étudiants partis ${destList.length > 1 ? "dans " + destList.length + " pays" : "à l'étranger"}.`,
    lead: `On a cherché nos six mois de stage à l'étranger, et c'était dur. Voici ce qui a marché pour nous et pour les ${nA} étudiants qui racontent leur stage hors de France sur Stagavis.`,
    brief: `Sur ${plural(nA, "témoignage", "témoignages")} de stage à l'étranger publiés sur Stagavis, ${spA} ${spA > 1 ? "ont été décrochés" : "a été décroché"} par candidature spontanée et ${paidA} ${paidA > 1 ? "étaient payés" : "était payé"}. La méthode qui revient : viser des entreprises plutôt que des offres, écrire court dans la langue du pays, relancer par téléphone, et lancer tôt la convention et le visa.`,
    sections: [
      ["Choisis une destination réaliste", `<p>La première question n'est pas « où rêves-tu d'aller ? », c'est « qu'est-ce qui est faisable dans ton calendrier ? ». Dans l'Union européenne, un citoyen européen n'a besoin ni de visa ni de permis de travail : c'est le chemin le plus court. Hors Union européenne, le visa ajoute des semaines de démarches et parfois des frais (visa J-1 aux États-Unis, programme Expérience internationale Canada…).</p>
<p>Les étudiants de Stagavis sont partis ${destList.map((d) => esc(inCountry(d))).join(", ")}. Chaque destination a sa page avec les témoignages et l'essentiel pour partir : <a href="/destinations">voir les destinations</a>.</p>`],
      ["Vise des entreprises, pas seulement des offres", `<p>Les offres publiées ne sont qu'une partie du marché. Sur Stagavis, ${pct(stats.spontaneous)} % de toutes les places, et ${spA} des ${nA} stages à l'étranger, ont été obtenues en écrivant directement à l'entreprise.</p>
<p>Fais une liste de 30 à 50 entreprises dans la ville et le secteur qui t'intéressent : celles de l'<a href="/entreprises">annuaire</a>, les entreprises françaises implantées sur place, les PME locales. Trouve un contact nominatif (responsable du service, fondateur) plutôt qu'une adresse générique.</p>`],
      ["Écris court, dans la langue du pays, et relance", `<p>Un mail de cinq lignes, dans la langue de l'entreprise : qui tu es, pourquoi eux, ce que tu peux leur apporter, tes dates et la durée, ton CV en pièce jointe. Puis relance. C'est le conseil qui revient le plus souvent :</p>
${(relance.length ? relance : advA).slice(0, 4).map(quote).join("")}
<p>Le modèle de mail et le rythme de relance sont détaillés dans le guide <a href="/guides/candidature-spontanee">candidature spontanée</a>.</p>`],
      ["Lance la paperasse dès que tu as un oui", `<ul>
<li><b>Convention de stage.</b> Obligatoire même à l'étranger, signée par ton école, l'entreprise et toi. Certaines écoles demandent plusieurs semaines pour la valider : envoie les informations dès l'accord oral.</li>
<li><b>Visa.</b> Aucun dans l'Union européenne pour un citoyen européen. Ailleurs, renseigne-toi auprès de l'ambassade du pays avant de signer : un visa touriste ne permet généralement pas de travailler.</li>
<li><b>Santé et assurance.</b> En Europe, demande ta carte européenne d'assurance maladie (CEAM). Ailleurs, vérifie ta couverture santé et la responsabilité civile prévue par ta convention.</li>
<li><b>Sécurité.</b> Inscris-toi sur Ariane, le service du ministère des Affaires étrangères, et lis la fiche pays de France Diplomatie.</li>
</ul>`],
      ["Prévois ton budget : la gratification n'est pas garantie", `<p>Le minimum légal français (4,50 € de l'heure en 2026) ne s'applique pas à un stage à l'étranger : tout dépend du pays et de l'entreprise. Sur les stages à l'étranger racontés ici, voici ce qu'ont déclaré les étudiants :</p>
${payBars(A)}
<p>Avant de dire oui, calcule loyer, transport et vie courante. Les étudiants qui remplissent la partie « Vivre sur place » du questionnaire donnent leur loyer et leur budget mensuel : ces informations apparaissent sur les pages destination.</p>`],
      ["Ce qu'en disent ceux qui sont partis", tickets(A.slice(0, 6))],
    ],
    after: cta,
    faq: [
      ["Comment trouver un stage à l'étranger sans réseau ?", `En écrivant directement aux entreprises : sur Stagavis, ${spA} des ${nA} stages à l'étranger ont été obtenus par candidature spontanée. Les étudiants conseillent de relancer par téléphone deux ou trois jours après un premier mail.`],
      ["Faut-il un visa pour un stage à l'étranger ?", "Pas dans l'Union européenne pour un citoyen européen. Hors Union européenne, presque toujours : visa J-1 aux États-Unis, programme Expérience internationale Canada au Canada, visa non-immigrant en Thaïlande… Vérifie auprès de l'ambassade du pays avant de signer ta convention."],
      ["Un stage à l'étranger est-il payé ?", `Pas forcément : le minimum légal français ne s'applique pas hors de France. Sur ${nA} stages à l'étranger racontés sur Stagavis, ${paidA} étaient payés.`],
      ["La convention de stage est-elle obligatoire à l'étranger ?", "Oui. Elle est signée par ton école, l'entreprise d'accueil et toi, et fixe les missions, les dates, la gratification et les assurances."],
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
