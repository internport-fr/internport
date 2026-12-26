// Guides de la rubrique « 3e et 2de ». Même format que src/content/guides.mjs, qui les ajoute à sa liste.
// Règles : sources officielles datées (SRC dans src/data/pupils.mjs), aucun chiffre sans source,
// aucune anecdote prêtée aux fondateurs.
import { SRC, SECONDE } from "../data/pupils.mjs";

const cta = `<div class="wrap"><div class="card card--pupil invite"><div><h2 class="h3">Tu as déjà fait ton stage de 3e ou de 2de ?</h2><p>Raconte ta semaine, même si c’était il y a dix ans. C’est anonyme, et ça aide les élèves qui cherchent.</p></div><a class="btn btn--ink" href="/stage-3e-seconde/raconter">Raconter mon stage</a></div></div>`;
const YOHANIN = { name: "Yohanin Thirion", role: "cofondateur de Stagavis" };
const IBAN = { name: "Iban Saint Pierre", role: "cofondateur de Stagavis" };
const DAY = "2026-12-26";
const CAT = "3e-et-2de";

export function pupilGuides({ photo = () => "" } = {}) {
  const fig = (key, caption) => `<figure class="gfig">${photo(key, { sizes: "(min-width: 1000px) 720px, 100vw" })}<figcaption>${caption}</figcaption></figure>`;
  const table = (cap, head, rows) => `<div class="gtable"><table><caption>${cap}</caption><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;

  const srcAst = `<a href="https://www.service-public.gouv.fr/particuliers/vosdroits/F1359" target="_blank" rel="noopener">Service-Public, autorisation de sortie du territoire</a>`;

  const troisieme = {
    slug: "stage-de-3e", cat: CAT, short: "Stage de 3e", photo: "guide-stage-3e", author: YOHANIN, published: DAY, modified: DAY,
    title: "Stage de 3e : comment trouver, dates, convention | Stagavis",
    h1: "Stage de 3e : comment trouver une place, même sans connaître personne",
    description: "Stage de 3e : combien de jours, quand, où demander, quoi dire au téléphone, la convention et que faire si tu ne trouves pas. Règles officielles à jour.",
    lead: "Cinq jours pour voir un métier de près. Le plus dur, c’est souvent de trouver où aller. Voici comment t’y prendre, étape par étape, même si personne dans ta famille n’a de contact.",
    brief: `Le stage de 3e est obligatoire et dure cinq jours, d’affilée ou non, pendant les cours. C’est ton collège qui fixe les dates. Tu peux aller dans une entreprise, une association, une mairie, un service public. Il faut une convention signée avant de commencer. Pour trouver : fais une liste de dix lieux près de chez toi, demande en direct, relance au bout d’une semaine, et préviens ton professeur principal si rien ne vient.`,
    sections: [
      ["Le stage de 3e en bref : durée, dates, horaires", `${table("Les règles du stage de 3e", ["", "Ce qui est prévu"], [
        ["Obligatoire ?", "Oui, pour tous les élèves de 3e"],
        ["Durée", "5 jours, d’affilée ou en deux fois"],
        ["Quand ?", "Aux dates choisies par ton collège, jamais pendant les vacances"],
        ["Horaires", "7 heures par jour et 35 heures par semaine au maximum"],
        ["Pause", "30 minutes dès 4 h 30 de présence"],
        ["Payé ?", "Non"],
        ["Papier à signer", "Une convention, avant le premier jour"],
      ])}
<p>Son vrai nom est « séquence d’observation en milieu professionnel ». Tu restes un élève : tu regardes, tu poses des questions, tu peux aider un peu, mais tu ne remplaces pas un salarié. Les machines et les produits dangereux te sont interdits.</p>
<p>Sources : ${SRC.edu3} ; ${SRC.scol3} ; ${SRC.sp} ; ${SRC.bo}.</p>`],
      ["Quand commencer à chercher ton stage de 3e", `<p>Dès que ton collège donne les dates, et si possible deux mois avant. Toute la classe cherche en même temps, au même endroit : les premiers à demander ont le plus de choix.</p>
<ol>
<li><b>Deux mois avant</b> : choisis trois métiers qui t’intriguent et fais ta liste de lieux.</li>
<li><b>Six semaines avant</b> : premières demandes, sur place ou par téléphone.</li>
<li><b>Un mois avant</b> : relances, et nouvelles demandes si besoin.</li>
<li><b>Trois semaines avant</b> : la convention circule pour les signatures.</li>
</ol>
<p>Tu lis ça à deux semaines de la date ? Passe directement à la partie <a href="#s7">« Si tu ne trouves pas »</a>.</p>`],
      ["Trouver une idée quand tu ne sais pas quoi faire", `<p>Tu n’as pas besoin de connaître ton futur métier. Pars de ce que tu aimes déjà, puis demande-toi qui en vit près de chez toi.</p>
<ul>
<li><b>Tu aimes les animaux</b> : clinique vétérinaire, refuge, centre équestre, ferme.</li>
<li><b>Tu aimes bricoler</b> : garage, atelier de vélos, menuiserie, électricien.</li>
<li><b>Tu aimes dessiner</b> : imprimerie, graphiste, architecte, fleuriste.</li>
<li><b>Tu aimes t’occuper des autres</b> : pharmacie, maison de retraite, école maternelle.</li>
</ul>
<p>Il y a douze thèmes, avec des lieux où demander, sur <a href="/stage-3e-seconde#idees">la page des idées de stage</a>. Certains lieux demandent un âge minimum, surtout dans la santé et la sécurité : pose la question dès le premier appel.</p>
${fig("guide-stage-3e", "Un artisan montre souvent plus de son métier en une matinée qu’un bureau en une semaine. Photo : Yasin Onus, Unsplash.")}`],
      ["Où demander : fais une liste de dix lieux", `<p>Dix, pas deux. Une bonne partie des lieux dira non, ou ne répondra pas : ce n’est pas contre toi, ils n’ont pas toujours quelqu’un pour t’accompagner.</p>
<ul>
<li><b>À pied ou en bus</b> : les commerces, artisans, cabinets et associations de ton quartier.</li>
<li><b>Ta mairie</b> : elle regroupe beaucoup de métiers (espaces verts, bibliothèque, sport, informatique).</li>
<li><b>Ton entourage</b> : demande aux parents de tes amis, à ton entraîneur, à tes voisins ce qu’ils font.</li>
<li><b>Le site officiel</b> : ${SRC.un}, du ministère, affiche des offres de 3e et de 2de. Tu y postules avec ton compte ÉduConnect (${SRC.spUn}).</li>
<li><b>Les associations</b> : « Viens voir mon taf » et « Un stage et après » aident les élèves qui n’ont pas de contact (${SRC.cidj}).</li>
</ul>
<p>Note tout dans un tableau : le lieu, la date de ta demande, la réponse, la date de relance.</p>`],
      ["Que dire sur place ou au téléphone", `<p>Va dans les petits commerces en personne, à une heure calme. Pour les cabinets et les bureaux, appelle. Écris ta phrase avant, ça enlève la moitié du stress.</p>
<div class="template"><p>Bonjour, je m’appelle [prénom], je suis en 3e au collège [nom]. Je cherche un stage d’observation de cinq jours, du [date] au [date]. Votre métier m’intéresse parce que [une vraie raison]. Est-ce que vous accueillez des élèves ?</p></div>
<p><b>Si c’est oui</b> : demande le nom de la personne à recontacter et dis que tu reviens avec la convention. <b>Si c’est non</b> : demande « Est-ce que vous connaissez quelqu’un qui pourrait m’accueillir ? ». C’est la question la plus utile de toute ta recherche.</p>
<p>On te demande un mail ou une lettre ? Des modèles tout prêts sont dans <a href="/guides/lettre-motivation-stage-3e-seconde">le guide de la lettre de motivation de 3e et de 2de</a>.</p>`],
      ["La convention de stage de 3e : qui signe quoi", `<p>Sans convention signée, tu ne peux pas commencer. Le modèle vient de ton collège, pas de l’entreprise.</p>
<ol>
<li>Tu demandes le document au collège (vie scolaire ou professeur principal).</li>
<li>L’entreprise remplit sa partie : adresse, horaires, nom de la personne qui t’accompagne.</li>
<li>Tes parents ou ton responsable légal signent.</li>
<li>Le collège signe et te rend un exemplaire.</li>
</ol>
<p>Vérifie aussi l’assurance : tes parents doivent avoir une responsabilité civile qui te couvre pendant le stage. La convention peut préciser qui paie les repas et le transport (${SRC.sp}).</p>
<p><b>Tu as moins de 14 ans ?</b> Tu peux quand même faire ton stage en entreprise : la loi le permet depuis 2018 pour les élèves de 4e et de 3e (${SRC.bo}).</p>`],
      ["Si tu ne trouves pas de stage de 3e", `<p>Ça arrive, et ce n’est pas une faute. Mais parles-en tôt : plus il reste de temps, plus on peut t’aider.</p>
<ol>
<li><b>Préviens ton professeur principal ou le CPE.</b> Ils peuvent contacter le pôle de stages près de chez toi, dont c’est le rôle.</li>
<li><b>Élargis</b> : un autre métier, une autre ville, une association, une administration.</li>
<li><b>Relance</b> les lieux qui n’ont pas répondu. Un silence n’est pas un non.</li>
<li><b>Accepte un lieu qui ne te fait pas rêver.</b> Tu y verras quand même comment fonctionne une équipe, et ça suffit pour un bon rapport.</li>
</ol>
<p>En dernier recours, ton collège doit pouvoir t’accueillir pendant la semaine (${SRC.scol3}). Le ministère liste aussi les aides sur ${SRC.edu3}.</p>`],
      ["Pendant la semaine : regarde, demande, note", `<ul>
<li><b>Le premier jour</b> : arrive dix minutes en avance, téléphone rangé, avec un carnet.</li>
<li><b>Prépare trois questions</b> : comment avez-vous appris ce métier ? Qu’est-ce que vous aimez le moins ? Qu’est-ce qui a changé depuis vos débuts ?</li>
<li><b>Tu t’ennuies ?</b> Propose : « Je peux vous aider à quelque chose ? » ou demande à suivre une autre personne.</li>
<li><b>Chaque soir, cinq lignes</b> : ce que tu as vu, qui tu as rencontré, un mot nouveau. Ton rapport est à moitié écrit.</li>
</ul>
<p>Si quelque chose te met mal à l’aise, parles-en le jour même à tes parents et à ton collège. Ils sont là pour réagir, et tu n’as pas à régler ça seul.</p>`],
      ["Après : le rapport, l’oral et la suite", `<p>La plupart des collèges demandent un rapport ou une présentation. Le plan et des exemples sont dans <a href="/guides/rapport-de-stage-3e">le guide du rapport de stage de 3e</a>. Tu peux aussi parler de ton stage à l’oral du brevet.</p>
<p>Envoie un petit mot de remerciement dans la semaine. Garde le contact : l’année prochaine, tu auras un <a href="/guides/stage-de-seconde">stage de seconde</a> à trouver.</p>`],
    ],
    after: cta,
    faq: [
      ["Combien de temps dure le stage de 3e ?", "Cinq jours, qui peuvent se suivre ou être répartis en deux fois, par exemple trois jours puis deux jours. Il a lieu pendant les cours, jamais pendant les vacances. C’est le collège qui choisit les dates : demande-les à ton professeur principal."],
      ["Le stage de 3e est-il payé ?", "Non. Tu es là pour observer, pas pour travailler. Le modèle de convention du ministère ne prévoit aucune rémunération. Service-Public précise que l’entreprise peut verser une gratification si elle le souhaite, mais rien ne l’y oblige."],
      ["Peut-on faire son stage de 3e à moins de 14 ans ?", "Oui. Depuis une loi de 2018, les élèves de 4e et de 3e de moins de 14 ans peuvent faire leur séquence d’observation dans une entreprise privée. Certains lieux fixent quand même un âge minimum, surtout dans la santé ou la sécurité : demande avant de préparer la convention."],
      ["Peut-on faire son stage de 3e avec ses parents ?", "Pose la question à ton collège, car c’est lui qui signe la convention. Même s’il est d’accord, essaie de suivre une autre personne que ton père ou ta mère pendant la semaine : tu découvriras plus de choses, et ton rapport sera plus intéressant."],
      ["Que se passe-t-il si je ne trouve pas de stage ?", "Préviens ton professeur principal ou le CPE le plus tôt possible : ils peuvent t’aider à trouver un lieu. Si rien ne marche, tu restes accueilli dans ton collège pendant la semaine, avec des activités prévues par l’établissement."],
      ["Quelles questions poser pendant le stage de 3e ?", "Demande comment la personne a appris son métier, ce qu’elle aime et ce qu’elle aime moins, à quoi ressemble une journée normale, et ce qui a changé depuis ses débuts. Note les réponses le soir même : ce sont les meilleurs passages de ton rapport."],
    ],
  };

  const seconde = {
    slug: "stage-de-seconde", cat: CAT, short: "Stage de seconde", photo: "guide-stage-2de", author: IBAN, published: DAY, modified: DAY,
    title: `Stage de seconde ${SECONDE.year} : dates, règles, idées | Stagavis`,
    h1: `Stage de seconde ${SECONDE.year} : les dates, les règles et comment trouver`,
    description: `Stage de seconde ${SECONDE.dates} : qui est concerné, dispenses, horaires, convention, où chercher et comment t’en servir pour tes spécialités.`,
    lead: "Deux semaines en juin, pour tous les élèves de seconde générale et technologique. Bien choisi, ce stage t’aide à trancher entre deux spécialités. Voici les règles, et une méthode pour ne pas chercher en mai avec tout le monde.",
    brief: `Le stage de seconde ${SECONDE.year} a lieu ${SECONDE.dates}. Il est obligatoire en seconde générale et technologique, dure deux semaines et n’est pas payé. Tu peux rester deux semaines au même endroit ou, si ton lycée est d’accord, faire une semaine dans deux lieux. Il faut une convention signée avant le départ. Commence en janvier : cherche des offres sur le site officiel 1élève1stage et demande en direct près de chez toi.`,
    sections: [
      [`Dates et règles du stage de seconde ${SECONDE.year}`, `${table(`Le stage de seconde en ${SECONDE.year}`, ["", "Ce qui est prévu"], [
        ["Dates", SECONDE.dates.replace(/^d/, "D")],
        ["Qui ?", "Les élèves de seconde générale et technologique"],
        ["Durée", "2 semaines, dans un ou deux lieux"],
        ["Horaires", "7 heures par jour et 35 heures par semaine au maximum"],
        ["Pause", "30 minutes dès 4 h 30 de présence"],
        ["Repos", "2 jours d’affilée par semaine"],
        ["Payé ?", "Non"],
        ["Papier à signer", "Une convention, avant le premier jour"],
      ])}
<p>Les dates changent chaque année, selon le calendrier des examens. Pour deux lieux différents, il faut l’accord du chef d’établissement, à raison d’une semaine dans chacun.</p>
<p>Sources : ${SRC.edu2} ; ${SRC.scol2} ; ${SRC.sp}.</p>`],
      ["Qui est dispensé du stage de seconde ?", `<p>Presque personne : les élèves du Cned en scolarité réglementée et les sportifs de haut niveau doivent le faire aussi. Il existe quand même des exceptions.</p>
<ul>
<li><b>La seconde STHR</b> (hôtellerie et restauration) : la séquence est facultative, car la formation contient déjà des stages.</li>
<li><b>Un séjour scolaire à l’étranger</b> pendant la période : des règles à part sont prévues. Service-Public parle d’une mobilité d’au moins deux semaines.</li>
<li><b>Un engagement dans le service national universel</b> : Service-Public cite aussi ce cas dans sa fiche d’octobre 2025. Vérifie auprès de ton lycée s’il s’applique encore.</li>
</ul>
<p>Dans tous les cas, c’est le lycée qui décide. Ne pars pas du principe que tu es dispensé sans une réponse écrite (${SRC.scol2} ; ${SRC.sp}).</p>`],
      ["Quand chercher : ton calendrier de janvier à juin", `<ol>
<li><b>Janvier et février</b> : choisis deux ou trois domaines liés à tes spécialités possibles. Envoie tes premières demandes.</li>
<li><b>Mars</b> : regarde les offres sur le site officiel, relance tes premières demandes.</li>
<li><b>Avril</b> : si tu n’as rien, élargis à d’autres métiers et préviens ton professeur principal.</li>
<li><b>Mai</b> : convention signée par tout le monde. C’est long : compte deux à trois semaines.</li>
<li><b>Juin</b> : appelle la veille pour confirmer l’heure et l’adresse.</li>
</ol>
<p>Pourquoi si tôt ? Parce que tous les lycées de France partent la même quinzaine. Une petite entreprise ne prend souvent qu’un seul élève.</p>`],
      ["Où trouver un stage de seconde", `<ul>
<li><b>Le site officiel</b> : ${SRC.un}, du ministère. Tu cherches par ville et par métier, puis tu postules avec ton compte ÉduConnect. Les réponses se suivent au même endroit (${SRC.spUn}).</li>
<li><b>Les demandes directes</b> : beaucoup d’entreprises ne publient aucune offre. Écris ou passe les voir, avec tes dates.</li>
<li><b>Ton lycée</b> : professeur principal, bureau des entreprises s’il y en a un, anciens élèves.</li>
<li><b>Ton entourage</b> : pas pour « avoir un piston », mais pour savoir qui fait quoi près de chez toi.</li>
</ul>
<p>Pas d’idée ? Pars de ce que tu aimes avec <a href="/stage-3e-seconde#idees">nos douze thèmes et leurs lieux</a>. Pour repérer les entreprises d’une ville, ${SRC.annuaire} est gratuit et public.</p>`],
      ["Choisir un stage utile pour tes spécialités", `<p>Tu choisis tes trois spécialités de première à la fin de l’année. Le stage tombe tard pour ça, mais il peut confirmer un choix, ou t’éviter une erreur. Prends le problème à l’envers : quel métier as-tu envie de vérifier ?</p>
${table("Des pistes selon la spécialité qui te tente", ["Spécialité", "Où aller voir"], [
        ["SVT, physique-chimie", "Pharmacie, laboratoire, vétérinaire, bureau d’études"],
        ["Maths, NSI", "Agence web, service informatique, cabinet comptable"],
        ["SES", "Banque, mairie, association, service commercial"],
        ["HGGSP, HLP", "Journal local, musée, cabinet d’avocats, bibliothèque"],
        ["Arts", "Architecte, imprimerie, salle de spectacle, photographe"],
        ["Langues", "Office de tourisme, hôtel, agence de voyages"],
      ])}
${fig("guide-stage-2de", "Deux semaines chez un architecte montrent aussi les réunions, les normes et les devis. Photo : Daniel McCullough, Unsplash.")}
<p>Avec deux semaines, tu peux aussi tester deux mondes : une semaine en entreprise, une semaine dans une association. Demande l’accord du lycée avant d’en parler aux deux lieux.</p>`],
      ["Le message à envoyer", `<p>Court, daté, avec une vraie raison. Trois lignes suffisent pour qu’on te réponde.</p>
<div class="template"><p><b>Objet :</b> Stage d’observation de seconde, ${SECONDE.dates}</p>
<p>Bonjour Madame, Monsieur,</p>
<p>Je suis en seconde au lycée [nom], à [ville]. Je cherche un stage d’observation de deux semaines, ${SECONDE.dates}. J’hésite à choisir la spécialité [nom] et j’aimerais voir de près le métier de [métier].</p>
<p>Accueillez-vous des élèves à cette période ? Une seule semaine m’intéresse aussi. Je peux passer vous voir ou vous appeler quand cela vous arrange.</p>
<p>Merci d’avance pour votre réponse,<br>[Prénom Nom], [téléphone]</p></div>
<p>La dernière phrase compte : proposer une seule semaine rend le « oui » plus facile. D’autres modèles sont dans <a href="/guides/lettre-motivation-stage-3e-seconde">le guide de la lettre et du mail</a>.</p>`],
      ["La convention et la vie sur place", `<p>La convention est obligatoire. Elle est signée par le lycée, l’entreprise et tes parents si tu es mineur. Elle indique les dates, les horaires, le nom de la personne qui t’accompagne et les activités prévues.</p>
<p>Tu observes et tu peux participer à de petites tâches, sous le contrôle de ton tuteur. Les machines et les produits dangereux restent interdits. Vérifie que la responsabilité civile de ta famille te couvre (${SRC.sp}).</p>
<p>Ces règles valent pour un stage en France. À l’étranger, il y a quelques papiers en plus : c’est la partie suivante.</p>`],
      ["Faire son stage de seconde à l’étranger", `<p>C’est possible sous conditions, avec l’accord du lycée (${SRC.spUn}). Commence par là : parles-en à ton professeur principal avant de contacter qui que ce soit, idéalement dès janvier.</p>
<ol>
<li><b>Une personne sur place</b> : la famille, des amis de tes parents ou un correspondant. À ton âge, il te faut un adulte qui t’accueille.</li>
<li><b>Une convention acceptée par le lycée</b> et par le lieu de stage, parfois en anglais.</li>
<li><b>L’autorisation de sortie du territoire</b> : obligatoire pour un mineur qui voyage sans ses parents (${srcAst}). Vérifie aussi ta carte d’identité ou ton passeport.</li>
<li><b>La santé et l’assurance</b> : la carte européenne d’assurance maladie en Europe, et la responsabilité civile de ta famille, à faire confirmer pour l’étranger. Le <a href="/guides/assurance-stage-a-l-etranger">guide de l’assurance</a> explique les deux.</li>
</ol>
<p>Choisis un pays où tu comprends la langue. Des étudiants plus âgés racontent leur stage <a href="/destinations/malte">à Malte</a>, <a href="/destinations/irlande">en Irlande</a> et <a href="/destinations/espagne">en Espagne</a> : leurs récits donnent une bonne idée de la vie sur place, même si leurs stages étaient plus longs que le tien.</p>`],
      ["Si tu ne trouves pas de stage de seconde", `<p>Parles-en vite à ton professeur principal. Si tu n’as aucun lieu, tu as vocation à être accueilli dans ton lycée pendant la période, avec des activités pour découvrir des métiers. L’Onisep propose par exemple « Les stages de 2de connectés », à distance (${SRC.scol2}).</p>
<p>Avant d’en arriver là, tente encore une chose : passe en personne dans cinq lieux près de chez toi, un mardi ou un jeudi matin. Beaucoup de mails se perdent, un visage beaucoup moins.</p>`],
      ["Après les deux semaines", `<ul>
<li><b>Le jour même</b> : écris ce qui t’a plu, ce qui t’a ennuyé et ce qui t’a surpris.</li>
<li><b>La semaine suivante</b> : envoie un <a href="/guides/mail-de-remerciement-stage">mail de remerciement</a>.</li>
<li><b>En première</b> : garde une demi-page sur ce stage. Elle te servira pour tes projets et pour <a href="/guides/cv-stage-etudiant">ton premier CV</a>.</li>
</ul>
<p>Et si tu as cinq minutes, <a href="/stage-3e-seconde/raconter">raconte ta quinzaine</a> aux élèves de l’an prochain.</p>`],
    ],
    after: cta,
    faq: [
      [`Quelles sont les dates du stage de seconde en ${SECONDE.year} ?`, `${SECONDE.dates.replace(/^d/, "D")}, soit deux semaines, selon le ministère de l’Éducation nationale. Les dates changent tous les ans pour tenir compte des examens. Ton lycée te confirme l’organisation, surtout si tu veux faire une semaine dans deux lieux différents.`],
      ["Le stage de seconde est-il obligatoire ?", "Oui, pour les élèves de seconde générale et technologique. Il est facultatif en seconde STHR, et des règles à part existent pour un séjour scolaire à l’étranger pendant la période. C’est le lycée qui confirme une dispense."],
      ["Le stage de seconde est-il rémunéré ?", "Non. C’est un stage d’observation : tu découvres un métier, tu n’as pas de poste. Service-Public indique qu’il n’y a pas de gratification. La convention peut en revanche préciser si les repas ou le transport sont pris en charge."],
      ["Peut-on faire deux stages d’une semaine en seconde ?", "Oui, avec l’accord du chef d’établissement : une semaine dans chaque lieu. Il faut alors une convention pour chacun. C’est une bonne idée si tu hésites entre deux métiers, ou si une entreprise ne peut t’accueillir que cinq jours."],
      ["Que faire si je ne trouve pas de stage de seconde ?", "Préviens ton professeur principal dès le mois d’avril. Si tu n’as pas de lieu en juin, tu es normalement accueilli au lycée pour des activités de découverte des métiers. Certains élèves suivent aussi des stages à distance proposés dans ce cadre."],
      ["Peut-on faire son stage de seconde à l’étranger ?", "C’est possible si les conditions prévues par la réglementation sont remplies, avec l’accord du lycée. Parles-en plusieurs mois avant : il faut une convention, une assurance qui te couvre sur place, une personne pour t’accueillir et, si tu voyages sans tes parents, une autorisation de sortie du territoire."],
    ],
  };

  const lettre = {
    slug: "lettre-motivation-stage-3e-seconde", cat: CAT, short: "Lettre de motivation 3e et 2de", photo: "guide-lettre-3e", author: YOHANIN, published: DAY, modified: DAY,
    title: "Lettre de motivation stage de 3e et de 2de : modèles | Stagavis",
    h1: "Lettre de motivation pour un stage de 3e ou de 2de : 4 modèles à adapter",
    description: "Lettre de motivation pour un stage de 3e ou de seconde : quoi écrire quand on n’a pas d’expérience, 4 modèles (lettre, mail, relance, appel), les erreurs.",
    lead: "Personne n’attend une grande lettre d’un élève de 14 ou 15 ans. On attend quelqu’un de poli, qui sait ses dates et qui a une vraie raison d’être là. Dix lignes suffisent.",
    brief: `Une bonne lettre pour un stage de 3e ou de 2de tient en dix lignes : qui tu es, tes dates, pourquoi ce lieu, ce que tu aimerais voir, comment te joindre. Pas besoin d’expérience : une passion, une matière ou une question suffisent. Écris une phrase différente pour chaque lieu, fais relire par un adulte, et relance au bout d’une semaine.`,
    sections: [
      ["Faut-il vraiment une lettre de motivation en 3e ?", `<p>Pas toujours. Demande avant d’écrire : tu gagneras du temps.</p>
<ul>
<li><b>Commerce, artisan</b> : passe en personne. Une feuille avec ton nom, tes dates et un numéro suffit.</li>
<li><b>Cabinet, bureau, association</b> : un mail court.</li>
<li><b>Grande entreprise, mairie, hôpital</b> : une lettre, souvent avec un CV et un formulaire.</li>
</ul>
<p>Tu n’as pas encore de lieu en tête ? Commence par <a href="/stage-3e-seconde#idees">choisir un thème et des lieux où demander</a>, puis lis comment t’y prendre pour <a href="/guides/stage-de-3e">le stage de 3e</a> ou pour <a href="/guides/stage-de-seconde">le stage de seconde</a>.</p>
<p>Certains collèges demandent une lettre comme exercice, même si tu as déjà trouvé. Dans ce cas, suis la consigne du professeur.</p>`],
      ["Que mettre dans ta lettre quand tu n’as pas d’expérience", `<p>Cinq choses, dans cet ordre :</p>
<ol>
<li><b>Qui tu es</b> : prénom, nom, classe, établissement, ville.</li>
<li><b>Ce que tu cherches</b> : un stage d’observation, avec les dates exactes.</li>
<li><b>Pourquoi ce lieu</b> : une raison qui ne marche que pour lui.</li>
<li><b>Ce que tu aimerais voir</b> : une tâche, un moment, une personne.</li>
<li><b>Comment te joindre</b> : ton numéro, ou celui d’un parent, et une adresse mail simple.</li>
</ol>
<p>Le point 3 fait la différence. Il ne demande aucune expérience, seulement cinq minutes de curiosité.</p>
${table("Remplacer une phrase vide par une vraie raison", ["Trop vague", "Beaucoup mieux"], [
        ["« Je suis motivé et sérieux »", "« J’ai réparé le dérailleur de mon vélo avec une vidéo, j’aimerais voir comment font les pros »"],
        ["« Votre entreprise m’intéresse »", "« Je passe devant votre vitrine tous les jours et je me demande comment vous choisissez les fleurs »"],
        ["« J’aime les animaux »", "« Mon chat a été opéré chez un vétérinaire, et depuis je me demande comment on prépare une opération »"],
      ])}
<p>Ces exemples sont inventés pour te montrer le ton. Écris ta propre raison, même petite : on sent tout de suite quand elle est vraie.</p>`],
      ["Modèle 1 : la lettre de motivation pour un stage de 3e", `<div class="template"><p>[Prénom Nom]<br>[Adresse], [téléphone]</p>
<p>[Nom de l’entreprise]<br>[Adresse]</p>
<p>[Ville], le [date]</p>
<p><b>Objet :</b> demande de stage d’observation du [date] au [date]</p>
<p>Madame, Monsieur,</p>
<p>Je suis élève en classe de 3e au collège [nom], à [ville]. Je dois faire un stage d’observation de cinq jours, du [date] au [date], et j’aimerais beaucoup le faire chez vous.</p>
<p>[Ta vraie raison, en une ou deux phrases.] Pendant cette semaine, j’aimerais voir [une tâche ou un moment précis] et comprendre comment on devient [métier].</p>
<p>Je suis ponctuel et je sais rester discret quand il le faut. Mon collège fournit la convention de stage. Vous pouvez me joindre au [téléphone], ou joindre mes parents au [téléphone].</p>
<p>Je vous remercie d’avoir lu ma lettre et vous prie d’agréer, Madame, Monsieur, mes salutations respectueuses.</p>
<p>[Prénom Nom]</p></div>
<p>À la main ou à l’ordinateur ? Les deux passent, si c’est lisible. À la main, fais d’abord un brouillon.</p>
${fig("guide-lettre-3e", "Un brouillon, une relecture par un adulte, puis la version propre. Photo : Clay Banks, Unsplash.")}`],
      ["Modèle 2 : le mail pour un stage de seconde", `<div class="template"><p><b>Objet :</b> Stage d’observation de seconde, ${SECONDE.dates}</p>
<p>Bonjour Madame, Monsieur,</p>
<p>Élève de seconde au lycée [nom], je cherche un stage d’observation ${SECONDE.dates}. Votre métier m’intéresse parce que [ta vraie raison], et j’hésite à choisir la spécialité [nom] l’an prochain.</p>
<p>Pourriez-vous m’accueillir, pour deux semaines ou pour une seule ? Le lycée fournit la convention.</p>
<p>Je vous remercie pour votre réponse,<br>[Prénom Nom]<br>[téléphone]</p></div>
<p>Écris depuis une adresse avec ton prénom et ton nom. Envoie un mail par entreprise, jamais le même à vingt adresses en copie.</p>`],
      ["Modèle 3 : la relance, une semaine après", `<div class="template"><p><b>Objet :</b> Re : Stage d’observation, du [date] au [date]</p>
<p>Bonjour Madame, Monsieur,</p>
<p>Je vous ai écrit le [date] pour un stage d’observation. Je me permets de revenir vers vous, car je dois rendre ma convention avant le [date]. Est-ce que ce serait possible chez vous ?</p>
<p>Si ce n’est pas le cas, connaissez-vous quelqu’un qui accueille des élèves ?</p>
<p>Merci beaucoup,<br>[Prénom Nom], [téléphone]</p></div>
<p>Une seule relance par écrit, puis un appel. La méthode complète est dans <a href="/guides/relancer-candidature-stage">le guide pour relancer une candidature</a>, écrit pour les étudiants mais valable pour toi.</p>`],
      ["Modèle 4 : l’appel ou le passage sur place", `<div class="template"><p>Bonjour, je m’appelle [prénom], je suis en [3e / 2de] au [collège / lycée] [nom]. Je cherche un stage d’observation du [date] au [date]. Est-ce que je pourrais parler à la personne qui s’occupe des stages ?</p></div>
<p>Garde un papier et un stylo à côté de toi pour noter le nom et l’heure de rappel. Si la personne est occupée, demande « Quand est-ce que je peux rappeler ? » plutôt que de laisser un message.</p>`],
      ["Le CV en 3e et en 2de", `<p>Si on t’en demande un, une demi-page suffit : ton nom, ta classe, tes langues, tes activités (sport, musique, bénévolat, garde d’enfants), ce que tu sais faire sur un ordinateur. N’indique pas ton numéro de sécurité sociale ni ta date de naissance complète : ton âge suffit.</p>
<p>Pas de photo obligatoire, pas de fausse expérience. Quand tu seras étudiant, tu trouveras la suite dans <a href="/guides/cv-stage-etudiant">le guide du CV de stage</a>.</p>`],
      ["Les erreurs qui font dire non", `<ul>
<li><b>Oublier les dates.</b> Sans elles, personne ne peut te dire oui.</li>
<li><b>Se tromper de nom d’entreprise</b> après un copier-coller. Relis le nom deux fois.</li>
<li><b>Laisser ses parents demander à sa place.</b> Ils peuvent t’accompagner, mais parle toi-même.</li>
<li><b>Recopier un modèle mot pour mot</b>, celui-ci compris. L’entreprise reçoit peut-être la même lettre de trois élèves.</li>
<li><b>Faire tout écrire par une IA.</b> Elle peut corriger tes fautes, pas inventer ta raison.</li>
</ul>`],
    ],
    after: cta,
    faq: [
      ["Comment commencer une lettre de motivation pour un stage de 3e ?", "Commence par te présenter en une phrase : « Je suis élève en classe de 3e au collège [nom], à [ville] ». Donne ensuite tes dates de stage. La personne qui lit sait tout de suite qui tu es et ce que tu demandes, et peut vérifier si elle est disponible."],
      ["Quelle longueur pour une lettre de stage de 3e ou de seconde ?", "Une dizaine de lignes, sur une seule page. Présentation, dates, raison, ce que tu veux voir, contact. Une lettre plus longue n’aide pas : la personne veut surtout savoir si tu es sérieux et quand tu viens."],
      ["Que dire quand on n’a aucune expérience ?", "Parle d’une chose que tu as faite, vue ou aimée et qui a un lien avec le lieu : un exposé, un loisir, une question que tu te poses. En 3e comme en 2de, personne ne te demande d’expérience professionnelle."],
      ["Faut-il écrire sa lettre à la main ?", "Seulement si on te le demande, ou si ton écriture est facile à lire. Un texte tapé et envoyé en PDF convient partout. Le plus important, c’est qu’il n’y ait pas de faute dans le nom de l’entreprise."],
      ["Qui peut relire ma lettre ?", "Un parent, un grand frère ou une grande sœur, ton professeur de français ou le professeur documentaliste. Demande-leur deux choses : est-ce que mes dates sont claires, et est-ce qu’on comprend pourquoi j’ai choisi ce lieu ?"],
    ],
  };

  const rapport = {
    slug: "rapport-de-stage-3e", cat: CAT, short: "Rapport de stage de 3e", photo: "guide-rapport-3e", author: IBAN, published: DAY, modified: DAY,
    title: "Rapport de stage de 3e : plan, exemples et oral | Stagavis",
    h1: "Rapport de stage de 3e : le plan, des exemples et l’oral du brevet",
    description: "Rapport de stage de 3e : le plan page par page, des exemples d’introduction et de conclusion, les notes à prendre chaque jour et l’oral du brevet 2027.",
    lead: "Un bon rapport de stage de 3e n’est pas long : il est précis. Si tu notes cinq lignes par jour pendant ta semaine, il te restera surtout à mettre de l’ordre.",
    brief: `Un rapport de stage de 3e suit en général ce plan : page de garde, sommaire, introduction, présentation de l’entreprise, une journée racontée, un métier détaillé, conclusion, remerciements. La longueur et la date dépendent de ton collège : sa consigne passe avant tout modèle. Ton stage peut aussi servir de sujet à l’oral du brevet : cinq minutes d’exposé, puis dix minutes de questions.`,
    sections: [
      ["Commence par la consigne de ton collège", `<p>Chaque collège choisit sa forme : un dossier, un diaporama, un oral, une fiche à remplir. Avant ton stage, demande quatre choses à ton professeur principal :</p>
<ul>
<li>le nombre de pages et le format (papier ou fichier) ;</li>
<li>la date à laquelle tu le rends ;</li>
<li>les parties obligatoires ;</li>
<li>s’il y a un oral, et combien de temps il dure.</li>
</ul>
<p>Le plan qui suit marche quand la consigne est libre. Ton stage n’est pas encore trouvé ? Commence par <a href="/guides/stage-de-3e">le guide du stage de 3e</a>.</p>`],
      ["Les notes à prendre chaque jour", `<p>C’est l’étape que tout le monde saute, et celle qui fait gagner le plus de temps. Chaque soir, réponds à ces questions :</p>
<div class="gcheck" data-checklist="rapport-3e"><h3>Chaque soir du stage</h3><ul>
<li><label><input type="checkbox" value="r3-vu"><span>Ce que j’ai vu ou fait aujourd’hui, avec les heures</span></label></li>
<li><label><input type="checkbox" value="r3-qui"><span>Les personnes rencontrées et leur métier (sans leur nom de famille)</span></label></li>
<li><label><input type="checkbox" value="r3-mot"><span>Un mot de métier que je ne connaissais pas</span></label></li>
<li><label><input type="checkbox" value="r3-surpris"><span>Une chose qui m’a surpris</span></label></li>
</ul><h3>Avant la fin de la semaine</h3><ul>
<li><label><input type="checkbox" value="r3-infos"><span>Ce que fait l’entreprise, pour qui, et combien de personnes y travaillent</span></label></li>
<li><label><input type="checkbox" value="r3-interview"><span>Dix minutes de questions à une personne sur son métier</span></label></li>
<li><label><input type="checkbox" value="r3-photo"><span>La permission pour chaque photo ou document que je veux montrer</span></label></li>
</ul></div>`],
      ["Dix questions à poser à un professionnel", `<p>Demande dix minutes à une personne de l’équipe, à un moment calme. Note ses mots exacts : une vraie phrase entendue rend ton rapport vivant.</p>
<ol>
<li>Quel est le nom exact de votre métier ?</li>
<li>Qu’avez-vous fait hier, du matin au soir ?</li>
<li>Quelles études avez-vous suivies ?</li>
<li>Comment avez-vous trouvé ce poste ?</li>
<li>Qu’est-ce que vous préférez dans votre journée ?</li>
<li>Qu’est-ce qui est le plus fatigant ?</li>
<li>Avec qui travaillez-vous le plus ?</li>
<li>Quel outil vous manquerait le plus ?</li>
<li>Qu’est-ce qui a changé depuis vos débuts ?</li>
<li>Que conseilleriez-vous à un élève que ce métier tente ?</li>
</ol>
<p>Vouvoie la personne, sauf si elle te propose le contraire. Évite de lui demander son salaire exact : demande plutôt combien gagne un débutant dans ce métier.</p>`],
      ["Le plan du rapport de stage de 3e", `<ol>
<li><b>Page de garde</b> : ton nom, ta classe, ton collège, l’entreprise, les dates, une image.</li>
<li><b>Sommaire</b> : les titres et les numéros de page.</li>
<li><b>Introduction</b> : pourquoi ce lieu, et comment tu l’as trouvé.</li>
<li><b>L’entreprise</b> : ce qu’elle fait, pour qui, combien de personnes.</li>
<li><b>Une journée</b> : raconte-la heure par heure.</li>
<li><b>Un métier</b> : les études, les qualités, les bons et les mauvais côtés.</li>
<li><b>Conclusion</b> : ce que tu retiens, et si ce métier te plairait.</li>
<li><b>Remerciements</b> : une phrase pour les personnes qui t’ont accueilli.</li>
<li><b>Annexes</b> : photos, plan, document, si l’entreprise est d’accord.</li>
</ol>
${fig("guide-rapport-3e", "Un carnet pendant la semaine, et la moitié du rapport est déjà là. Photo : Anna Evans, Unsplash.")}`],
      ["Présenter l’entreprise simplement", `<p>Une page suffit. Demande sur place, c’est plus vivant qu’un site internet :</p>
<ul>
<li>Qu’est-ce que vous vendez, fabriquez ou proposez ?</li>
<li>Qui sont vos clients ?</li>
<li>Depuis quand l’entreprise existe-t-elle ?</li>
<li>Combien de personnes y travaillent, et qui fait quoi ?</li>
</ul>
<p>Pour vérifier la date de création ou l’activité, cherche son nom sur ${SRC.annuaire}, un site public et gratuit. Écris avec tes mots : un paragraphe recopié d’un site se voit tout de suite.</p>`],
      ["Exemple : l’introduction", `<p>Dis où, quand, pourquoi, et ce que tu attendais.</p>
<div class="template"><p><b>Exemple fictif à adapter :</b> « Du 1er au 5 février, j’ai fait mon stage d’observation dans un atelier de réparation de vélos. J’ai choisi ce lieu parce que je répare déjà le mien, et je voulais savoir si on pouvait en vivre. Je l’ai trouvé en entrant dans la boutique un samedi matin. Avant de commencer, je pensais que le métier était surtout manuel. J’ai découvert qu’une grande partie de la journée se passe à parler avec les clients. »</p></div>
<p>La dernière phrase donne envie de lire la suite : elle montre que tu as changé d’avis sur quelque chose.</p>`],
      ["Exemple : raconter une journée", `<p>Choisis la journée la plus riche, pas forcément la première. Donne des heures, des gestes, une phrase entendue.</p>
<div class="template"><p><b>Exemple fictif à adapter :</b> « 9 h : ouverture, on sort les vélos sur le trottoir. 9 h 30 : une cliente apporte un vélo dont le frein grince. J’observe le diagnostic : la réparatrice fait tourner la roue et écoute avant de toucher quoi que ce soit. 11 h : elle me montre comment remplir la fiche de réparation. C’est moi qui écris les trois suivantes. »</p></div>
<p>Évite « j’ai fait des photocopies ». Dis plutôt à quoi elles servaient : « J’ai préparé les dossiers pour la réunion de 14 h, avec huit clients. »</p>`],
      ["Exemple : la conclusion", `<p>Réponds à trois questions : qu’as-tu appris, qu’est-ce qui t’a surpris, est-ce que tu aimerais ce métier ? « Non » est une très bonne réponse, si tu dis pourquoi.</p>
<div class="template"><p><b>Exemple fictif à adapter :</b> « Ce stage m’a montré que réparer demande autant d’écoute que de technique. J’ai aimé le côté concret : à la fin de la journée, on voit ce qu’on a fait. En revanche, rester debout sept heures m’a fatigué. Je ne sais pas encore si j’en ferai mon métier, mais je veux garder une activité manuelle, et je vais me renseigner sur les bacs professionnels et technologiques. »</p></div>`],
      ["Parler de son stage à l’oral du brevet", `<p>Oui, c’est possible : l’oral du brevet peut porter sur un projet lié au parcours Avenir, dont le stage fait partie. À partir de la session 2027, l’épreuve se passe ainsi (${SRC.dnb}) :</p>
<ul>
<li><b>15 minutes au total</b> : environ 5 minutes d’exposé, puis environ 10 minutes de questions ;</li>
<li><b>une note sur 20</b> : 8 points pour l’expression orale, 12 points pour la maîtrise du sujet.</li>
</ul>
<p>Pour les cinq minutes : une phrase pour dire où tu étais, une scène précise, ce que tu as compris du métier, ce que ça change pour ton orientation. Entraîne-toi avec un minuteur, devant quelqu’un qui te pose ensuite trois questions. Demande à ton collège les règles exactes, surtout si tu veux passer à plusieurs.</p>`],
      ["Avant de rendre : cinq vérifications", `<ol>
<li>Le nom de l’entreprise est bien écrit, partout.</li>
<li>Les pages ont un numéro, et le sommaire correspond.</li>
<li>Aucune information privée : pas de nom de client, pas de chiffre confidentiel.</li>
<li>Chaque photo a été autorisée.</li>
<li>Quelqu’un d’autre l’a lu en entier.</li>
</ol>
<p>Plus tard, dans les études supérieures, le rapport devient plus long et plus exigeant. Le jour venu, il y a <a href="/guides/rapport-de-stage">le guide du rapport de stage étudiant</a>.</p>`],
    ],
    after: cta,
    faq: [
      ["Combien de pages pour un rapport de stage de 3e ?", "Suis d’abord la consigne de ton collège, qui fixe souvent un nombre de pages. Sans consigne, vise un document court : une page par grande partie suffit. Une journée bien racontée vaut mieux que dix pages recopiées sur internet."],
      ["Que mettre dans l’introduction d’un rapport de stage de 3e ?", "Le lieu, les dates, la raison de ton choix, la façon dont tu as trouvé la place et ce que tu attendais. Une dizaine de lignes suffisent. Écris-la à la fin : tu sauras ce que contient vraiment ton rapport."],
      ["Comment faire la conclusion d’un rapport de stage de 3e ?", "Dis ce que tu as appris, ce qui t’a surpris et si ce métier te plairait. Tu as le droit de dire que non, en expliquant pourquoi. Termine par ce que ce stage change pour ton orientation, même si c’est un petit détail."],
      ["Peut-on parler de son stage à l’oral du brevet ?", "Oui, dans le cadre du parcours Avenir. À partir de la session 2027, l’oral dure 15 minutes : environ 5 minutes d’exposé et 10 minutes d’échange. Il est noté sur 20, dont 12 points pour la maîtrise du sujet et 8 pour l’expression."],
      ["Que faire si on s’est ennuyé pendant le stage ?", "Raconte-le avec des faits : ce que tu avais imaginé, ce que tu as vu, ce qui manquait. Décris aussi le métier d’une personne de l’équipe après lui avoir posé des questions. Un stage décevant peut donner un très bon rapport si tu expliques ce que tu en retires."],
    ],
  };

  return [troisieme, seconde, lettre, rapport];
}
