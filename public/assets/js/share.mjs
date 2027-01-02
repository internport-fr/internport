// Questionnaire « Partager mon avis » : beaucoup de petites questions, presque toutes en un clic.
// Les réponses sont assemblées en un récit (recit.mjs) que l'auteur relit et corrige avant l'envoi.
import { insert, upload, toJpeg } from "./api.mjs";
import { esc, norm, slug, PAY, DURATIONS, TYPES, CHANNELS, HIGHLIGHTS, domainOf, ratingFromRecommend, track } from "./shared.mjs";
import { tasksFor, toolsFor, HOURS, TEAM, TUTOR, AUTONOMY, STEPS, isInterview, cleanSteps, compose, finalStory, words, vague, BLOCKS, LIMITS } from "./recit.mjs";
import { one, many, scales, oneCountry, shortText, tidySpeech, command } from "./voix.mjs";
import { supported as canSpeak, listen } from "./micro.mjs";
import { signedIn, me, headers as authHeaders, addClaim, rpc as authRpc } from "./auth.mjs";

const root = document.querySelector("[data-quiz]");
const stage = root.querySelector("[data-stage]");
const bar = root.querySelector("[data-progress]");
const count = root.querySelector("[data-count]");
const backBtn = root.querySelector("[data-back]");
const saved = root.querySelector("[data-saved]");
const done = document.querySelector("[data-done]");
const DATA = JSON.parse(document.getElementById("quiz-data").textContent);
const KEY = "internport:avis:v4", OLD_KEY = "internport:avis:v3";
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

let A = {};            // réponses
let hist = [];         // pile des questions vues (pour Retour)
let cur = null;        // id de la question affichée
let editing = false;   // vrai quand on modifie depuis le récapitulatif
let lastSent = 0;
let PH = [];           // photos choisies : { file, url, alt }
let AV = null;         // photo de profil : { file, url }
const MAXPH = 6;

const abroad = () => !!A.country && norm(A.country) !== "france";
const place = () => A.city || A.country || "la ville";
const YEARS = (() => { const y = new Date().getFullYear(); return [String(y + 1), String(y), String(y - 1), String(y - 2), String(y - 3), "Avant"]; })();
const dom = () => domainOf({ role: A.role, company: A.company });
const interviewed = () => (A.steps || []).some(isInterview);

