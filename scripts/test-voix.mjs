// Vérifie la compréhension des réponses dites à voix haute (public/assets/js/voix.mjs) : node scripts/test-voix.mjs
import { one, many, scales, shortText, digits, command, tidySpeech, oneCountry } from "../public/assets/js/voix.mjs";
import { DURATIONS, PAY, TYPES, CHANNELS, HIGHLIGHTS, COUNTRY_NAMES } from "../public/assets/js/shared.mjs";
import { HOURS, TEAM, TUTOR, AUTONOMY, STEPS, tasksFor, toolsFor } from "../public/assets/js/recit.mjs";

let bad = 0;
const eq = (got, want, m) => { const a = JSON.stringify(got), b = JSON.stringify(want); if (a !== b) { bad++; console.log("✗", m, "\n   attendu", b, "\n   obtenu ", a); } };
const PAYS = [...PAY, "Je préfère ne pas dire"], Y = new Date().getFullYear(), YEARS = [Y + 1, Y, Y - 1, Y - 2, Y - 3].map(String).concat("Avant");
const RENT = ["Gratuit", "Moins de 300 €", "300 à 500 €", "500 à 800 €", "800 à 1 200 €", "Plus de 1 200 €"];
const RESP = ["Moins d'une semaine", "1 à 2 semaines", "3 à 4 semaines", "Plus d'un mois"], ONI = ["Oui", "Non", "Je préfère ne pas dire"];
const REC = ["Oui, sans hésiter", "Oui, avec des réserves", "Non"], NAME = ["Oui, mon prénom", "Non, reste anonyme"], LVL = ["Bac+1", "Bac+2", "Bac+3", "Bac+4", "Bac+5 et plus"];

for (const [a, b] of [["deux mille vingt-cinq", "2025"], ["six cents euros", "600 euros"], ["mille deux cents", "1200"], ["1 200 €", "1200 euros"], ["quatre-vingt-dix", "90"], ["vingt et un jours", "21 jours"], ["une dizaine", "10"], ["transports quatre, logement deux", "transports 4, logement 2"], ["cent vingt-trois", "123"], ["mille", "1000"], ["dix-sept", "17"]]) eq(digits(a), b, a);

const T = (id, opts, list) => { for (const [s, w] of list) eq(one(id, s, opts), w, `${id} : ${s}`); };
T("duration", DURATIONS, [["deux mois", "1 à 2 mois"], ["un stage de trois mois", "3 à 4 mois"], ["4 mois et demi", "3 à 4 mois"], ["six mois en 2025", "5 à 6 mois"], ["trois semaines", "Moins d'un mois"], ["huit semaines", "1 à 2 mois"], ["un an", "1 an ou plus"], ["deux ans", "1 an ou plus"], ["8 mois", ""], ["moins d'un mois", "Moins d'un mois"], ["3 à 4 mois", "3 à 4 mois"], ["je sais plus", ""]]);
T("year", YEARS, [[`deux mois en ${Y - 1}`, String(Y - 1)], ["cette année", String(Y)], ["en 2012", "Avant"], ["deux mois", ""]]);
T("pay", PAYS, [["six cent cinquante euros", "600 à 1 000 €"], ["environ 590 €", "Moins de 600 €"], ["1 200 euros par mois", "1 000 à 1 500 €"], ["plus de 1500", "Plus de 1 500 €"], ["moins de 600 euros", "Moins de 600 €"], ["j'étais pas payé", "Non rémunéré"], ["4 euros 35 de l'heure", ""], ["15 euros de l'heure", ""], ["je préfère ne pas le dire", "Je préfère ne pas dire"], ["ça allait", ""]]);
T("rent", RENT, [["450 euros", "300 à 500 €"], ["gratuit", "Gratuit"], ["mille trois cents euros", "Plus de 1 200 €"]]);
T("type", TYPES, [["c'était un stage", "Stage"], ["une alternance", "Alternance"], ["un job d'été", "Job étudiant"], ["un VIE", "VIE"], ["un stage en alternance", "Alternance"]]);
T("channel", CHANNELS, [["sur linked in", "LinkedIn"], ["grâce à un ami", "Réseau, bouche-à-oreille"], ["par mon école", "Via l'école"], ["j'ai envoyé une candidature spontanée", "Candidature spontanée"]]);
T("hours", Object.keys(HOURS), [["du lundi au vendredi horaires de bureau", "Horaires de bureau"], ["je bossais aussi le samedi", "Le soir ou le week-end aussi"], ["ça changeait toutes les semaines", "Ça changeait chaque semaine"]]);
const grp = "on était quatre, je voyais mon tuteur tous les jours et on m'a laissé autonome";
T("team_size", Object.keys(TEAM), [[grp, "2 à 5"], ["une dizaine de personnes", "6 à 15"], ["tout seul", "En solo"], ["une vingtaine", "Plus de 15"], ["je le voyais 2 jours par semaine", ""]]);
T("tutor", Object.keys(TUTOR), [[grp, "Tous les jours"], ["une fois par semaine", "Chaque semaine"], ["presque jamais", "Rarement"]]);
T("autonomy", Object.keys(AUTONOMY), [[grp, "Oui, très vite"], ["de plus en plus autonome", "De plus en plus"], ["pas très autonome", "Pas vraiment"]]);
T("response_time", RESP, [["deux semaines", "1 à 2 semaines"], ["le lendemain", "Moins d'une semaine"], ["quinze jours", "1 à 2 semaines"], ["trois jours", "Moins d'une semaine"], ["deux mois", "Plus d'un mois"], ["plus d'un mois", "Plus d'un mois"]]);
T("offer", ONI, [["oui ils m'ont proposé un CDI", "Oui"], ["non", "Non"], ["ils ne m'ont pas proposé", "Non"]]);
T("recommend", REC, [["oui sans hésiter", "Oui, sans hésiter"], ["oui", ""], ["oui mais pas pour tout le monde", "Oui, avec des réserves"], ["non pas du tout", "Non"]]);
T("show_name", NAME, [["oui", "Oui, mon prénom"], ["je veux rester anonyme", "Non, reste anonyme"]]);
T("level", LVL, [["bac plus trois", "Bac+3"], ["bac+2", "Bac+2"], ["j'étais en L3", "Bac+3"], ["master 2", "Bac+5 et plus"], ["première année", ""]]);
T("main", ["servir en salle", "tenir la caisse"], [["servir en salle", "servir en salle"]]);

