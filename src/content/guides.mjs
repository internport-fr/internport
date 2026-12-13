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

  const spCos = [...new Map(spont.map((x) => [x.cslug, x])).values()];
  const g3 = {
    slug: "candidature-spontanee",
    cat: "candidater",
    short: "Candidature spontanée",
    photo: "etudiants-discussion",
    title: "Candidature spontanée de stage : la méthode | Stagavis",
    h1: "Candidature spontanée : comment décrocher un stage sans offre",
    description: `${pct(stats.spontaneous)} % des stages racontés sur Stagavis ont été obtenus en candidature spontanée. La méthode : cibler, écrire cinq lignes, relancer.`,
    lead: "La moitié des places ne passent par aucune annonce. Voici comment les étudiants de Stagavis les ont décrochées.",
    brief: `${pct(stats.spontaneous)} % des stages, alternances et jobs racontés sur Stagavis (${stats.spontaneous} sur ${stats.n}) ont été obtenus en candidature spontanée. Les étudiants insistent sur trois choses : écrire à beaucoup d'entreprises, aller droit au but, et relancer par téléphone.`,
    sections: [
      ["Les chiffres", `<p>Comment les étudiants de Stagavis ont trouvé leur place :</p>${bars(stats.byChannel, stats.n)}<p>Ils sont entrés ainsi chez ${spCos.map((x) => `<a href="/entreprises/${x.cslug}">${esc(x.company)}</a>`).join(", ")}.</p>`],
      ["Cible avant d'écrire", `<p>Une bonne candidature spontanée commence par une liste : 30 à 50 entreprises dans ton secteur et ta ville cible. Pour chacune, trouve le nom d'une personne (responsable du service qui t'intéresse, fondateur dans une PME) et une raison précise de leur écrire : un projet, un produit, une actualité.</p>`],
      ["Le mail en cinq lignes", `<p>Pas de lettre de motivation d'une page. Un mail court, que l'on lit en trente secondes :</p>
<div class="template"><p><b>Objet :</b> Stage [domaine], [durée] à partir de [mois]</p>
<p>Bonjour [Prénom],</p>
<p>Je suis en [année] à [école] et je cherche un stage de [durée] en [domaine] à partir de [mois].</p>
<p>J'ai vu [projet, produit ou actualité de l'entreprise] et j'aimerais y contribuer, notamment sur [mission précise].</p>
<p>J'ai déjà [une réalisation concrète, avec un chiffre].</p>
<p>Mon CV est en pièce jointe. Seriez-vous disponible pour un court échange cette semaine ?</p>
<p>[Prénom Nom] · [téléphone] · [lien LinkedIn]</p></div>`],
      ["Relance, encore", `<p>Sans réponse, la relance fait souvent la différence. Les étudiants le répètent :</p>${(relance.length ? relance : adv).slice(0, 5).map(quote).join("")}`],
    ],
    after: cta,
    faq: [
      ["La candidature spontanée marche-t-elle pour un stage ?", `Oui : sur Stagavis, ${stats.spontaneous} des ${stats.n} places racontées (${pct(stats.spontaneous)} %) ont été obtenues ainsi, sans offre publiée.`],
      ["Quand relancer après une candidature spontanée ?", "Les étudiants conseillent d'appeler deux ou trois jours après le premier mail, ou de relancer poliment au bout d'une semaine sans réponse."],
      ["À combien d'entreprises écrire ?", "Les étudiants conseillent d'envoyer beaucoup de candidatures ; une étudiante parle d'une trentaine de mails par jour. Mieux vaut une liste large et des messages courts et personnalisés."],
    ],
  };

  return [g1, g2, g3];
}