/* ---------- les questions ---------- */
// Un avis sans récit n'aide personne (la moitié des 54 premiers tenaient en moins de 70 caractères) : on demande peu à la fois,
// mais du concret. `story: true` = la réponse part dans le récit, elle n'a pas sa ligne dans le récapitulatif.
const MISSIONS_MIN = 60;
const WHY = "Et pourquoi ? Une mission, une personne, un moment : ajoute un détail concret.";
const precise = (min) => (v) => (vague(v) || v.length < min ? WHY : "");
const Q = [
  { id: "company", sec: "Le stage", title: "Dans quelle entreprise ?", type: "company", req: true },
  { id: "contact", sec: "Le stage", title: "Le site de l'entreprise ?", hint: "Pour afficher son logo et le lien pour postuler. Pas d'email personnel.", type: "text", ph: "ex. entreprise.com", when: () => A.companyIsNew },
  { id: "country", sec: "Le stage", title: "Dans quel pays ?", type: "choice", req: true, opts: () => DATA.countries, other: "Un autre pays" },
  { id: "city", sec: "Le stage", title: "Dans quelle ville ?", hint: "Facultatif, mais utile pour les avis sur la ville.", type: "text", ph: "ex. Bayonne", sugg: () => DATA.cities[A.country] || [] },
  { id: "type", sec: "Le stage", title: "C'était…", type: "choice", req: true, opts: () => TYPES },
  { id: "role", sec: "Le stage", title: "Ton poste ?", type: "text", req: true, ph: "ex. Assistant marketing" },
  { id: "when", sec: "Le stage", title: "Combien de temps, et quand ?", type: "group", req: true, items: [["duration", "Durée", () => DURATIONS], ["year", "Début", () => YEARS]] },

  { id: "did", sec: "Ton quotidien", title: "Tu faisais quoi, au quotidien ?", hint: "Coche ce qui te correspond, jusqu'à 6, et ajoute ce qui manque.", type: "picks", req: true, max: 6, story: true, opts: () => tasksFor(dom()), add: "ex. préparer les commandes", check: (v) => (v.length >= 2 ? "" : "Choisis-en au moins deux, ou ajoute les tiennes.") },
  { id: "main", sec: "Ton quotidien", title: "Qu'est-ce qui te prenait le plus de temps ?", type: "choice", story: true, when: () => (A.did || []).length > 2, opts: () => A.did },
  { id: "example", sec: "Ton quotidien", title: "Raconte un truc précis que tu as fait", hint: "Un projet, un événement, un dossier.", type: "short", req: true, story: true, lead: "Par exemple,", max: 300, ph: "j'ai préparé le stand d'un salon et accueilli les visiteurs pendant deux jours", starters: ["j'ai créé", "j'ai organisé", "j'ai géré", "j'ai aidé à", "j'ai présenté"], check: (v) => (vague(v) || v.length < 25 ? "Ajoute un détail : c'était quoi, pour qui, avec quel résultat ?" : "") },
  { id: "tools", sec: "Ton quotidien", title: "Avec quels outils ?", hint: "Logiciels, applis, machines. Utile pour savoir quoi réviser avant d'y aller.", type: "picks", max: 6, story: true, opts: () => toolsFor(dom()), add: "Un autre outil" },
  { id: "day", sec: "Ton quotidien", title: "Une journée normale, ça donne quoi ?", type: "fields", story: true, items: [["day_am", "Le matin,", "j'ouvre la boutique et je prépare les commandes", 240], ["day_pm", "L'après-midi,", "je conseille les clients et je tiens la caisse", 240]] },
  { id: "hours", sec: "Ton quotidien", title: "Et tes horaires ?", type: "choice", story: true, opts: () => Object.keys(HOURS) },
  { id: "team", sec: "Ton quotidien", title: "Et l'équipe ?", type: "group", story: true, items: [["team_size", "Combien de personnes dans l'équipe ?", () => Object.keys(TEAM)], ["tutor", "La personne qui t'encadrait, tu la voyais…", () => Object.keys(TUTOR)], ["autonomy", "On te laissait de l'autonomie ?", () => Object.keys(AUTONOMY)]] },

  { id: "channel", sec: "Le recrutement", title: "Comment tu l'as trouvé ?", type: "choice", opts: () => CHANNELS },
  { id: "steps", sec: "Le recrutement", title: "Quelles étapes avant qu'on te dise oui ?", hint: "Coche tout ce qu'on t'a demandé.", type: "picks", max: 7, story: true, opts: () => Object.keys(STEPS) },
  { id: "asked", sec: "Le recrutement", title: "On t'a demandé quoi en entretien ?", hint: "C'est ce que les candidats cherchent le plus. Touche une idée pour l'ajouter.", type: "short", story: true, when: interviewed, max: 300, ph: "pourquoi cette entreprise, un exemple de travail en groupe", starters: ["pourquoi cette entreprise", "mon parcours", "mon niveau d'anglais", "mes disponibilités", "mes qualités et mes défauts", "un projet d'école"], append: true },
  { id: "response_time", sec: "Le recrutement", title: "Ils ont répondu en combien de temps ?", type: "choice", opts: () => ["Moins d'une semaine", "1 à 2 semaines", "3 à 4 semaines", "Plus d'un mois"] },

  { id: "highlights", sec: "Ton bilan", title: "Ce que ce stage t'a apporté ?", hint: "Coche jusqu'à 3 points forts. Ils s'affichent sur ton témoignage.", type: "picks", max: 3, opts: () => HIGHLIGHTS },
  { id: "learned", sec: "Ton bilan", title: "Tu sais faire quoi de plus qu'avant ?", type: "short", story: true, lead: "J'ai appris à", max: 200, ph: "parler à un client en anglais sans paniquer" },
  { id: "balance", sec: "Ton bilan", title: "Le meilleur et le moins bon ?", hint: "Remplis au moins une case. Des faits, jamais le nom de quelqu'un.", type: "fields", req: true, story: true, items: [["best", "Ce que j'ai préféré", "Les tournées chez les clients, je n'étais jamais au bureau plus de deux jours", 300], ["hard", "Ce qui m'a moins plu", "Beaucoup de saisie le premier mois", 300]], check: precise(15) },
  { id: "pay", sec: "Ton bilan", title: "Ta gratification par mois ?", type: "choice", opts: () => [...PAY, "Je préfère ne pas dire"] },
  { id: "offer", sec: "Ton bilan", title: "On t'a proposé de rester ?", hint: "Embauche ou prolongation.", type: "choice", opts: () => ["Oui", "Non", "Je préfère ne pas dire"] },
  { id: "recommend", sec: "Ton bilan", title: "Tu le recommanderais à un ami ?", hint: "Pour l'équipe Stagavis seulement : cette réponse n'est jamais affichée sur le site.", type: "choice", req: true, opts: () => ["Oui, sans hésiter", "Oui, avec des réserves", "Non"] },
  { id: "tips", sec: "Ton bilan", title: "Tes conseils au prochain ?", hint: "Remplis au moins une case. Une phrase suffit.", type: "fields", req: true, story: true, items: [["tip", "Pour décrocher la place", "Appelle directement, ils répondent peu aux mails", 280], ["know", "À savoir avant d'y aller", "il faut une voiture, il n'y a plus de bus le soir", 280]], check: precise(15) },

  { id: "city_scores", sec: "La ville", title: () => `Et ${place()}, c'était comment ?`, type: "scales", items: [["transport", "Transports"], ["cost", "Coût de la vie"], ["housing", "Facilité à se loger"], ["life", "Vie sociale, sorties"]], ends: ["Mauvais", "Excellent"], endsBy: { cost: ["Très cher", "Abordable"] } },
  { id: "living", sec: "La ville", title: "Ta vie sur place ?", type: "group", when: abroad, items: [["housing", "Logement", () => ["Fourni par l'entreprise", "Colocation", "Studio ou appartement seul", "Résidence étudiante", "Famille d'accueil", "Autre"]], ["rent", "Loyer par mois", () => ["Gratuit", "Moins de 300 €", "300 à 500 €", "500 à 800 €", "800 à 1 200 €", "Plus de 1 200 €"]], ["language", "Langue de travail", () => ["Français", "Anglais", "Espagnol", "Allemand", "Autre"]]] },
  { id: "install", sec: "La ville", title: "S'installer là-bas, ça demande quoi ?", type: "fields", when: abroad, items: [["visa", "Visa, permis, démarches", "Visa J-1 via un organisme sponsor, 6 semaines", 300], ["settle_tip", "Ton astuce pour s'installer", "Réserve deux semaines d'auberge et visite les colocations sur place", 300]] },

  { id: "photos", sec: "Toi", title: "Des photos de ton stage ?", hint: "Ton bureau, la ville, la vue… jusqu'à 6. Elles sont relues avant d'être publiées. Évite les photos où l'on reconnaît quelqu'un sans son accord.", type: "photos" },
  { id: "show_name", sec: "Toi", title: "On affiche ton prénom ?", type: "choice", req: true, opts: () => ["Oui, mon prénom", "Non, reste anonyme"] },
  { id: "author_display", sec: "Toi", title: "Ton prénom ?", type: "text", req: true, ph: "ex. Léa", when: () => A.show_name === "Oui, mon prénom" },
  { id: "avatar", sec: "Toi", title: "Une photo de profil ?", hint: "Facultatif. Elle apparaîtra à côté de ton prénom, après validation.", type: "avatar", when: () => A.show_name === "Oui, mon prénom" },
  { id: "school", sec: "Toi", title: "Ton école ?", type: "text", ph: "ex. KEDGE Bayonne", sugg: () => DATA.schools },
  { id: "level", sec: "Toi", title: "Ton niveau d'études pendant le stage ?", type: "choice", opts: () => ["Bac+1", "Bac+2", "Bac+3", "Bac+4", "Bac+5 et plus"] },
  { id: "messages_ok", sec: "Toi", title: "Les étudiants peuvent t'écrire ?", hint: "Par la messagerie de Stagavis : ils ne voient ni ton nom ni ton adresse e-mail, seulement le prénom que tu affiches (ou « anonyme »). Tu lis leurs messages dans ton espace Stagavis et tu réponds si tu veux.", type: "choice", opts: () => ["Oui, par message", "Non"] },
  // LinkedIn : seulement pour qui affiche son prénom (un lien LinkedIn sur un avis anonyme dévoilerait l'auteur).
  { id: "contact_ok", sec: "Toi", title: "Tu veux aussi montrer ton LinkedIn ?", type: "choice", when: () => A.show_name === "Oui, mon prénom", opts: () => ["Oui", "Non"] },
  { id: "linkedin", sec: "Toi", title: "Ton profil LinkedIn ?", type: "text", req: true, ph: "linkedin.com/in/ton-profil", when: () => A.show_name === "Oui, mon prénom" && A.contact_ok === "Oui", check: (v) => (/linkedin\.com\//i.test(v) ? "" : "L'adresse doit ressembler à linkedin.com/in/ton-profil.") },

  { id: "story", sec: "Vérifie", title: "Ton récit est prêt", hint: "On a mis tes réponses bout à bout, sans rien ajouter. Corrige un mot, ajoute un détail, efface ce qui ne te ressemble pas.", type: "story" },
  { id: "recap", sec: "Vérifie", title: "Tout est bon ?", type: "recap" },
];
const byId = Object.fromEntries(Q.map((q) => [q.id, q]));
const RK = { photos: "Photos", avatar: "Photo de profil", company: "Entreprise", contact: "Site", country: "Pays", city: "Ville", type: "Type", role: "Poste", duration: "Durée", year: "Début", highlights: "Points forts", pay: "Gratification", recommend: "Recommande (pas affiché)", channel: "Trouvé via", response_time: "Délai de réponse", offer: "Embauche proposée", city_scores: "Notes de la ville", housing: "Logement", rent: "Loyer", language: "Langue", visa: "Démarches", settle_tip: "Pour s'installer", show_name: "Prénom affiché", author_display: "Prénom", school: "École", level: "Niveau", messages_ok: "Messages des étudiants", contact_ok: "LinkedIn affiché", linkedin: "LinkedIn" };
const active = () => Q.filter((q) => !q.when || q.when());
const T = (v) => (typeof v === "function" ? v() : v);

/* ---------- brouillon ---------- */
function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ A, cur, hist, at: Date.now() }));
    const n = words(A);
    saved.textContent = `Brouillon enregistré sur cet appareil.${n > 11 ? ` Ton récit fait déjà ${n} mots.` : ""}`;
  } catch {}
}
function restore() {
  try {
    let d = JSON.parse(localStorage.getItem(KEY) || "null");
    if (!d) {
      // Brouillon de l'ancien questionnaire : on garde les réponses, et les textes déjà écrits rejoignent le récit tels quels.
      d = JSON.parse(localStorage.getItem(OLD_KEY) || "null");
      if (d && d.A) {
        const { missions, typical_day, recruitment, advice, tasks, ...keep } = d.A;
        d = { ...d, A: { ...keep, old: { missions, typical_day, recruitment }, tip: advice || "" }, cur: null, hist: [] };
        localStorage.setItem(KEY, JSON.stringify(d));
      }
      localStorage.removeItem(OLD_KEY);
    }
    if (!d || Date.now() - d.at > 30 * 864e5 || !d.A || !Object.keys(d.A).length) return false;
    A = d.A; hist = (d.hist || []).filter((id) => byId[id]);
    cur = byId[d.cur] ? d.cur : (active().find((q) => q.req && !filled(q)) || byId.company).id;
    saved.innerHTML = 'Brouillon retrouvé. <button class="linkbtn" type="button" data-clear>Recommencer à zéro</button>';
    return true;
  } catch { return false; }
}
root.addEventListener("click", (e) => {
  if (!e.target.closest("[data-clear]")) return;
  localStorage.removeItem(KEY); A = {}; hist = []; editing = false; saved.textContent = ""; go("company", false);
});

