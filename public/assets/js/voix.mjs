// Comprend une réponse dite à voix haute et la rapproche des réponses du questionnaire.
// Règle : on ne devine pas. Un doute = aucune case cochée, et la personne choisit elle-même à l'écran.
// Fichier sans accès à la page : testable avec Node (scripts/test-voix.mjs).
import { norm } from "./shared.mjs";
import { isInfinitive, ALL_TOOLS } from "./recit.mjs";

/* ---------- nettoyage ---------- */
export const flat = (s) => norm(s).replace(/[’`]/g, "'").replace(/[\u00a0\u202f]/g, " ").replace(/\s+/g, " ").trim();
// Ponctuation dictée et hésitations. Aucun mot n'est ajouté ni remplacé.
export function tidySpeech(s) {
  return String(s ?? "")
    .replace(/(^|[\s,])(?:euh+|heu+|hum+)(?=$|[\s,.])/gi, "$1")
    .replace(/\s*\bpoint d['’]interrogation\b/gi, " ?").replace(/\s*\bpoint d['’]exclamation\b/gi, " !")
    .replace(/\s*\bpoint final\b/gi, ".").replace(/\s+virgule(?=\s|$)/gi, ",")
    .replace(/\s+/g, " ").replace(/\s+([,.])/g, "$1").replace(/,+/g, ",").replace(/^[\s,]+/, "").trim();
}
// « … suivant » à la fin : passer à la question d'après.
export function command(s) {
  const t = String(s ?? "").trim();
  if (/^(?:je )?passe[rz]?(?: la question)?[.!]?$/i.test(t)) return { text: "", cmd: "skip" };
  const m = t.match(/^(.*?)(?:^|[\s,.]+)(?:question suivante|suivant)[.!]?$/i);
  // « le client suivant » fait partie de la phrase ; « … suivant » dit seul ou après une phrase est un ordre.
  if (m && !/\b(?:le|la|les|l'|jour|mois|client|dossier|au|du)$/i.test(m[1].trim())) return { text: m[1].replace(/[\s,]+$/, ""), cmd: "next" };
  return { text: t, cmd: "" };
}

/* ---------- nombres dits en lettres ---------- */
const N = { zero: 0, un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, onze: 11, douze: 12, treize: 13, quatorze: 14, quinze: 15, seize: 16, vingt: 20, vingts: 20, trente: 30, quarante: 40, cinquante: 50, soixante: 60 };
const ABOUT = { dizaine: 10, douzaine: 12, quinzaine: 15, vingtaine: 20, trentaine: 30, cinquantaine: 50, centaine: 100 };
export function digits(s) {
  const t = flat(s).replace(/(\d) (?=\d{3}\b)/g, "$1").replace(/(\d)\s*€/g, "$1 euros").replace(/-/g, " ");
  const out = [];
  let run = null, total = 0;
  const end = () => { if (run !== null) out.push(String(total + run)); run = null; total = 0; };
  const W = t.split(" ");
  W.forEach((raw, i) => {
    const w = raw.replace(/[,.;:!?]+$/, ""), stop = w !== raw;
    if (w in N) {
      const v = N[w];
      if (run === null) run = v;
      else if (v === 20 && run % 100 === 4) run += 76;                 // quatre-vingt
      else if (v >= 10 && v <= 16 && run % 100 >= 60) run += v;        // soixante-dix, quatre-vingt-dix
      else if (v < 10 && run % 10 === 0 && run % 100 !== 0) run += v;  // vingt-deux, dix-sept
      else if (run % 100 === 0 && run > 0) run += v;                   // cent vingt
      else if (run === 0 && total) run = v;                            // mille deux
      else { end(); run = v; }
    } else if (w === "cent" || w === "cents") run = (run || 1) * 100;
    else if (w === "mille") { total = (run || 1) * 1000; run = 0; }
    else if (w === "et" && run !== null && run % 10 === 0 && /^(?:un|une|onze)\b/.test(W[i + 1] || "")) return;
    else if (w in ABOUT) { if (run !== 1) end(); run = null; total = 0; out.push(String(ABOUT[w])); }
    else { end(); out.push(w); }
    if (stop) { end(); out[out.length - 1] += raw.slice(w.length); }
  });
  end();
  return out.join(" ");
}

/* ---------- une seule réponse parmi plusieurs ---------- */
const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const has = (t, s) => new RegExp(`(?:^|[^a-z0-9])${reEsc(s)}(?:$|[^a-z0-9])`).test(t);
const first = (t, rules) => { for (const [re, v] of rules) if (re.test(t)) return v; return ""; };
// Durée dite, en semaines.
function weeks(d) {
  if (/demi[ -]?journee/.test(d)) return 0.1;
  const m = d.match(/(\d+(?:[.,]\d+)?)(?: ou \d+| a \d+)? (jour|semaine|mois|an)/);
  if (!m) return null;
  let n = parseFloat(m[1].replace(",", "."));
  if (/^ ?(?:s|nees?)? et demi/.test(d.slice(m.index + m[0].length))) n += 0.5;
  const less = /moins (?:de |d')$/.test(d.slice(0, m.index)), more = /plus (?:de |d')$/.test(d.slice(0, m.index));
  const w = n * { jour: 1 / 7, semaine: 1, mois: 13 / 3, an: 52 }[m[2]];
  return w + (less ? -0.01 : more ? 0.01 : 0);
}
function amount(d) {
  if (/\b(?:heure|jour|semaine)\b/.test(d)) return null; // pas un montant par mois
  const m = d.match(/(\d{2,5})(?:[.,]\d+)?/);
  if (!m) return null;
  const before = d.slice(0, m.index);
  return +m[1] + (/moins de $/.test(before) ? -1 : /plus de $/.test(before) ? 1 : 0);
}
const steps = (n, list) => { for (const [max, v] of list) if (n < max) return v; return ""; };
const HIDE = /prefere (?:ne )?pas|pas (?:le )?dire|dis pas/;
const NO = /\bnon\b|\bpas\b|\bjamais\b|\baucune?\b/;

const ONE = {
  duration(t, d) {
    const w = weeks(d); if (w === null) return /\bun an\b|une annee/.test(t) ? "1 an ou plus" : "";
    const m = w / (13 / 3);
    return m < 0.95 ? "Moins d'un mois" : m < 3 ? "1 à 2 mois" : m < 5 ? "3 à 4 mois" : m < 7 ? "5 à 6 mois" : m >= 11.9 ? "1 an ou plus" : "";
  },
  year(t, d, opts) {
    const y = new Date().getFullYear();
    const n = (d.match(/\b(20\d\d)\b/) || [])[1] || (/cette annee/.test(t) ? y : /(?:annee|an) derniere?/.test(t) ? y - 1 : /il y a 2 ans/.test(d) ? y - 2 : 0);
    if (!n) return has(t, "avant") ? "Avant" : "";
    return opts.includes(String(n)) ? String(n) : n < y ? "Avant" : "";
  },
  type: (t) => first(t, [[/altern|apprenti|professionnalisation/, "Alternance"], [/\bv\.? ?i\.? ?e\b|volontariat/, "VIE"], [/\bjob|petit boulot|saisonnier/, "Job étudiant"], [/\bstage/, "Stage"], [/\bautre/, "Autre"]]),
  hours: (t) => first(t, [[/libre|flexib|comme je voulais|m'organis/, "Je m'organisais librement"], [/chang|variab|varia|roulement/, "Ça changeait chaque semaine"], [/soir|week ?-?end|nuit|samedi|dimanche/, "Le soir ou le week-end aussi"], [/bureau|du lundi au vendredi/, "Horaires de bureau"]]),
  team_size(t, d) {
    if (/\b(?:tout |toute )?seule?\b|\bsolo\b/.test(t)) return "En solo";
    for (const m of d.matchAll(/(\d+)(?! ?(?:jours?|mois|fois|heures?|h\b|semaines?|ans?\b))/g)) { const n = +m[1]; if (n >= 2) return steps(n, [[6, "2 à 5"], [16, "6 à 15"], [1e9, "Plus de 15"]]); }
    return "";
  },
  tutor: (t) => first(t, [[/rarement|presque jamais|presque pas|pas souvent|peu souvent/, "Rarement"], [/tous les jours|chaque jour|quotidien/, "Tous les jours"], [/(?:chaque|par|toutes les) semaines?|hebdo/, "Chaque semaine"]]),
  autonomy: (t) => first(t, [[/plus en plus|au fil|petit a petit|progressi/, "De plus en plus"], [/pas vraiment|(?:pas|peu) (?:du tout |tres |trop |beaucoup |assez )?(?:d')?autonom|tres encadre|aucune autonomie/, "Pas vraiment"], [/autonom|tres vite|rapidement/, "Oui, très vite"]]),
  channel: (t) => first(t, [[/spontan/, "Candidature spontanée"], [/linked ?-?in/, "LinkedIn"], [/job ?-?teaser/, "JobTeaser"], [/\bindeed/, "Indeed"], [/welcome/, "Welcome to the Jungle"], [/reseau|bouche|connais|\bamie?\b|famille|\bpote|oncle|\bpere\b|\bmere\b|cousin/, "Réseau, bouche-à-oreille"], [/ecole|campus|\bfac\b|universite|\bprof/, "Via l'école"], [/\bautre/, "Autre"]]),
  response_time(t, d) {
    if (/lendemain|tout de suite|immediat|le jour meme|direct/.test(t)) return "Moins d'une semaine";
    const w = weeks(d); if (w === null) return "";
    return w < 1 ? "Moins d'une semaine" : w < 2.5 ? "1 à 2 semaines" : w < 4.34 ? "3 à 4 semaines" : "Plus d'un mois";
  },
  pay(t, d) {
    if (HIDE.test(t)) return "Je préfère ne pas dire";
    if (/non remunere|pas (?:ete )?(?:paye|remunere)|\brien\b|benevol|gratuit|aucune (?:gratification|remuneration)/.test(t) || /^0\b/.test(d)) return "Non rémunéré";
    const n = amount(d); if (n === null) return "";
    return steps(n, [[600, "Moins de 600 €"], [1000, "600 à 1 000 €"], [1501, "1 000 à 1 500 €"], [1e9, "Plus de 1 500 €"]]);
  },
  rent(t, d) {
    if (/gratuit|\brien\b|pas de loyer|sans loyer/.test(t) || /^0\b/.test(d)) return "Gratuit";
    const n = amount(d); if (n === null) return "";
    return steps(n, [[300, "Moins de 300 €"], [500, "300 à 500 €"], [800, "500 à 800 €"], [1201, "800 à 1 200 €"], [1e9, "Plus de 1 200 €"]]);
  },
  offer: (t) => (HIDE.test(t) ? "Je préfère ne pas dire" : NO.test(t) ? "Non" : /\boui\b|propos|embauch|prolong|\bcdi\b|\bcdd\b/.test(t) ? "Oui" : ""),
  // « Oui » tout court ne dit pas laquelle des deux réponses : on laisse choisir.
  recommend: (t) => first(t, [[/reserve|\bmais\b|\bsauf\b|ca depend/, "Oui, avec des réserves"], [/hesit|carrement|bien sur|absolument|a 100|totalement|grave/, "Oui, sans hésiter"], [/\bnon\b|pas du tout|recommande pas|recommanderais pas/, "Non"]]),
  housing: (t) => first(t, [[/coloc/, "Colocation"], [/residence|crous|cite u/, "Résidence étudiante"], [/famille d'accueil/, "Famille d'accueil"], [/entreprise|fourni|loge par/, "Fourni par l'entreprise"], [/studio|appart/, "Studio ou appartement seul"], [/\bautre/, "Autre"]]),
  language(t) {
    const f = [["francais", "Français"], ["anglais", "Anglais"], ["espagnol", "Espagnol"], ["allemand", "Allemand"]].map(([k, v]) => [t.indexOf(k), v]).filter(([i]) => i >= 0).sort((a, b) => a[0] - b[0]);
    return f.length ? f[0][1] : has(t, "autre") ? "Autre" : "";
  },
  show_name: (t) => (/anonyme|\bnon\b|\bpas\b/.test(t) ? "Non, reste anonyme" : /\boui\b|prenom|d'accord|ok\b/.test(t) ? "Oui, mon prénom" : ""),
  messages_ok: (t) => (NO.test(t) ? "Non" : /\boui\b|d'accord|ok\b|bien sur/.test(t) ? "Oui, par message" : ""),
  contact_ok: (t) => (NO.test(t) ? "Non" : /\boui\b|d'accord|ok\b|bien sur/.test(t) ? "Oui" : ""),
  level(t, d) {
    const n = (d.match(/bac ?(?:\+|plus) ?([1-8])/) || [])[1] || (d.match(/\bl ?([1-3])\b/) || d.match(/licence ([1-3])/) || [])[1];
    const m = (d.match(/\bm ?([12])\b/) || d.match(/master ([12])/) || [])[1];
    const y = n ? +n : m ? 3 + +m : 0;
    return y ? (y >= 5 ? "Bac+5 et plus" : `Bac+${y}`) : "";
  },
};
const COUNTRY = [[/etats[ -]unis|\busa\b|amerique/, "etats-unis"], [/angleterre|ecosse|grande[ -]bretagne/, "royaume-uni"], [/hollande/, "pays-bas"], [/dubai|emirats/, "emirats arabes unis"], [/\bcoree\b/, "coree du sud"], [/groenland/, "groenland"]];
export function oneCountry(text, all) {
  const t = flat(text).replace(/-/g, " ");
  const hit = all.filter((c) => has(t, flat(c).replace(/-/g, " "))).sort((a, b) => b.length - a.length)[0];
  if (hit) return hit;
  const k = first(flat(text), COUNTRY);
  return (k && all.find((c) => flat(c) === k)) || "";
}
// Le libellé exact d'abord (le plus long), puis les façons courantes de le dire.
export function one(id, text, opts) {
  const t = flat(text); if (!t) return "";
  const exact = opts.filter((o) => flat(o).length > 3 && has(t, flat(o))).sort((a, b) => b.length - a.length)[0];
  if (exact && !(id === "type" || id === "channel" || id === "language")) return exact;
  const r = ONE[id] ? ONE[id](t, digits(text), opts) : "";
  return opts.includes(r) ? r : exact || "";
}

/* ---------- plusieurs réponses ---------- */
const negated = (t, i) => /(?:\bpas|\bpeu|\bmanque|\bsans|\baucune?|\bmauvaise?|\bzero)(?: (?!mais |et )[a-z']+){0,3} ?(?:d')?$/.test(t.slice(0, i));
const hit = (t, re) => { for (const m of t.matchAll(new RegExp(re.source, "g"))) if (!negated(t, m.index)) return true; return false; };
const MANY = {
  highlights: [[/appris|apprendre/, "J'ai beaucoup appris"], [/encadre/, "Bon encadrement"], [/ambiance/, "Bonne ambiance"], [/responsabilite/, "Vraies responsabilités"], [/varie/, "Missions variées"], [/teletravail|horaires|souple/, "Horaires souples, télétravail"], [/tremplin|pour la suite|embauche|avenir/, "Tremplin pour la suite"]],
  steps: [[/\bcv\b|curriculum/, "CV"], [/motivation/, "Lettre de motivation"], [/telephon|appel\b/, "Entretien au téléphone"], [/visio|\bzoom\b|\bteams\b|\bmeet\b/, "Entretien en visio"], [/sur place|en personne|presentiel|dans (?:les|leurs) (?:bureaux|locaux)/, "Entretien sur place"], [/\btests?\b|etude de cas|cas pratique/, "Test ou étude de cas"], [/journee d'essai|jour d'essai/, "Journée d'essai"]],
};
const SMALL = new Set("les des une avec dans pour sur aux leur leurs par qui que ses mes en la le de du un et ou au a l d".split(" "));
// « accueillir les clients » est reconnu dans « j'accueillais des clients » : le début des mots suffit.
function saidTask(t, opt) {
  const W = t.split(/[^a-z0-9]+/), o = flat(opt).split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !SMALL.has(w));
  const said = (w, n) => W.some((x) => x.startsWith(w.slice(0, n)));
  const verb = isInfinitive(opt) ? o.shift() : "";
  const v = verb && said(verb, Math.max(3, Math.min(4, verb.length - 2)));
  const nouns = o.map((w) => said(w, Math.min(6, Math.max(3, w.length - 1))));
  if (/ (?:ou|et) /.test(flat(opt))) return verb ? v && nouns.some(Boolean) : nouns.some(Boolean);
  return nouns.length > 0 && nouns.every(Boolean) && (!verb || v || nouns.length > 1);
}
const IRR = { faisais: "faire", prenais: "prendre", apprenais: "apprendre", tenais: "tenir", servais: "servir", allais: "aller", mettais: "mettre", recevais: "recevoir", "écrivais": "écrire", "répondais": "répondre", vendais: "vendre", suivais: "suivre", conduisais: "conduire", construisais: "construire", lisais: "lire", voyais: "voir", accueillais: "accueillir", "étais": "", avais: "", devais: "", pouvais: "", savais: "", voulais: "" };
function infinitive(v) {
  const w = v.toLocaleLowerCase("fr");
  if (w in IRR) return IRR[w];
  if (/issais$/.test(w)) return w.replace(/issais$/, "ir");
  if (/geais$/.test(w)) return w.replace(/geais$/, "ger");
  if (/çais$/.test(w)) return w.replace(/çais$/, "cer");
  if (/yais$/.test(w)) return w.replace(/ais$/, "er");
  return /ais$/.test(w) ? w.replace(/ais$/, "er") : "";
}
// Ce qui n'est dans aucune case : gardé avec les mots de la personne, le verbe remis à l'infinitif.
function leftover(seg) {
  let s = seg.replace(/^[\s,.]+|[\s,.]+$/g, "").replace(/’/g, "'").replace(/^(?:et|puis|ensuite|aussi|alors|donc|après|surtout)\s+/gi, "");
  s = s.replace(/^(?:je|on) (?:devais|devait|pouvais) /i, "").replace(/^il fallait /i, "").replace(/^(?:aussi|surtout)\s+/i, "");
  const m = s.match(/^(?:je |j')(m'|me |les |la |le |l'|y )?([\p{L}-]+ais)(?=\s|$)(.*)$/iu);
  if (m) { const inf = infinitive(m[2]); s = inf ? `${m[1] || ""}${inf}${m[3]}` : ""; }
  s = s.replace(/^(.*?er|.*?re|.*?ir) (?:aussi|surtout|également|souvent)\s+/i, "$1 ").trim();
  return isInfinitive(s) && s.split(" ").length > 1 && s.length <= 60 ? s[0].toLocaleLowerCase("fr") + s.slice(1) : "";
}
// → { sel: cases à cocher, extra: réponses à ajouter }
export function many(id, text, opts) {
  const t = flat(text); if (!t) return { sel: [], extra: [] };
  if (id === "steps" && /(?:aucun|pas (?:eu )?d'|sans|pas passe d')\s?entretien/.test(t)) {
    return { sel: ["Aucun entretien", ...MANY.steps.filter(([re, v]) => !/^Entretien/.test(v) && hit(t, re)).map(([, v]) => v)], extra: [] };
  }
  if (MANY[id]) return { sel: MANY[id].filter(([re, v]) => opts.includes(v) && hit(t, re)).map(([, v]) => v), extra: [] };
  if (id === "tools") {
    const z = ` ${t.replace(/[^a-z0-9]+/g, " ")} `, tight = z.replace(/ /g, "");
    const said = (o) => { const k = flat(o); return /^(?:logiciel|billetterie|materiel)/.test(k) ? saidTask(t, o) : k.length < 5 ? z.includes(` ${k} `) : tight.includes(k.replace(/[^a-z0-9]/g, "")); };
    // Un outil connu d'un autre métier compte aussi : il est ajouté à la liste.
    return { sel: opts.filter(said), extra: ALL_TOOLS.filter((o) => !opts.includes(o) && said(o)) };
  }
  const segs = String(text).split(/[,.;]|\s(?:et puis|et aussi|et|puis|ensuite)\s/i).map((s) => s.trim()).filter(Boolean);
  const sel = opts.filter((o) => segs.some((s) => saidTask(flat(s), o)) || saidTask(t, o) && o.split(" ").length > 3 && segs.length < 2);
  const extra = segs.filter((s) => !opts.some((o) => saidTask(flat(s), o))).map(leftover).filter(Boolean);
  return { sel, extra: [...new Set(extra)] };
}

/* ---------- notes de la ville ---------- */
const SCALE = { transport: /transport|\bbus\b|metro/, cost: /cout|\bvie chere|\bprix\b/, housing: /\bloger\b|logement/, life: /vie sociale|sorties?\b|soiree/ };
export function scales(text) {
  const d = digits(text).replace(/(\d) sur 5/g, "$1");
  const keys = Object.entries(SCALE).map(([k, re]) => [d.search(re), k]).filter(([i]) => i >= 0).sort((a, b) => a[0] - b[0]);
  const nums = [...d.matchAll(/\b([1-5])\b/g)].map((m) => [m.index, +m[1]]);
  // Une note par critère, sinon on ne sait pas laquelle va avec quoi.
  return keys.length && keys.length === nums.length ? Object.fromEntries(keys.map(([, k], i) => [k, nums[i][1]])) : {};
}

/* ---------- réponse courte à écrire (entreprise, ville, poste, prénom, école) ---------- */
const LEAD = {
  company: /^(?:(?:c'était|j'étais|j'ai (?:fait|travaillé)|je travaillais)\s+)?(?:(?:mon|un) stage\s+)?(?:chez|dans l'entreprise|à l'entreprise|l'entreprise)\s+/i,
  city: /^(?:(?:c'était|j'étais)\s+)?(?:à|dans la ville de|la ville de|sur)\s+/i,
  role: /^(?:(?:j'étais|je travaillais|c'était)\s+)?(?:(?:en tant que|comme)\s+)?(?:une?\s+)?/i,
  author_display: /^(?:je m'appelle|moi c'est|mon prénom c'est|mon prénom est|c'est)\s+/i,
  school: /^(?:(?:j'étais|je suis|c'est)\s+)?(?:à l'école\s+|à\s+|l'école\s+)?/i,
};
export function shortText(id, text, known = []) {
  let s = tidySpeech(text).replace(/’/g, "'").replace(/[.,;!\s]+$/, "");
  if (LEAD[id]) s = s.replace(LEAD[id], "").trim() || s;
  return known.find((k) => flat(k) === flat(s)) || (s ? s[0].toLocaleUpperCase("fr") + s.slice(1) : "");
}
