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
    title: "Stage à l'étranger : la méthode de ceux qui l'ont fait | Internport",
    h1: "Trouver un stage à l'étranger : la méthode de ceux qui l'ont fait",
    description: `Comment décrocher un stage à l'étranger : cibler, candidater, relancer, gérer visa et convention. Avec ${nA} témoignages d'étudiants partis ${destList.length > 1 ? "dans " + destList.length + " pays" : "à l'étranger"}.`,
    lead: `On a cherché nos six mois de stage à l'étranger, et c'était dur. Voici ce qui a marché pour nous et pour les ${nA} étudiants qui racontent leur stage hors de France sur Internport.`,
    brief: `Sur ${plural(nA, "témoignage", "témoignages")} de stage à l'étranger publiés sur Internport, ${spA} ${spA > 1 ? "ont été décrochés" : "a été décroché"} par candidature spontanée et ${paidA} ${paidA > 1 ? "étaient payés" : "était payé"}. La méthode qui revient : viser des entreprises plutôt que des offres, écrire court dans la langue du pays, relancer par téléphone, et lancer tôt la convention et le visa.`,
    sections: [
      ["Choisis une destination réaliste", `<p>La première question n'est pas « où rêves-tu d'aller ? », c'est « qu'est-ce qui est faisable dans ton calendrier ? ». Dans l'Union européenne, un citoyen européen n'a besoin ni de visa ni de permis de travail : c'est le chemin le plus court. Hors Union européenne, le visa ajoute des semaines de démarches et parfois des frais (visa J-1 aux États-Unis, programme Expérience internationale Canada…).</p>
<p>Les étudiants d'Internport sont partis ${destList.map((d) => esc(inCountry(d))).join(", ")}. Chaque destination a sa page avec les témoignages et l'essentiel pour partir : <a href="/destinations">voir les destinations</a>.</p>`],
      ["Vise des entreprises, pas seulement des offres", `<p>Les offres publiées ne sont qu'une partie du marché. Sur Internport, ${pct(stats.spontaneous)} % de toutes les places, et ${spA} des ${nA} stages à l'étranger, ont été obtenues en écrivant directement à l'entreprise.</p>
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
      ["Comment trouver un stage à l'étranger sans réseau ?", `En écrivant directement aux entreprises : sur Internport, ${spA} des ${nA} stages à l'étranger ont été obtenus par candidature spontanée. Les étudiants conseillent de relancer par téléphone deux ou trois jours après un premier mail.`],
      ["Faut-il un visa pour un stage à l'étranger ?", "Pas dans l'Union européenne pour un citoyen européen. Hors Union européenne, presque toujours : visa J-1 aux États-Unis, programme Expérience internationale Canada au Canada, visa non-immigrant en Thaïlande… Vérifie auprès de l'ambassade du pays avant de signer ta convention."],
      ["Un stage à l'étranger est-il payé ?", `Pas forcément : le minimum légal français ne s'applique pas hors de France. Sur ${nA} stages à l'étranger racontés sur Internport, ${paidA} étaient payés.`],
      ["La convention de stage est-elle obligatoire à l'étranger ?", "Oui. Elle est signée par ton école, l'entreprise d'accueil et toi, et fixe les missions, les dates, la gratification et les assurances."],
    ],
  };

  const g2 = {
    slug: "gratification-de-stage",
    cat: "gratification-et-budget",
    short: "Gratification de stage",
    photo: "equipe-table",
    title: "Gratification de stage 2026 : minimum légal et réalité | Internport",
    h1: "Gratification de stage : combien touchent vraiment les étudiants ?",
    description: `Minimum légal 2026 (4,50 € de l'heure), seuil des deux mois, cas de l'alternance et de l'étranger, et ce que déclarent ${stats.n} étudiants sur Internport.`,
    lead: "Le droit fixe un minimum, les témoignages montrent la réalité. Voici les deux.",
    brief: `En France, la gratification est obligatoire au-delà de deux mois de stage (plus de 308 heures). En 2026, le minimum légal est de 4,50 € par heure, soit environ 680 € pour un mois complet à 35 heures par semaine. Sur Internport, ${stats.paid} étudiants sur ${stats.n} déclarent avoir été payés.`,
    sections: [
      ["Ce que dit la loi en France", `<ul>
<li><b>À partir de quand ?</b> Dès que le stage dure plus de deux mois, consécutifs ou non, sur la même année d'enseignement (soit plus de 44 jours à 7 heures, 308 heures).</li>
<li><b>Combien ?</b> Au minimum 15 % du plafond horaire de la Sécurité sociale : 4,50 € par heure de stage en 2026. Une convention de branche ou un accord peut prévoir plus.</li>
<li><b>Où c'est écrit ?</b> Dans ta convention de stage. Le montant est versé chaque mois.</li>
</ul>
<p>Source et simulateur officiels : <a href="https://entreprendre.service-public.gouv.fr/vosdroits/F32131" target="_blank" rel="noopener">Service-Public, gratification minimale d'un stagiaire</a>.</p>`],
      ["Ce que déclarent les étudiants", `<p>Tous types confondus (stages, alternances, jobs), voici la gratification ou le salaire mensuel déclaré :</p>${payBars(X)}`],
      ["Stage, alternance, job : trois logiques différentes", `<p><b>Stage.</b> Gratification, obligatoire au-delà de deux mois. ${byType("Stage").length ? `Sur ${byType("Stage").length} stages racontés, ${byType("Stage").filter(isPaid).length} étaient payés.` : ""}</p>
<p><b>Alternance.</b> Ce n'est pas un stage : c'est un contrat de travail, avec un salaire qui dépend de ton âge et de l'année du contrat. ${byType("Alternance").length ? `Les ${byType("Alternance").length} alternants d'Internport déclarent : ${[...new Set(byType("Alternance").map((x) => x.pay).filter(Boolean))].map(esc).join(", ").toLowerCase()}.` : ""}</p>
<p><b>Job étudiant.</b> Un contrat de travail classique, payé au moins au SMIC horaire.</p>`],
      ["Et à l'étranger ?", `<p>Le minimum français ne s'applique pas : la rémunération dépend du pays et de l'entreprise, et certains stages ne sont pas payés du tout. Sur les ${nA} stages à l'étranger racontés ici :</p>${payBars(A)}<p>Plus de détails dans le guide <a href="/guides/stage-a-l-etranger">stage à l'étranger</a>.</p>`],
    ],
    after: cta,
    faq: [
      ["Quel est le montant minimum de la gratification de stage en 2026 ?", "4,50 € par heure de stage, soit 15 % du plafond horaire de la Sécurité sociale, ce qui représente environ 680 € pour un mois complet à 35 heures par semaine."],
      ["La gratification est-elle obligatoire pour un stage de deux mois ?", "Elle devient obligatoire quand le stage dure plus de deux mois, consécutifs ou non, sur la même année d'enseignement, soit plus de 308 heures. En dessous, l'entreprise peut en verser une mais n'y est pas obligée."],
      ["Un stage à l'étranger doit-il être payé ?", "Le minimum légal français ne s'applique pas hors de France : tout dépend de la loi du pays et de l'entreprise."],
    ],
  };

  const spCos = [...new Map(spont.map((x) => [x.cslug, x])).values()];
  const g3 = {
    slug: "candidature-spontanee",
    cat: "candidater",
    short: "Candidature spontanée",
    photo: "etudiants-discussion",
    title: "Candidature spontanée de stage : la méthode | Internport",
    h1: "Candidature spontanée : comment décrocher un stage sans offre",
    description: `${pct(stats.spontaneous)} % des stages racontés sur Internport ont été obtenus en candidature spontanée. La méthode : cibler, écrire cinq lignes, relancer.`,
    lead: "La moitié des places ne passent par aucune annonce. Voici comment les étudiants d'Internport les ont décrochées.",
    brief: `${pct(stats.spontaneous)} % des stages, alternances et jobs racontés sur Internport (${stats.spontaneous} sur ${stats.n}) ont été obtenus en candidature spontanée. Les étudiants insistent sur trois choses : écrire à beaucoup d'entreprises, aller droit au but, et relancer par téléphone.`,
    sections: [
      ["Les chiffres", `<p>Comment les étudiants d'Internport ont trouvé leur place :</p>${bars(stats.byChannel, stats.n)}<p>Ils sont entrés ainsi chez ${spCos.map((x) => `<a href="/entreprises/${x.cslug}">${esc(x.company)}</a>`).join(", ")}.</p>`],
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
      ["La candidature spontanée marche-t-elle pour un stage ?", `Oui : sur Internport, ${stats.spontaneous} des ${stats.n} places racontées (${pct(stats.spontaneous)} %) ont été obtenues ainsi, sans offre publiée.`],
      ["Quand relancer après une candidature spontanée ?", "Les étudiants conseillent d'appeler deux ou trois jours après le premier mail, ou de relancer poliment au bout d'une semaine sans réponse."],
      ["À combien d'entreprises écrire ?", "Les étudiants conseillent d'envoyer beaucoup de candidatures ; une étudiante parle d'une trentaine de mails par jour. Mieux vaut une liste large et des messages courts et personnalisés."],
    ],
  };

  return [g1, g2, g3];
}