/* ---------- navigation ---------- */
function nextOf(id) {
  if (editing && id !== "recap") {
    // après une modification, on revient au récap, sauf si une question devenue nécessaire n'a pas de réponse
    const need = active().find((q) => q.req && !filled(q));
    return need ? need.id : "recap";
  }
  const L = active(); const i = L.findIndex((q) => q.id === id);
  return (L[i + 1] || L[L.length - 1]).id;
}
// Une question compte comme remplie : toutes les lignes d'un groupe, au moins un champ d'un écran à plusieurs champs.
const filled = (q) => (q.type === "group" ? q.items.every(([k]) => !empty(k)) : q.type === "fields" ? q.items.some(([k]) => !empty(k)) : q.type === "recap" || q.type === "story" || !empty(q.id));
const empty = (id) => A[id] == null || A[id] === "" || (Array.isArray(A[id]) && !A[id].length);
// Mesure d'audience : chaque question atteinte est comptée une fois, pour voir où l'on abandonne.
const seenQ = new Set();
function go(id, push = true) {
  if (push && cur && cur !== id) hist.push(cur);
  cur = id;
  if (push && !seenQ.has(id)) {
    seenQ.add(id);
    if (seenQ.size === 1) track("questionnaire-debut");
    track("questionnaire-question", { question: id, rang: active().findIndex((q) => q.id === id) + 1 });
  }
  render();
  save();
}
function advance() { go(nextOf(cur)); }
backBtn.addEventListener("click", () => {
  const prev = hist.pop();
  if (prev) { cur = prev; render(); save(); }
});
function progress() {
  const L = active().filter((q) => q.type !== "recap");
  const i = L.findIndex((q) => q.id === cur);
  const n = cur === "recap" ? L.length : Math.max(1, i + 1);
  bar.style.width = `${(n / L.length) * 100}%`;
  const secs = [...new Set(L.map((x) => x.sec))];
  const q = byId[cur];
  count.textContent = cur === "recap" ? "Récapitulatif" : `Étape ${secs.indexOf(q.sec) + 1} sur ${secs.length}`;
  backBtn.hidden = !hist.length;
  // Une fois commencé, le titre de la page laisse la place aux questions (téléphone).
  document.body.classList.toggle("is-quizzing", !!hist.length || cur !== "company");
}

/* ---------- rendu ---------- */
function shell(q, inner, foot = "") {
  return `<div class="qz__q" data-q="${q.id}">
    <p class="qz__sec">${esc(q.sec)}</p>
    <h2 class="qz__t" id="qz-t" tabindex="-1">${esc(T(q.title))}</h2>
    ${q.hint ? `<p class="qz__hint">${esc(q.hint)}</p>` : ""}
    ${voiceBar(q)}
    <div class="qz__a">${inner}</div>
    <p class="qz__err" role="alert" data-err></p>
    <div class="qz__foot">${foot}${editing && q.type !== "recap" ? `<button class="linkbtn" type="button" data-to-recap>Retour au récapitulatif</button>` : ""}</div>
  </div>`;
}
const skip = (q) => (q.req ? "" : `<button class="linkbtn" type="button" data-skip>Passer</button>`);
const cont = (label = "Continuer") => `<button class="btn btn--ink" type="button" data-continue>${label}</button>`;

