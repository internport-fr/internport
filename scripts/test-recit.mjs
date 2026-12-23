// Vérifie l'assemblage du récit du questionnaire (public/assets/js/recit.mjs) : node scripts/test-recit.mjs
// Profils inventés pour le test, jamais publiés.
import { compose, finalStory, vague, isInfinitive, cleanSteps, words, LIMITS } from "../public/assets/js/recit.mjs";

let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log("✗", m); } };

const full = {
  company: "Exemple SA", role: "Assistante marketing", city: "Bayonne", country: "France",
  did: ["créer des publications", "rédiger des textes", "Gestion du stand"], main: "créer des publications",
  example: "Par exemple, J'ai organisé le stand d'un salon à Biarritz", tools: ["Canva", "Logiciel de caisse", "SAP"],
  day_am: "Je réponds aux messages", day_pm: "SAP puis réunion d'équipe !", hours: "Horaires de bureau",
  team_size: "2 à 5", tutor: "Tous les jours", autonomy: "Oui, très vite",
  channel: "LinkedIn", steps: ["CV", "Entretien en visio"], asked: "Pourquoi cette entreprise ?",
  learned: "à parler en public", best: "les sorties chez les clients", hard: "beaucoup de saisie le premier mois",
  tip: "appelle directement", know: "À savoir : il faut une voiture",
};
const r = compose(full);
console.log(r, words(full), "mots\n");
ok(/créer des publications et rédiger des textes/.test(r.missions), "liste de missions");
ok(/aussi de ça : gestion du stand\./.test(r.missions), "mission écrite sans verbe");
ok((r.missions.match(/par exemple/gi) || []).length === 1, "amorce doublée");
ok(/Canva, un logiciel de caisse et SAP/.test(r.missions), "outils");
ok(/L'après-midi, SAP/.test(r.typical_day), "sigle gardé en majuscules");
ok(/entreprise \?$/.test(r.recruitment), "pas de point après « ? »");
ok(/J'ai appris à parler en public\./.test(r.pros), "« à » doublé");
ok(/y aller : il faut une voiture\./.test(r.advice), "amorce du conseil");

// Réponses minimales : rien d'inventé, pas de phrase vide.
const min = compose({ company: "X", role: "Serveur", did: ["servir en salle", "tenir la caisse"], example: "j'ai géré seul une terrasse de 40 couverts", tip: "passe sur place avec ton CV" });
console.log(min, "\n");
ok(!min.team && !min.typical_day && !min.recruitment && !min.pros && !min.cons, "un bloc vide doit rester vide");
ok(Object.values(compose({})).every((v) => v === ""), "aucune réponse = aucun texte");
ok(!/undefined|null|\s{2}| ,|\.\./.test(Object.values(r).concat(Object.values(min)).join("|")), "texte propre");

// Tailles : la base refuse au-delà.
const long = compose({ ...full, did: Array(6).fill(0).map((_, i) => `préparer ${"x".repeat(48)}${i}`), main: `préparer ${"x".repeat(48)}0`, example: "mot ".repeat(75), tools: Array(6).fill("y".repeat(60)), asked: "mot ".repeat(75), tip: "mot ".repeat(70), know: "mot ".repeat(70), best: "mot ".repeat(75), learned: "mot ".repeat(50), hard: "mot ".repeat(75), old: { missions: "ancien ".repeat(110), recruitment: "ancien ".repeat(110), typical_day: "ancien ".repeat(110) } });
for (const [k, v] of Object.entries(long)) ok(v.length <= LIMITS[k], `${k} trop long : ${v.length}`);

// Correction de l'auteur : gardée, puis abandonnée si la réponse d'origine change.
const st = { ...full, story: { advice: { text: "Mon texte", from: r.advice }, cons: { text: " ", from: r.cons } } };
ok(finalStory(st).advice === "Mon texte" && finalStory(st).cons === "", "correction gardée");
ok(finalStory({ ...st, tip: "autre conseil utile" }).advice !== "Mon texte", "réponse changée = texte recalculé");

for (const v of ["bien", "C'était bien", "c'etait trop cool !", "Super ambiance", "rien", "Très sympa.", "Tout", "tout était bien", "l'ambiance"]) ok(vague(v), `vague attendu : ${v}`);
for (const v of ["L'ambiance avec les saisonniers le soir", "Les clients étrangers", "Bien encadré par une équipe patiente", "Rien ne marchait le lundi", "Le travail en extérieur"]) ok(!vague(v), `précis attendu : ${v}`);
for (const v of ["gérer la caisse", "faire des visuels", "s'occuper du stock", "prendre des commandes", "recevoir des clients"]) ok(isInfinitive(v), `infinitif : ${v}`);
for (const v of ["gestion du stand", "courrier", "la caisse", "atelier cuisine", "Notre stand"]) ok(!isInfinitive(v), `pas un infinitif : ${v}`);
ok(cleanSteps(["CV", "Entretien en visio", "Aucun entretien"], "Aucun entretien").join() === "CV,Aucun entretien", "aucun entretien exclut les entretiens");

console.log(bad ? `${bad} erreur(s)` : "Tout est bon.");
process.exit(bad ? 1 : 0);