eq(oneCountry("aux États-Unis", COUNTRY_NAMES), COUNTRY_NAMES.find((c) => /tats-Unis/.test(c)), "États-Unis");
eq(oneCountry("en Angleterre", COUNTRY_NAMES), "Royaume-Uni", "Angleterre");
eq(oneCountry("c'était en Irlande", COUNTRY_NAMES), "Irlande", "Irlande");

const mk = tasksFor("Marketing & communication"), ho = tasksFor("Hôtellerie & restauration");
eq(many("did", "je créais des publications et je montais des vidéos et je gérais les réseaux sociaux", mk), { sel: ["créer des publications", "monter des vidéos", "gérer les réseaux sociaux"], extra: [] }, "missions marketing");
eq(many("did", "j'accueillais les clients, je tenais la caisse et je rangeais la réserve", ho), { sel: ["accueillir les clients", "tenir la caisse"], extra: ["ranger la réserve"] }, "missions hôtel");
eq(many("did", "servir en salle et préparer les chambres", ho), { sel: ["servir en salle", "préparer la salle ou les chambres"], extra: [] }, "missions infinitif");
eq(many("did", "c'était super bien", ho), { sel: [], extra: [] }, "rien d'inventé");
eq(many("tools", "Canva, power point et un peu de chat GPT", ["Canva", "PowerPoint", "Excel", "ChatGPT", "SAP"]), { sel: ["Canva", "PowerPoint", "ChatGPT"], extra: [] }, "outils");
eq(many("tools", "Canva et power point", toolsFor("Marketing & communication")), { sel: ["Canva"], extra: ["PowerPoint"] }, "outil d'un autre métier");
eq(many("tools", "le logiciel de caisse et WhatsApp", toolsFor("Commerce & vente")).sel, ["Logiciel de caisse", "WhatsApp"], "logiciel de caisse");
eq(many("steps", "un CV et un entretien en visio, pas de lettre de motivation", Object.keys(STEPS)).sel, ["CV", "Entretien en visio"], "étapes");
eq(many("steps", "juste un CV, il n'y a pas eu d'entretien", Object.keys(STEPS)).sel, ["Aucun entretien", "CV"], "aucun entretien");
eq(many("highlights", "j'ai appris plein de choses, bonne ambiance mais pas beaucoup de responsabilités", HIGHLIGHTS).sel, ["J'ai beaucoup appris", "Bonne ambiance"], "points forts");

eq(scales("transports 4, coût de la vie 2 sur 5, logement trois et sorties cinq"), { transport: 4, cost: 2, housing: 3, life: 5 }, "notes");
eq(scales("4 pour les transports et 2 pour le logement"), { transport: 4, housing: 2 }, "notes avant");
eq(scales("transports et logement 4"), {}, "note ambiguë");
eq(shortText("city", "c'était à bayonne."), "Bayonne", "ville");
eq(shortText("company", "chez crédit agricole", ["Crédit Agricole"]), "Crédit Agricole", "entreprise");
eq(shortText("author_display", "je m'appelle Léa"), "Léa", "prénom");
eq(shortText("role", "j'étais assistant marketing"), "Assistant marketing", "poste");
eq(tidySpeech("euh j'ai organisé un salon virgule euh à Biarritz point final"), "j'ai organisé un salon, à Biarritz.", "dictée");
eq(tidySpeech("mon point fort"), "mon point fort", "« point » gardé");
eq(command("j'ai géré la caisse suivant"), { text: "j'ai géré la caisse", cmd: "next" }, "suivant");
eq(command("suivant"), { text: "", cmd: "next" }, "suivant seul");
eq(command("j'appelais le client suivant").cmd, "", "client suivant");
eq(command("passer").cmd, "skip", "passer");

console.log(bad ? `${bad} erreur(s)` : "Tout est bon.");
process.exit(bad ? 1 : 0);