// open = question qui vient d'arriver : en mode vocal, le micro s'ouvre.
function render(open = true) {
  stopVoice();
  const q = byId[cur];
  let html = "";
  if (q.type === "choice") {
    const opts = q.opts();
    const val = A[q.id];
    const isOther = q.other && val && !opts.includes(val);
    html = shell(q, `<div class="qz__opts${opts.length > 6 ? " qz__opts--grid" : ""}">${opts.map((o, i) => `<button class="opt" type="button" data-pick="${esc(o)}" aria-pressed="${val === o}"><span class="opt__k">${i < 9 ? i + 1 : ""}</span>${esc(o)}</button>`).join("")}${q.other ? `<button class="opt opt--other" type="button" data-other aria-pressed="${!!isOther}">${esc(q.other)}</button>` : ""}</div>
      ${q.other ? `<div class="qz__otherbox" data-otherbox ${isOther ? "" : "hidden"}><input class="qz__input" data-input aria-label="Nom du pays" list="qz-dl" value="${isOther ? esc(val) : ""}" placeholder="Nom du pays" autocomplete="off"><datalist id="qz-dl">${DATA.allCountries.map((c) => `<option value="${esc(c)}">`).join("")}</datalist>${cont()}</div>` : ""}`, skip(q));
  } else if (q.type === "text") {
    const sugg = q.sugg ? q.sugg() : [];
    html = shell(q, `<input class="qz__input" data-input aria-labelledby="qz-t" value="${esc(A[q.id] || "")}" placeholder="${esc(q.ph || "")}" autocomplete="off"${sugg.length ? ' list="qz-dl"' : ""} maxlength="160">${sugg.length ? `<datalist id="qz-dl">${sugg.map((c) => `<option value="${esc(c)}">`).join("")}</datalist>` : ""}${sugg.length && sugg.length <= 8 ? `<div class="qz__chips">${sugg.map((c) => `<button class="chip chip--btn" type="button" data-fill="${esc(c)}">${esc(c)}</button>`).join("")}</div>` : ""}`, `${skip(q)}${cont()}`);
  } else if (q.type === "short") {
    html = shell(q, `${q.lead ? `<p class="qz__lead" id="qz-l">${esc(q.lead)}</p>` : ""}<textarea class="qz__input qz__area qz__area--s" data-input data-grow aria-labelledby="qz-t${q.lead ? " qz-l" : ""}" rows="2" maxlength="${q.max}" placeholder="${esc(q.ph || "")}"${q.lead || q.append ? ' autocapitalize="none"' : ""}>${esc(A[q.id] || "")}</textarea>${q.starters ? `<div class="qz__chips"><span class="qz__chipsl">${q.append ? "Idées :" : "Pour démarrer :"}</span>${q.starters.map((s) => `<button class="chip chip--btn" type="button" data-start="${esc(s)}">${esc(s)}${q.append ? "" : "…"}</button>`).join("")}</div>` : ""}`, `${skip(q)}${cont()}`);
  } else if (q.type === "fields") {
    html = shell(q, `<div class="qz__fields">${q.items.map(([k, l, ph, max]) => `<div class="qz__field"><div class="qz__fl"><label for="f-${k}">${esc(l)}</label>${micBtn(k, l)}</div><textarea class="qz__input qz__area qz__area--s" id="f-${k}" data-f="${k}" data-grow rows="2" maxlength="${max}" placeholder="${esc(ph)}"${/,$/.test(l) ? ' autocapitalize="none"' : ""}>${esc(A[k] || "")}</textarea></div>`).join("")}</div>`, `${skip(q)}${cont()}`);
  } else if (q.type === "group") {
    html = shell(q, `<div class="qz__groups">${q.items.map(([k, l, opts]) => `<div class="qz__group" role="group" aria-labelledby="g-${k}"><p class="qz__gl" id="g-${k}">${esc(l)}</p><div class="qz__pills">${opts().map((o) => `<button class="chip chip--btn" type="button" data-g="${k}" data-v="${esc(o)}" aria-pressed="${A[k] === o}">${esc(o)}</button>`).join("")}</div></div>`).join("")}</div>`, `${skip(q)}${cont()}`);
  } else if (q.type === "picks") {
    const sel = Array.isArray(A[q.id]) ? A[q.id] : [];
    const opts = q.opts();
    const all = [...opts, ...sel.filter((s) => !opts.includes(s))];
    html = shell(q, `<div class="qz__picks" role="group" aria-labelledby="qz-t">${all.map((o) => `<button class="opt opt--multi opt--pick" type="button" data-toggle="${esc(o)}" aria-pressed="${sel.includes(o)}">${esc(o[0].toLocaleUpperCase("fr") + o.slice(1))}</button>`).join("")}</div>${q.add ? `<div class="qz__add"><input class="qz__input" data-add aria-label="Ajouter une réponse" placeholder="${esc(q.add)}" maxlength="60" autocomplete="off" autocapitalize="none"><button class="btn btn--ghost" type="button" data-addbtn>Ajouter</button></div>` : ""}<p class="qz__hint" data-multicount>${countOf(q, sel.length)}</p>`, `${skip(q)}${cont()}`);
  } else if (q.type === "scales") {
    const v = A[q.id] || {};
    html = shell(q, `<div class="scales2">${q.items.map(([k, l]) => { const ends = (q.endsBy && q.endsBy[k]) || q.ends; return `<div class="sc2" data-scale="${k}"><p class="sc2__l">${esc(l)}</p><div class="sc2__row">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-rate="${n}" aria-pressed="${+v[k] === n}" aria-label="${esc(l)} : ${n} sur 5">${n}</button>`).join("")}</div><p class="sc2__ends"><span>${ends[0]}</span><span>${ends[1]}</span></p></div>`; }).join("")}</div>`, `${skip(q)}${cont()}`);
  } else if (q.type === "company") {
    html = shell(q, `<div class="combo"><input class="qz__input" data-company aria-labelledby="qz-t" value="${esc(A.company || "")}" placeholder="Tape le nom de l'entreprise" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="combo-list" aria-autocomplete="list"><ul class="combo__list" id="combo-list" role="listbox" data-list></ul></div>`);
  } else if (q.type === "photos") {
    html = shell(q, `<div class="phs">${PH.map((p, i) => `<figure class="ph"><img src="${p.url}" alt="Photo ${i + 1}"><button type="button" class="ph__x" data-phx="${i}" aria-label="Retirer la photo ${i + 1}">×</button><input class="ph__alt" data-phalt="${i}" value="${esc(p.alt || "")}" maxlength="160" placeholder="Que montre-t-elle ? (facultatif)" aria-label="Description de la photo ${i + 1}, facultative"></figure>`).join("")}${PH.length < MAXPH ? `<label class="ph ph--add"><input type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" multiple data-files hidden><span aria-hidden="true">+</span><span>${PH.length ? "Ajouter" : "Choisir des photos"}</span></label>` : ""}</div><p class="qz__hint">${PH.length}/${MAXPH} photo${PH.length > 1 ? "s" : ""}. Elles sont réduites et leurs données de localisation retirées avant l'envoi. Une courte description aide les lecteurs et Google.</p>`, `${skip(q)}${cont()}`);
  } else if (q.type === "avatar") {
    html = shell(q, `<div class="av">${AV ? `<img class="av__img" src="${AV.url}" alt="Ta photo de profil">` : `<span class="av__img av__img--empty" aria-hidden="true">${esc((A.author_display || "?")[0].toUpperCase())}</span>`}<label class="btn btn--ghost"><input type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" data-avatar hidden>${AV ? "Changer la photo" : "Choisir une photo"}</label>${AV ? `<button class="linkbtn" type="button" data-avx>Retirer</button>` : ""}</div>`, `${skip(q)}${cont()}`);
  } else if (q.type === "story") {
    const s = finalStory(A);
    html = shell(q, `<div class="qz__fields">${BLOCKS.filter(([k]) => s[k]).map(([k, l]) => `<label class="qz__field qz__field--story"><span>${esc(l)}</span><textarea class="qz__input qz__area qz__area--s" data-s="${k}" data-grow rows="2" maxlength="${LIMITS[k]}">${esc(s[k])}</textarea></label>`).join("")}</div>`, cont("C'est bien ça"));
  } else if (q.type === "recap") {
    html = shell(q, recapUI(), "");
  }
  const old = stage.firstElementChild;
  stage.innerHTML = html;
  const node = stage.firstElementChild;
  if (!reduce && old) node.classList.add("is-in");
  progress();
  const focusEl = (voice && speaks(q) && node.querySelector(".qz__t")) || node.querySelector("[data-company]") || node.querySelector("[data-f]") || [...node.querySelectorAll("[data-input]")].find((el) => !el.closest("[hidden]")) || node.querySelector(".qz__t");
  if (focusEl) focusEl.focus({ preventScroll: true });
  if (q.type === "company") comboUpdate();
  node.querySelectorAll("[data-grow]").forEach(grow);
  if (stage.getBoundingClientRect().top < 0) root.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
  if (open && voice && speaks(q) && !filled(q)) startVoice(q.type === "fields" ? q.items[0][0] : "", true);
}
// Le champ grandit avec le texte : on voit toujours tout ce qu'on a écrit.
function grow(el) { el.style.height = "auto"; el.style.height = `${el.scrollHeight + 3}px`; }
const countOf = (q, n) => (n ? `${n}/${q.max} choisi${n > 1 ? "s" : ""}` : `Jusqu'à ${q.max} réponses`);
function err(msg) { const e = stage.querySelector("[data-err]"); if (e) e.textContent = msg; }

/* ---------- entreprise : recherche avec logos ---------- */
let hi = 0;
function comboItems() {
  const v = norm(stage.querySelector("[data-company]").value);
  const list = v ? DATA.companies.filter((c) => norm(c.n).includes(v) || norm(c.p).includes(v)).slice(0, 6) : DATA.companies.slice().sort((a, b) => b.k - a.k).slice(0, 5);
  const raw = stage.querySelector("[data-company]").value.trim();
  const exact = DATA.companies.some((c) => norm(c.n) === v);
  return [...list.map((c) => ({ ...c, known: true })), ...(raw && !exact ? [{ n: raw, add: true }] : [])];
}
function comboUpdate() {
  const ul = stage.querySelector("[data-list]");
  const input = stage.querySelector("[data-company]");
  const items = comboItems();
  hi = Math.min(hi, Math.max(0, items.length - 1));
  ul.innerHTML = items.map((c, i) => c.add
    ? `<li role="option" id="opt-${i}" aria-selected="${i === hi}" data-i="${i}" class="combo__add"><span class="combo__plus" aria-hidden="true">+</span><span><b>Ajouter « ${esc(c.n)} »</b><small>Elle n'est pas encore dans l'annuaire</small></span></li>`
    : `<li role="option" id="opt-${i}" aria-selected="${i === hi}" data-i="${i}">${c.l ? `<span class="logo logo--s"><img src="${c.l}" alt="" width="32" height="32"></span>` : `<span class="logo logo--s logo--mono" style="--mc:#16181C">${esc(c.n.replace(/^(la|le|les|l')\s+/i, "")[0].toUpperCase())}</span>`}<span><b>${esc(c.n)}</b><small>${esc(c.p)} · ${c.k} avis</small></span></li>`).join("");
  input.setAttribute("aria-expanded", String(items.length > 0));
  input.setAttribute("aria-activedescendant", items.length ? `opt-${hi}` : "");
  ul.hidden = !items.length;
}
function comboPick(i) {
  const c = comboItems()[i];
  if (!c) return;
  A.company = c.n;
  A.companyIsNew = !!c.add;
  if (!c.add) A.contact = null;
  setTimeout(advance, reduce ? 0 : 140);
}

/* ---------- récapitulatif ---------- */
const SHOW = {
  photos: () => (PH.length ? `${PH.length} photo${PH.length > 1 ? "s" : ""}` : ""),
  avatar: () => (AV ? "Oui" : ""),
  company: (v) => v + (A.companyIsNew ? " (nouvelle)" : ""),
  highlights: (v) => (Array.isArray(v) ? v.join(" · ") : ""),
  city_scores: (v) => Object.entries(v || {}).filter(([, n]) => n).map(([k, n]) => `${{ transport: "Transports", cost: "Coût de la vie", housing: "Logement", life: "Vie sociale" }[k]} ${n}/5`).join(" · "),
};
function recapUI() {
  const groups = {};
  const li = (id, k, val) => `<li><span class="rc__k">${esc(k)}</span><span class="rc__v${val ? "" : " rc__v--empty"}">${val ? esc(String(val)) : "Pas de réponse"}</span><button class="linkbtn" type="button" data-edit="${id}">Modifier</button></li>`;
  for (const q of active()) {
    if (q.story || q.type === "recap" || q.type === "story") continue;
    for (const k of q.items && q.type !== "scales" ? q.items.map((i) => i[0]) : [q.id]) {
      (groups[q.sec] ||= []).push(li(q.id, RK[k] || T(q.title), SHOW[k] ? SHOW[k](A[k]) : A[k]));
    }
  }
  const s = finalStory(A);
  const told = BLOCKS.filter(([k]) => s[k]).map(([k, l]) => `<li class="rc__long"><span class="rc__k">${esc(l)}</span><span class="rc__v">${esc(s[k])}</span></li>`);
  groups["Ton récit"] = [...told, `<li class="rc__long"><button class="linkbtn" type="button" data-edit="story">Modifier le récit</button></li>`];
  return `<div class="recap">${Object.entries(groups).map(([g, rows]) => `<section class="rc"><h3 class="lbl">${esc(g)}</h3><ul>${rows.join("")}</ul></section>`).join("")}</div>
  <label class="check check--req"><input type="checkbox" data-consent${A.consent ? " checked" : ""}><span>Cet avis respecte les <a href="/regles-de-publication" target="_blank">règles de publication</a> : il est sincère, il ne contient le nom ni les coordonnées de personne, mes photos ne montrent personne de reconnaissable sans son accord, et j'accepte que le tout soit publié après relecture. <a href="/confidentialite" target="_blank">Comment mes données sont utilisées</a></span></label>
  <input class="hp" type="text" data-hp tabindex="-1" autocomplete="off" aria-hidden="true">
  <button class="btn btn--signal btn--block qz__send" type="button" data-send>Envoyer mon avis</button>`;
}

/* ---------- répondre à voix haute ---------- */
// Le navigateur transcrit la voix (micro.mjs), voix.mjs cherche la réponse correspondante. Stagavis ne reçoit aucun son.
let voice = false;      // mode « à voix haute » : le micro s'ouvre tout seul à chaque question
let rec = null;         // écoute en cours : { stop, abort }
let pending = 0;        // passage automatique à la question suivante
const NO_VOICE = ["contact", "linkedin"]; // adresses web : impossible à dicter proprement
const speaks = (q) => canSpeak && !NO_VOICE.includes(q.id) && !["photos", "avatar", "story", "recap"].includes(q.type);
const MIC = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/></svg>';
const SAY = { company: "Dis son nom", country: "Dis le pays", when: "Par exemple : « trois mois, en 2026 »", did: "Raconte tes tâches, on coche pour toi", team: "Par exemple : « on était quatre, je voyais mon tuteur tous les jours »", tools: "Cite les outils", steps: "Par exemple : « un CV puis un entretien en visio »", city_scores: "Par exemple : « transports 4, logement 2 »", living: "Par exemple : « en colocation, 450 euros, en anglais »", pay: "Dis le montant par mois" };
const micBtn = (k, l) => (canSpeak ? `<button class="vx__mini" type="button" data-mic="${k}" aria-pressed="false" aria-label="Dicter : ${esc(l)}">${MIC}<span>Dicter</span></button>` : "");
function voiceBar(q) {
  if (!speaks(q)) return "";
  const state = `<p class="vx__said" data-heard role="status"></p>`;
  if (q.id === "company" && !voice) return `<div class="vx vx--hero"><button class="btn btn--signal vx__go" type="button" data-voice-on>${MIC}Raconter à voix haute</button>
    <p><b>Plus rapide que d'écrire.</b> Les questions s'affichent, tu parles, on remplit pour toi. Tu relis tout avant l'envoi.</p>${state}
    <p class="vx__priv">Ta voix est transcrite par ton navigateur (Google, Apple ou Microsoft). Stagavis ne l'enregistre pas. <a href="/confidentialite#voix" target="_blank">En savoir plus</a></p></div>`;
  const off = voice ? `<button class="linkbtn" type="button" data-voice-off>Arrêter le vocal</button>` : "";
  if (q.type === "fields") return `<div class="vx">${off}${state}</div>`;
  return `<div class="vx"><button class="vx__btn" type="button" data-mic="" aria-pressed="false">${MIC}<span>Répondre à voix haute</span></button>${off}${state}</div>`;
}
const heard = (t) => { const e = stage.querySelector("[data-heard]"); if (e) e.textContent = t; };
function micLook(key, on) {
  stage.querySelectorAll("[data-mic]").forEach((b) => {
    const mine = on && b.dataset.mic === key;
    b.setAttribute("aria-pressed", String(mine));
    b.querySelector("span").textContent = mine ? "Je t'écoute… touche pour finir" : b.classList.contains("vx__mini") ? "Dicter" : "Répondre à voix haute";
  });
}
function stopVoice() { if (rec) { const r = rec; rec = null; r.abort(); micLook("", false); } }
const ERR = {
  denied: "Le micro est bloqué. Autorise-le pour stagavis.fr dans les réglages du navigateur, ou réponds en touchant l'écran.",
  nomic: "Aucun micro trouvé sur cet appareil.",
  service: "Ce navigateur ne sait pas transcrire la voix. Ouvre stagavis.fr dans Chrome ou Safari, ou utilise le micro de ton clavier.",
};
// auto = ouverture sans geste (question suivante) : certains téléphones la refusent, on laisse alors le bouton sans message d'erreur.
function startVoice(key = "", auto = false) {
  stopVoice();
  const q = byId[cur];
  const box = key ? stage.querySelector(`[data-f="${key}"]`) : q.type === "short" ? stage.querySelector("[data-input]") : null;
  const ctx = { base: box ? box.value.trim() : "", picked: Array.isArray(A[q.id]) ? A[q.id].slice() : [] };
  const choice = q.type === "choice" || q.type === "company";
  const mine = rec = listen({
    long: !choice,
    onText(text, final) {
      if (rec !== mine) return;
      if (box) writeVoice(q, box, key, ctx.base, tidySpeech(command(text).text));
      else heard(`« ${text} »`);
      if (final && !box && !choice) understand(q, command(text).text, ctx);
    },
    onEnd(text, error) {
      if (rec !== mine) return;
      rec = null; micLook("", false);
      if (error) {
        if (auto && error === "denied") return;
        if (error === "denied" || error === "service") voice = false;
        err(ERR[error] || "La transcription a échoué. Réessaie, ou réponds en touchant l'écran."); return;
      }
      if (!text && mine.next) { submitStep(); return; }
      if (!text) { if (!auto) heard("Je n'ai rien entendu. Touche le micro pour réessayer."); return; }
      const { text: said, cmd } = command(text);
      if (cmd === "skip") { const s = stage.querySelector("[data-skip]"); if (s) s.click(); else err("Cette réponse est nécessaire pour continuer."); return; }
      if (box) heard("C'est écrit. Relis, corrige si besoin, ou touche le micro pour ajouter une suite.");
      else if (said && !understand(q, said, ctx, true)) { heard(`J'ai entendu « ${said} », mais je ne suis pas sûr de la réponse. Choisis-la ci-dessous ou redis-la.`); return; }
      if (cmd === "next" || mine.next) { clearTimeout(pending); submitStep(); }
    },
  });
  micLook(key, true);
  heard(SAY[q.id] || (choice ? "Dis ta réponse" : "Parle normalement, comme à un ami"));
  err("");
}
function writeVoice(q, box, key, base, said) {
  const glue = !base ? "" : /[.!?…,]$/.test(base) ? " " : ". ";
  box.value = (said ? base + glue + (glue === " " || !glue ? said : said[0].toLocaleUpperCase("fr") + said.slice(1)) : base).slice(0, box.maxLength > 0 ? box.maxLength : undefined);
  A[key || q.id] = box.value; grow(box); save();
}
// Reporte la réponse à l'écran. Renvoie false si rien n'est assez sûr.
function understand(q, said, ctx, end = false) {
  // Le temps de lire ce qui a été compris avant la question suivante ; un geste entre-temps annule.
  const later = (fn) => { if (end) { const at = cur; clearTimeout(pending); pending = setTimeout(() => { if (cur === at) fn(); }, 900); } };
  const press = (sel, k, v) => stage.querySelectorAll(sel).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset[k] === v)));
  if (q.type === "company") {
    const input = stage.querySelector("[data-company]");
    input.value = shortText("company", said, DATA.companies.map((c) => c.n)); hi = 0; comboUpdate();
    heard("Vérifie le nom, puis touche-le dans la liste.");
    return true;
  }
  if (q.type === "choice") {
    const opts = q.opts();
    const v = q.id === "country" ? oneCountry(said, [...new Set([...opts, ...DATA.allCountries])]) : one(q.id, said, opts);
    if (!v) return false;
    if (!opts.includes(v)) {
      stage.querySelector("[data-otherbox]").hidden = false; stage.querySelector("[data-otherbox] [data-input]").value = v;
      heard(`Compris : ${v}`); later(() => submitStep()); return true;
    }
    press("[data-pick]", "pick", v); heard(`Compris : ${v}`);
    later(() => { const b = [...stage.querySelectorAll("[data-pick]")].find((x) => x.dataset.pick === v); if (b) b.click(); });
    return true;
  }
  if (q.type === "text") {
    const v = shortText(q.id, said, q.sugg ? q.sugg() : []);
    stage.querySelector("[data-input]").value = v; heard("Vérifie l'orthographe, puis continue.");
    return !!v;
  }
  if (q.type === "group") {
    const got = q.items.map(([k, , opts]) => [k, one(k, said, opts())]).filter(([, v]) => v);
    for (const [k, v] of got) { A[k] = v; press(`[data-g="${k}"]`, "v", v); }
    if (!got.length) return false;
    save(); heard(`Compris : ${got.map(([, v]) => v).join(" · ")}`);
    if (filled(q)) later(() => submitStep());
    return true;
  }
  if (q.type === "scales") {
    const got = scales(said);
    if (!Object.keys(got).length) return false;
    A[q.id] = { ...(A[q.id] || {}), ...got };
    for (const [k, n] of Object.entries(got)) press(`[data-scale="${k}"] [data-rate]`, "rate", String(n));
    save(); heard("Notes cochées. Vérifie, puis continue.");
    return true;
  }
  if (q.type === "picks") {
    const { sel, extra } = many(q.id, said, q.opts());
    const add = [...sel, ...(q.add ? extra : [])];
    if (!add.length) return false;
    let all = [...new Set([...ctx.picked, ...add])];
    if (q.id === "steps") for (const s of sel) all = cleanSteps(all, s);
    const over = all.length > q.max; all = all.slice(0, q.max);
    if (all.some((x) => !q.opts().includes(x)) && !end) { setPicks(q, all.filter((x) => q.opts().includes(x))); return true; }
    if (all.some((x) => !q.opts().includes(x))) { setPicks(q, all); render(false); }
    else setPicks(q, all);
    heard(over ? `${q.max} réponses au maximum : on a gardé les premières.` : `Compris : ${add.join(", ")}. Décoche ce qui ne va pas.`);
    return true;
  }
  return false;
}
// Dès que la personne touche une réponse ou écrit, le micro se coupe : sa main a toujours le dernier mot.
stage.addEventListener("click", (e) => {
  const mic = e.target.closest("[data-mic]");
  if (e.isTrusted || mic) clearTimeout(pending);
  if (e.target.closest("[data-voice-on]")) { voice = true; track("questionnaire-vocal"); render(); if (!rec) startVoice(""); e.stopImmediatePropagation(); return; }
  if (e.target.closest("[data-voice-off]")) { voice = false; render(); e.stopImmediatePropagation(); return; }
  if (mic) {
    e.stopImmediatePropagation();
    if (rec && mic.getAttribute("aria-pressed") === "true") { rec.stop(); return; }
    track("questionnaire-micro", { question: cur }); startVoice(mic.dataset.mic); return;
  }
  // « Continuer » pendant l'écoute : on attend les derniers mots avant d'avancer.
  if (rec && e.target.closest("[data-continue]")) { e.stopImmediatePropagation(); rec.next = true; rec.stop(); return; }
  if (rec && e.target.closest("button, li, label")) stopVoice();
}, true);
stage.addEventListener("input", (e) => { if (e.isTrusted) { clearTimeout(pending); stopVoice(); } }, true);
document.addEventListener("visibilitychange", () => { if (document.hidden) stopVoice(); });

/* ---------- événements ---------- */
stage.addEventListener("click", (e) => {
  const q = byId[cur];
  const pick = e.target.closest("[data-pick]");
  if (pick) {
    stage.querySelectorAll("[data-pick]").forEach((b) => b.setAttribute("aria-pressed", String(b === pick)));
    A[q.id] = pick.dataset.pick;
    if (q.id === "country" && A.city && !(DATA.cities[A.country] || []).includes(A.city)) A.city = "";
    setTimeout(advance, reduce ? 0 : 160);
    return;
  }
  const tog = e.target.closest("[data-toggle]");
  if (tog) {
    let sel = Array.isArray(A[q.id]) ? A[q.id].slice() : [];
    const o = tog.dataset.toggle; const i = sel.indexOf(o);
    if (i >= 0) sel.splice(i, 1);
    else if (sel.length < q.max) { sel.push(o); if (q.id === "steps") sel = cleanSteps(sel, o); }
    else { err(`${q.max} réponses maximum : retires-en une pour en choisir une autre.`); return; }
    setPicks(q, sel); return;
  }
  if (e.target.closest("[data-addbtn]")) { addPick(q); return; }
  const g = e.target.closest("[data-g]");
  if (g) {
    A[g.dataset.g] = g.dataset.v;
    g.parentElement.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === g)));
    err(""); save();
    if (q.items.every(([k]) => !empty(k))) setTimeout(advance, reduce ? 0 : 260);
    return;
  }
  const st = e.target.closest("[data-start]");
  if (st) {
    const i = stage.querySelector("[data-input]"); const v = i.value.trim();
    if (q.append) { if (!norm(v).includes(norm(st.dataset.start))) i.value = v ? `${v.replace(/[,.\s]+$/, "")}, ${st.dataset.start}` : st.dataset.start; }
    else i.value = v ? v : `${st.dataset.start} `;
    A[q.id] = i.value.trim(); grow(i); save(); i.focus(); i.setSelectionRange(i.value.length, i.value.length);
    return;
  }
  if (e.target.closest("[data-other]")) { const box = stage.querySelector("[data-otherbox]"); box.hidden = false; box.querySelector("input").focus(); return; }
  const rate = e.target.closest("[data-rate]");
  if (rate) {
    const k = rate.closest("[data-scale]").dataset.scale;
    A[q.id] = { ...(A[q.id] || {}), [k]: +rate.dataset.rate };
    rate.parentElement.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === rate)));
    save();
    if (q.items.every(([kk]) => A[q.id][kk])) setTimeout(advance, reduce ? 0 : 260);
    return;
  }
  const fill = e.target.closest("[data-fill]");
  if (fill) { const i = stage.querySelector("[data-input]"); i.value = fill.dataset.fill; A[q.id] = fill.dataset.fill; setTimeout(advance, reduce ? 0 : 120); return; }
  const opt = e.target.closest(".combo__list li");
  if (opt) { comboPick(+opt.dataset.i); return; }
  if (e.target.closest("[data-skip]")) {
    if (q.type === "photos") { PH.forEach((p) => URL.revokeObjectURL(p.url)); PH = []; }
    else if (q.type === "avatar") { if (AV) URL.revokeObjectURL(AV.url); AV = null; }
    else if (q.type === "fields" || q.type === "group") q.items.forEach(([k]) => { A[k] = ""; });
    else A[q.id] = q.type === "picks" ? [] : q.type === "scales" ? {} : "";
    advance(); return;
  }
  if (e.target.closest("[data-continue]")) { submitStep(); return; }
  if (e.target.closest("[data-to-recap]")) { submitStep(true); return; }
  const ed = e.target.closest("[data-edit]");
  if (ed) { editing = true; go(ed.dataset.edit); return; }
  const phx = e.target.closest("[data-phx]");
  if (phx) { const [p] = PH.splice(+phx.dataset.phx, 1); if (p) URL.revokeObjectURL(p.url); render(); return; }
  if (e.target.closest("[data-avx]")) { if (AV) URL.revokeObjectURL(AV.url); AV = null; render(); return; }
  if (e.target.closest("[data-send]")) { send(); return; }
});
stage.addEventListener("input", (e) => {
  const q = byId[cur];
  if (e.target.matches("[data-company]")) { hi = 0; comboUpdate(); return; }
  if (e.target.matches("[data-grow]")) grow(e.target);
  if (e.target.matches("[data-f]")) { A[e.target.dataset.f] = e.target.value; err(""); save(); return; }
  if (e.target.matches("[data-s]")) {
    const k = e.target.dataset.s, from = compose(A)[k];
    A.story = { ...(A.story || {}), [k]: { text: e.target.value, from } };
    err(""); save(); return;
  }
  if (e.target.matches("[data-input]")) { err(""); if (q.type === "short") { A[q.id] = e.target.value; save(); } }
  if (e.target.matches("[data-phalt]")) { const p = PH[+e.target.dataset.phalt]; if (p) p.alt = e.target.value; return; }
  if (e.target.matches("[data-consent]")) A.consent = e.target.checked;
});
stage.addEventListener("change", (e) => {
  if (e.target.matches("[data-consent]")) { A.consent = e.target.checked; err(""); save(); return; }
  if (e.target.matches("[data-files]")) {
    const files = [...e.target.files].filter((f) => /^image\//.test(f.type) || /\.(heic|heif)$/i.test(f.name));
    const room = MAXPH - PH.length;
    for (const f of files.slice(0, room)) PH.push({ file: f, url: URL.createObjectURL(f) });
    render();
    if (files.length > room) err(`${MAXPH} photos maximum : les suivantes n'ont pas été ajoutées.`);
    return;
  }
  if (e.target.matches("[data-avatar]")) {
    const f = e.target.files[0];
    if (f) { if (AV) URL.revokeObjectURL(AV.url); AV = { file: f, url: URL.createObjectURL(f) }; render(); }
  }
});
stage.addEventListener("keydown", (e) => {
  const q = byId[cur];
  if (e.target.matches("[data-company]")) {
    const n = comboItems().length;
    if (e.key === "ArrowDown") { e.preventDefault(); hi = (hi + 1) % Math.max(1, n); comboUpdate(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); hi = (hi - 1 + n) % Math.max(1, n); comboUpdate(); }
    else if (e.key === "Enter") { e.preventDefault(); if (e.target.value.trim()) comboPick(hi); else err("Tape le nom de l'entreprise."); }
    return;
  }
  if (e.key === "Enter" && e.target.matches("[data-add]")) { e.preventDefault(); if (e.target.value.trim()) addPick(q); else submitStep(); return; }
  if (e.key === "Enter" && e.target.matches("input[data-input]")) { e.preventDefault(); submitStep(); return; }
  if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && e.target.matches("textarea")) { e.preventDefault(); submitStep(); }
});
// Chiffres du clavier : choisir directement une réponse
document.addEventListener("keydown", (e) => {
  if (!done.hidden || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
  const q = byId[cur];
  if (!/^[1-9]$/.test(e.key) || q.type !== "choice") return;
  const btns = [...stage.querySelectorAll("[data-pick]")];
  const b = btns[+e.key - 1];
  if (b) b.click();
});

function setPicks(q, sel) {
  A[q.id] = sel;
  if (q.id === "did" && !sel.includes(A.main)) A.main = "";
  err("");
  stage.querySelectorAll("[data-toggle]").forEach((b) => b.setAttribute("aria-pressed", String(sel.includes(b.dataset.toggle))));
  const c = stage.querySelector("[data-multicount]"); if (c) c.textContent = countOf(q, sel.length);
  save();
}
// Réponse ajoutée à la main : elle devient une case cochée comme les autres.
function addPick(q) {
  const box = stage.querySelector("[data-add]");
  const v = box.value.replace(/\s+/g, " ").replace(/[.,;]+$/, "").trim();
  if (!v) { box.focus(); return true; }
  const sel = Array.isArray(A[q.id]) ? A[q.id].slice() : [];
  const same = [...q.opts(), ...sel].find((o) => norm(o) === norm(v)) || v;
  if (!sel.includes(same)) {
    if (sel.length >= q.max) { err(`${q.max} réponses maximum : retires-en une pour en ajouter une autre.`); return false; }
    sel.push(same);
  }
  A[q.id] = sel; save(); render();
  return true;
}
const PERSONAL = /[\w.+-]+@[\w-]+\.\w|(?:\+\d{2}|\b0)\s?[1-9](?:[ .-]?\d{2}){4}/;
const NO_PERSONAL = "Pas d'e-mail ni de numéro de téléphone ici : l'avis est public.";

function submitStep(toRecap = false) {
  const q = byId[cur];
  // Champ « Autre pays » caché quand un pays de la liste est choisi : on l'ignore.
  const input = [...stage.querySelectorAll("[data-input]")].find((el) => !el.closest("[hidden]"));
  if (input && (q.type === "text" || q.type === "short" || q.type === "choice")) {
    const v = input.value.trim();
    if (q.req && !v) return err("Cette réponse est nécessaire pour continuer.");
    if (v && q.check) { const m = q.check(v); if (m) return err(m); }
    if (q.id !== "linkedin" && (PERSONAL.test(v) || (q.id === "contact" && /@|\+?\d[\d .-]{7,}\d/.test(v)))) return err(NO_PERSONAL);
    A[q.id] = v;
  }
  if (q.type === "picks") {
    const box = stage.querySelector("[data-add]");
    if (box && box.value.trim() && !addPick(q)) return;
    const m = q.check && q.check(A[q.id] || []); if (m) return err(m);
  }
  if (q.type === "group" && q.req && !filled(q)) return err("Une réponse par ligne pour continuer.");
  if (q.type === "fields") {
    for (const [k] of q.items) {
      const v = (A[k] || "").trim(); A[k] = v;
      const m = v && (PERSONAL.test(v) ? NO_PERSONAL : q.check ? q.check(v) : "");
      if (m) { err(m); stage.querySelector(`[data-f="${k}"]`).focus(); return; }
    }
    if (q.req && !filled(q)) return err("Remplis au moins une des deux cases.");
  }
  if (q.type === "story") {
    const s = finalStory(A);
    if (Object.values(s).some((v) => PERSONAL.test(v))) return err(NO_PERSONAL);
    if (s.missions.length < MISSIONS_MIN) return err("Le passage sur tes missions est trop court : c'est ce que les étudiants lisent en premier.");
  }
  if (toRecap) { editing = false; go("recap"); return; }
  advance();
}

/* ---------- envoi ---------- */
async function send() {
  const btn = stage.querySelector("[data-send]");
  const missing = active().find((q) => q.req && !filled(q));
  if (missing) { editing = true; go(missing.id); err("Il manque cette réponse."); return; }
  const s = finalStory(A);
  if (s.missions.length < MISSIONS_MIN) { editing = true; go("story"); err("Le passage sur tes missions est trop court : c'est ce que les étudiants lisent en premier."); return; }
  if (!A.consent) { err("Coche la case de confirmation pour envoyer."); stage.querySelector("[data-consent]").focus(); return; }
  if (stage.querySelector("[data-hp]").value) { finish(); return; }
  if (Date.now() - lastSent < 30000) { err("Patiente quelques secondes avant un nouvel envoi."); return; }
  const v = (k) => (A[k] && String(A[k]).trim()) || null;
  const pay = PAY.includes(A.pay) ? A.pay : null;
  const year = /^\d{4}$/.test(A.year || "") ? +A.year : null;
  const ab = abroad();
  const named = A.show_name === "Oui, mon prénom";
  const details = Object.fromEntries(Object.entries({
    form: "v5",
    year,
    highlights: Array.isArray(A.highlights) ? A.highlights.filter((h) => HIGHLIGHTS.includes(h)).slice(0, 3) : null,
    recommend: v("recommend"),
    typical_day: s.typical_day, team: s.team, pros: s.pros, cons: s.cons,
    response_time: v("response_time"),
    city_scores: A.city_scores && Object.keys(A.city_scores).length ? A.city_scores : null,
    housing: ab ? v("housing") : null, rent: ab ? v("rent") : null, language: ab ? v("language") : null, visa: ab ? v("visa") : null, settle_tip: ab ? v("settle_tip") : null,
    show_name: A.show_name === "Oui, mon prénom",
    level: v("level"),
    messages_ok: A.messages_ok === "Oui, par message",
    linkedin: named && A.contact_ok === "Oui" && v("linkedin") ? (/^https?:\/\//.test(A.linkedin) ? A.linkedin : "https://" + A.linkedin) : null,
    linkedin_ok: named && A.contact_ok === "Oui",
  }).filter(([, x]) => x !== null && x !== "" && !(Array.isArray(x) && !x.length)));
  const row = {
    company: v("company"), city: v("city"), country: v("country"), type: v("type"), role: v("role"), duration: v("duration"),
    rating: ratingFromRecommend(A.recommend), pay, channel: v("channel"), missions: s.missions || null, recruitment: s.recruitment || null, advice: s.advice || null,
    offer: A.offer === "Oui" || A.offer === "Non" ? A.offer : null, contact: A.companyIsNew ? v("contact") : null,
    author_display: A.show_name === "Oui, mon prénom" ? v("author_display") : null, school: v("school"),
    status: "pending", source: "site",
  };
  const auth = await authHeaders();
  const claim = signedIn() ? null : (crypto.randomUUID ? crypto.randomUUID() : `${Date.now().toString(16)}-${Math.random().toString(16).slice(2)}-${Math.random().toString(16).slice(2)}`).toLowerCase();
  if (claim) details.claim = claim;
  btn.disabled = true; btn.textContent = "Envoi…";
  let photoNote = "";
  if (PH.length || AV) {
    const id = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2)).toLowerCase();
    const ok = [];
    let failed = 0;
    for (let i = 0; i < PH.length; i++) {
      btn.textContent = `Envoi des photos (${i + 1}/${PH.length})…`;
      try {
        const path = await upload("photos-pending", `pending/${id}/${i + 1}.jpg`, await toJpeg(PH[i].file, 1600), auth);
        ok.push(path);
        const alt = (PH[i].alt || "").trim().slice(0, 160);
        if (alt) (details.photo_alts = details.photo_alts || {})[path] = alt;
      } catch { failed++; }
    }
    if (AV) { try { details.avatar_pending = await upload("photos-pending", `pending/${id}/avatar.jpg`, await toJpeg(AV.file, 480, true), auth); } catch { failed++; } }
    if (ok.length) details.pending_photos = ok;
    if (ok.length || details.avatar_pending) details.upload_id = id;
    if (failed) photoNote = failed === PH.length + (AV ? 1 : 0) ? "Tes photos n'ont pas pu être envoyées : ton avis part sans elles." : "Certaines photos n'ont pas pu être envoyées.";
    btn.textContent = "Envoi…";
  }
  try {
    try { await insert("experiences", { ...row, details }, auth); }
    // Sans `details` seulement si la base refuse cette colonne : sinon la note 3/5 serait enregistrée comme 2/5.
    catch (er) { if (er.status === 400 && /42703|PGRST204/.test(er.body || "")) await insert("experiences", row, auth); else throw er; }
    if (claim) addClaim(claim);
    lastSent = Date.now();
    track("questionnaire-envoye", { type: A.type || "", pays: A.country || "" });
    finish(photoNote);
  } catch (er) {
    console.warn(er);
    err(er.status === 429 ? "Il y a beaucoup d'envois en ce moment. Réessaie dans une heure : ton brouillon est conservé." : "L'envoi a échoué. Vérifie ta connexion et réessaie : ton brouillon est conservé.");
    btn.disabled = false; btn.textContent = "Envoyer mon avis";
  }
}
function finish(note = "") {
  try { localStorage.removeItem(KEY); } catch {}
  const n = done.querySelector("[data-photo-note]");
  if (n) { n.textContent = note; n.hidden = !note; }
  const f = done.querySelector("[data-follow]");
  const msg = A.messages_ok === "Oui, par message";
  if (f) f.innerHTML = signedIn()
    ? `<p>Ton avis est rattaché à ton compte (${esc(me().email)}) : tu verras dans ton espace quand il sera publié${msg ? ", et tu y liras les messages des étudiants qui t'écrivent (on te prévient par e-mail)" : ""}.</p><a class="btn btn--ink" href="/compte#avis">Voir mon espace</a>`
    : msg
      ? `<p><b>Dernière étape pour recevoir les messages.</b> Crée ton espace en 30 secondes, sans mot de passe : c'est là que les étudiants t'écriront, sans voir ton adresse. Tu sauras aussi quand ton avis est publié.</p><a class="btn btn--signal" href="/compte?suivre=1">Créer mon espace</a>`
      : `<p><b>Suis ton avis.</b> Crée ton espace en 30 secondes, sans mot de passe : tu sauras quand il est publié, tu pourras ajouter des photos et recevoir les offres qui te correspondent.</p><a class="btn btn--ink" href="/compte?suivre=1">Créer mon espace</a>`;
  root.hidden = true; done.hidden = false; done.focus();
  done.scrollIntoView({ block: "start" });
}

/* ---------- démarrage ---------- */
const pre = new URLSearchParams(location.search).get("entreprise");
if (!restore()) {
  cur = "company";
  if (pre) {
    const known = DATA.companies.find((c) => norm(c.n) === norm(pre));
    A.company = known ? known.n : pre.slice(0, 120);
    A.companyIsNew = !known;
    cur = nextOf("company");
    hist = ["company"];
  }
}
render();
if (signedIn()) authRpc("my_account").then((a) => { if (a && a.first_name && !A.author_display) { A.author_display = a.first_name; save(); } }).catch(() => {});
