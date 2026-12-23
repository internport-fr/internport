// Questionnaire « Partager mon avis » : une question par écran, un clic suffit, récapitulatif avant l'envoi.
import { insert, upload, toJpeg } from "./api.mjs";
import { esc, norm, slug, PAY, DURATIONS, TYPES, CHANNELS, HIGHLIGHTS, ratingFromRecommend, track } from "./shared.mjs";
import { signedIn, me, headers as authHeaders, addClaim, rpc as authRpc } from "./auth.mjs";

const root = document.querySelector("[data-quiz]");
const stage = root.querySelector("[data-stage]");
const bar = root.querySelector("[data-progress]");
const count = root.querySelector("[data-count]");
const backBtn = root.querySelector("[data-back]");
const saved = root.querySelector("[data-saved]");
const done = document.querySelector("[data-done]");
const DATA = JSON.parse(document.getElementById("quiz-data").textContent);
const KEY = "internport:avis:v3";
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
const TASK_IDEAS = ["Réunions", "Prospection", "Création de contenu", "Analyse de données", "Relation client", "Administratif", "Terrain", "Vente", "Gestion de projet", "Recherche"];

/* ---------- les questions ---------- */
// Un avis sans récit n'aide personne (15 des 54 premiers étaient vides) : les missions sont obligatoires, avec un minimum.
const MISSIONS_MIN = 60;
const Q = [
  { id: "company", sec: "Le stage", title: "Dans quelle entreprise ?", type: "company", req: true },
  { id: "contact", sec: "Le stage", title: "Le site de l'entreprise ?", hint: "Pour afficher son logo et le lien pour postuler. Pas d'email personnel.", type: "text", ph: "ex. entreprise.com", when: () => A.companyIsNew },
  { id: "country", sec: "Le stage", title: "Dans quel pays ?", type: "choice", req: true, opts: () => DATA.countries, other: "Un autre pays" },
  { id: "city", sec: "Le stage", title: "Dans quelle ville ?", hint: "Facultatif, mais utile pour les avis sur la ville.", type: "text", ph: "ex. Bayonne", sugg: () => DATA.cities[A.country] || [] },
  { id: "type", sec: "Le stage", title: "C'était…", type: "choice", req: true, opts: () => TYPES },
  { id: "role", sec: "Le stage", title: "Ton poste ?", type: "text", req: true, ph: "ex. Assistant marketing" },
  { id: "duration", sec: "Le stage", title: "Combien de temps ?", type: "choice", req: true, opts: () => DURATIONS },
  { id: "year", sec: "Le stage", title: "Il a commencé en…", hint: "Un stage récent ne raconte pas la même chose qu'un stage d'il y a trois ans.", type: "choice", req: true, opts: () => YEARS },

  { id: "highlights", sec: "Ton avis", title: "Ce que ce stage t'a apporté ?", hint: "Coche jusqu'à 3 points forts. Ils s'affichent sur ton témoignage.", type: "multi", max: 3, opts: () => HIGHLIGHTS },
  { id: "pay", sec: "Ton avis", title: "Ta gratification par mois ?", type: "choice", opts: () => [...PAY, "Je préfère ne pas dire"] },
  { id: "recommend", sec: "Ton avis", title: "Tu le recommanderais à un ami ?", hint: "Pour l'équipe Stagavis seulement : cette réponse n'est jamais affichée sur le site.", type: "choice", req: true, opts: () => ["Oui, sans hésiter", "Oui, avec des réserves", "Non"] },

  { id: "missions", sec: "Ton récit", title: "Tu faisais quoi, concrètement ?", hint: "Deux ou trois phrases suffisent. C'est ce que les étudiants lisent en premier.", type: "long", req: true, min: MISSIONS_MIN, ph: "ex. Je préparais les publications Instagram, je répondais aux clients et j'aidais sur les salons.", check: (v) => (v.length >= MISSIONS_MIN ? "" : "Ajoute une phrase ou deux : une tâche que tu faisais souvent, un outil, un exemple.") },
  { id: "tasks", sec: "Ton récit", title: "Comment se répartissait ta journée ?", hint: "Facultatif. Ajoute 2 à 4 tâches et règle le temps passé : les pourcentages s'ajustent tout seuls.", type: "tasks" },
  { id: "typical_day", sec: "Ton récit", title: "Raconte une journée type", type: "long", ph: "9 h, point d'équipe. Puis…" },
  { id: "channel", sec: "Ton récit", title: "Comment tu l'as trouvé ?", type: "choice", opts: () => CHANNELS },
  { id: "recruitment", sec: "Ton récit", title: "Comment s'est passé le recrutement ?", type: "long", ph: "Étapes, entretiens, délai de réponse" },
  { id: "advice", sec: "Ton récit", title: "Ton conseil pour décrocher ce poste ?", type: "long", ph: "Une phrase suffit" },
  { id: "offer", sec: "Ton récit", title: "On t'a proposé de rester ?", hint: "Embauche ou prolongation.", type: "choice", opts: () => ["Oui", "Non", "Je préfère ne pas dire"] },

  { id: "city_scores", sec: "La ville", title: () => `Et ${place()}, c'était comment ?`, type: "scales", items: [["transport", "Transports"], ["cost", "Coût de la vie"], ["housing", "Facilité à se loger"], ["life", "Vie sociale, sorties"]], ends: ["Mauvais", "Excellent"], endsBy: { cost: ["Très cher", "Abordable"] } },
  { id: "housing", sec: "La ville", title: "Ton logement ?", type: "choice", when: abroad, opts: () => ["Fourni par l'entreprise", "Colocation", "Studio ou appartement seul", "Résidence étudiante", "Famille d'accueil", "Autre"] },
  { id: "rent", sec: "La ville", title: "Ton loyer par mois ?", type: "choice", when: abroad, opts: () => ["Gratuit", "Moins de 300 €", "300 à 500 €", "500 à 800 €", "800 à 1 200 €", "Plus de 1 200 €"] },
  { id: "language", sec: "La ville", title: "Ta langue de travail ?", type: "choice", when: abroad, opts: () => ["Français", "Anglais", "Espagnol", "Allemand", "Autre"] },
  { id: "visa", sec: "La ville", title: "Visa, permis, démarches ?", hint: "Ce que tu as dû faire, et combien de temps ça a pris.", type: "long", when: abroad, ph: "ex. Visa J-1 via un organisme sponsor, 6 semaines" },

  { id: "photos", sec: "Tes photos", title: "Des photos de ton stage ?", hint: "Ton bureau, la ville, la vue… jusqu'à 6. Elles sont relues avant d'être publiées. Évite les photos où l'on reconnaît quelqu'un sans son accord.", type: "photos" },

  { id: "show_name", sec: "Toi", title: "On affiche ton prénom ?", type: "choice", req: true, opts: () => ["Oui, mon prénom", "Non, reste anonyme"] },
  { id: "author_display", sec: "Toi", title: "Ton prénom ?", type: "text", req: true, ph: "ex. Léa", when: () => A.show_name === "Oui, mon prénom" },
  { id: "avatar", sec: "Toi", title: "Une photo de profil ?", hint: "Facultatif. Elle apparaîtra à côté de ton prénom, après validation.", type: "avatar", when: () => A.show_name === "Oui, mon prénom" },
  { id: "school", sec: "Toi", title: "Ton école ?", type: "text", ph: "ex. KEDGE Bayonne", sugg: () => DATA.schools },
  { id: "level", sec: "Toi", title: "Ton niveau d'études pendant le stage ?", type: "choice", opts: () => ["Bac+1", "Bac+2", "Bac+3", "Bac+4", "Bac+5 et plus"] },
  { id: "messages_ok", sec: "Toi", title: "Les étudiants peuvent t'écrire ?", hint: "Par la messagerie de Stagavis : ils ne voient ni ton nom ni ton adresse e-mail, seulement le prénom que tu affiches (ou « anonyme »). Tu lis leurs messages dans ton espace Stagavis et tu réponds si tu veux.", type: "choice", opts: () => ["Oui, par message", "Non"] },
  // LinkedIn : seulement pour qui affiche son prénom (un lien LinkedIn sur un avis anonyme dévoilerait l'auteur).
  { id: "contact_ok", sec: "Toi", title: "Tu veux aussi montrer ton LinkedIn ?", type: "choice", when: () => A.show_name === "Oui, mon prénom", opts: () => ["Oui", "Non"] },
  { id: "linkedin", sec: "Toi", title: "Ton profil LinkedIn ?", type: "text", req: true, ph: "linkedin.com/in/ton-profil", when: () => A.show_name === "Oui, mon prénom" && A.contact_ok === "Oui", check: (v) => (/linkedin\.com\//i.test(v) ? "" : "L'adresse doit ressembler à linkedin.com/in/ton-profil.") },

  { id: "recap", sec: "Vérifie", title: "Tout est bon ?", type: "recap" },
];
const byId = Object.fromEntries(Q.map((q) => [q.id, q]));
const RK = { photos: "Photos", avatar: "Photo de profil", company: "Entreprise", contact: "Site", country: "Pays", city: "Ville", type: "Type", role: "Poste", duration: "Durée", year: "Début", highlights: "Points forts", pay: "Gratification", recommend: "Recommande (pas affiché)", missions: "Missions", tasks: "Journée", typical_day: "Journée type", channel: "Trouvé via", recruitment: "Recrutement", advice: "Conseil", offer: "Embauche proposée", city_scores: "Notes de la ville", housing: "Logement", rent: "Loyer", language: "Langue", visa: "Démarches", show_name: "Prénom affiché", author_display: "Prénom", school: "École", level: "Niveau", messages_ok: "Messages des étudiants", contact_ok: "LinkedIn affiché", linkedin: "LinkedIn" };
const active = () => Q.filter((q) => !q.when || q.when());
const T = (v) => (typeof v === "function" ? v() : v);

/* ---------- brouillon ---------- */
function save() {
  try { localStorage.setItem(KEY, JSON.stringify({ A, cur, hist, at: Date.now() })); saved.textContent = "Brouillon enregistré sur cet appareil."; } catch {}
}
function restore() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || "null");
    if (!d || Date.now() - d.at > 30 * 864e5 || !d.A || !Object.keys(d.A).length) return false;
    A = d.A; hist = d.hist || []; cur = byId[d.cur] ? d.cur : "company";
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
    const need = active().find((q) => q.req && q.type !== "recap" && empty(q.id));
    return need ? need.id : "recap";
  }
  const L = active(); const i = L.findIndex((q) => q.id === id);
  return (L[i + 1] || L[L.length - 1]).id;
}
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
}

/* ---------- rendu ---------- */
function shell(q, inner, foot = "") {
  return `<div class="qz__q" data-q="${q.id}">
    <p class="qz__sec">${esc(q.sec)}</p>
    <h2 class="qz__t" id="qz-t" tabindex="-1">${esc(T(q.title))}</h2>
    ${q.hint ? `<p class="qz__hint">${esc(q.hint)}</p>` : ""}
    <div class="qz__a">${inner}</div>
    <p class="qz__err" role="alert" data-err></p>
    <div class="qz__foot">${foot}${editing && q.type !== "recap" ? `<button class="linkbtn" type="button" data-to-recap>Retour au récapitulatif</button>` : ""}</div>
  </div>`;
}
const skip = (q) => (q.req ? "" : `<button class="linkbtn" type="button" data-skip>Passer</button>`);
const cont = (label = "Continuer") => `<button class="btn btn--ink" type="button" data-continue>${label}</button>`;

function render() {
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
  } else if (q.type === "long") {
    html = shell(q, `<textarea class="qz__input qz__area" data-input aria-labelledby="qz-t" rows="4" maxlength="800" placeholder="${esc(q.ph || "")}">${esc(A[q.id] || "")}</textarea>`, `${skip(q)}${cont()}`);
  } else if (q.type === "multi") {
    const sel = Array.isArray(A[q.id]) ? A[q.id] : [];
    html = shell(q, `<div class="qz__opts qz__opts--grid" role="group" aria-labelledby="qz-t">${q.opts().map((o) => `<button class="opt opt--multi" type="button" data-toggle="${esc(o)}" aria-pressed="${sel.includes(o)}">${esc(o)}</button>`).join("")}</div><p class="qz__hint" data-multicount>${sel.length}/${q.max} choisi${sel.length > 1 ? "s" : ""}</p>`, `${skip(q)}${cont()}`);
  } else if (q.type === "scales") {
    const v = A[q.id] || {};
    html = shell(q, `<div class="scales2">${q.items.map(([k, l]) => { const ends = (q.endsBy && q.endsBy[k]) || q.ends; return `<div class="sc2" data-scale="${k}"><p class="sc2__l">${esc(l)}</p><div class="sc2__row">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-rate="${n}" aria-pressed="${+v[k] === n}" aria-label="${esc(l)} : ${n} sur 5">${n}</button>`).join("")}</div><p class="sc2__ends"><span>${ends[0]}</span><span>${ends[1]}</span></p></div>`; }).join("")}</div>`, `${skip(q)}${cont()}`);
  } else if (q.type === "tasks") {
    html = shell(q, tasksUI(), `${skip(q)}${cont()}`);
  } else if (q.type === "company") {
    html = shell(q, `<div class="combo"><input class="qz__input" data-company aria-labelledby="qz-t" value="${esc(A.company || "")}" placeholder="Tape le nom de l'entreprise" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="combo-list" aria-autocomplete="list"><ul class="combo__list" id="combo-list" role="listbox" data-list></ul></div>`);
  } else if (q.type === "photos") {
    html = shell(q, `<div class="phs">${PH.map((p, i) => `<figure class="ph"><img src="${p.url}" alt="Photo ${i + 1}"><button type="button" class="ph__x" data-phx="${i}" aria-label="Retirer la photo ${i + 1}">×</button><input class="ph__alt" data-phalt="${i}" value="${esc(p.alt || "")}" maxlength="160" placeholder="Que montre-t-elle ? (facultatif)" aria-label="Description de la photo ${i + 1}, facultative"></figure>`).join("")}${PH.length < MAXPH ? `<label class="ph ph--add"><input type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" multiple data-files hidden><span aria-hidden="true">+</span><span>${PH.length ? "Ajouter" : "Choisir des photos"}</span></label>` : ""}</div><p class="qz__hint">${PH.length}/${MAXPH} photo${PH.length > 1 ? "s" : ""}. Elles sont réduites et leurs données de localisation retirées avant l'envoi. Une courte description aide les lecteurs et Google.</p>`, `${skip(q)}${cont()}`);
  } else if (q.type === "avatar") {
    html = shell(q, `<div class="av">${AV ? `<img class="av__img" src="${AV.url}" alt="Ta photo de profil">` : `<span class="av__img av__img--empty" aria-hidden="true">${esc((A.author_display || "?")[0].toUpperCase())}</span>`}<label class="btn btn--ghost"><input type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" data-avatar hidden>${AV ? "Changer la photo" : "Choisir une photo"}</label>${AV ? `<button class="linkbtn" type="button" data-avx>Retirer</button>` : ""}</div>`, `${skip(q)}${cont()}`);
  } else if (q.type === "recap") {
    html = shell(q, recapUI(), "");
  }
  const old = stage.firstElementChild;
  stage.innerHTML = html;
  const node = stage.firstElementChild;
  if (!reduce && old) node.classList.add("is-in");
  progress();
  const focusEl = node.querySelector("[data-company]") || [...node.querySelectorAll("[data-input]")].find((el) => !el.closest("[hidden]")) || node.querySelector(".qz__t");
  if (focusEl) focusEl.focus({ preventScroll: true });
  if (q.type === "company") comboUpdate();
  if (q.type === "tasks") tasksUpdate();
  if (stage.getBoundingClientRect().top < 0) root.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
}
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

/* ---------- répartition de la journée ---------- */
const COLORS = ["#FF5B22", "#16181C", "#2449B3", "#0E7A53"];
function tasksUI() {
  const t = A.tasks && A.tasks.length ? A.tasks : [{ label: "", pct: 50 }, { label: "", pct: 50 }];
  A.tasks = t;
  return `<div class="tasks">
    <div class="split split--big" data-split></div>
    <div class="tasks__rows" data-rows>${t.map((r, i) => `<div class="trow" data-row="${i}"><span class="trow__c" style="background:${COLORS[i]}"></span><input class="qz__input trow__l" data-tl="${i}" aria-label="Tâche ${i + 1}" value="${esc(r.label)}" placeholder="Tâche ${i + 1}" maxlength="40"><input class="trow__r" type="range" min="0" max="100" step="5" value="${r.pct}" data-tp="${i}" aria-label="Temps passé, tâche ${i + 1}"><b class="trow__v" data-tv="${i}"></b>${t.length > 1 ? `<button class="trow__x" type="button" data-tx="${i}" aria-label="Retirer la tâche ${i + 1}">×</button>` : ""}</div>`).join("")}</div>
    ${t.length < 4 ? `<button class="linkbtn" type="button" data-tadd>+ Ajouter une tâche</button>` : ""}
    <div class="qz__chips"><span class="qz__chipsl">Idées :</span>${TASK_IDEAS.map((x) => `<button class="chip chip--btn" type="button" data-tidea="${esc(x)}">${esc(x)}</button>`).join("")}</div>
  </div>`;
}
function tasksUpdate() {
  const t = A.tasks || [];
  const tot = t.reduce((a, r) => a + +r.pct, 0) || 1;
  const sp = stage.querySelector("[data-split]");
  if (sp) sp.innerHTML = t.map((r, i) => `<i style="flex:${+r.pct || 0.0001};background:${COLORS[i]}"></i>`).join("");
  t.forEach((r, i) => { const el = stage.querySelector(`[data-tv="${i}"]`); if (el) el.textContent = `${Math.round((+r.pct / tot) * 100)} %`; });
}

/* ---------- récapitulatif ---------- */
const SHOW = {
  photos: () => (PH.length ? `${PH.length} photo${PH.length > 1 ? "s" : ""}` : ""),
  avatar: () => (AV ? "Oui" : ""),
  company: (v) => v + (A.companyIsNew ? " (nouvelle)" : ""),
  highlights: (v) => (Array.isArray(v) ? v.join(" · ") : ""),
  city_scores: (v) => Object.entries(v || {}).filter(([, n]) => n).map(([k, n]) => `${{ transport: "Transports", cost: "Coût de la vie", housing: "Logement", life: "Vie sociale" }[k]} ${n}/5`).join(" · "),
  tasks: (v) => { const t = (v || []).filter((r) => r.label && +r.pct > 0); const tot = t.reduce((a, r) => a + +r.pct, 0) || 1; return t.map((r) => `${r.label} ${Math.round((+r.pct / tot) * 100)} %`).join(" · "); },
};
function recapUI() {
  const groups = {};
  for (const q of active()) {
    if (q.type === "recap") continue;
    const raw = A[q.id];
    const val = SHOW[q.id] ? SHOW[q.id](raw) : raw;
    (groups[q.sec] ||= []).push(`<li><span class="rc__k">${esc(RK[q.id] || T(q.title))}</span><span class="rc__v${val ? "" : " rc__v--empty"}">${val ? esc(String(val)) : "Pas de réponse"}</span><button class="linkbtn" type="button" data-edit="${q.id}">Modifier</button></li>`);
  }
  return `<div class="recap">${Object.entries(groups).map(([g, li]) => `<section class="rc"><h3 class="lbl">${esc(g)}</h3><ul>${li.join("")}</ul></section>`).join("")}</div>
  <label class="check check--req"><input type="checkbox" data-consent${A.consent ? " checked" : ""}><span>Cet avis respecte les <a href="/regles-de-publication" target="_blank">règles de publication</a> : il est sincère, il ne contient le nom ni les coordonnées de personne, mes photos ne montrent personne de reconnaissable sans son accord, et j'accepte que le tout soit publié après relecture. <a href="/confidentialite" target="_blank">Comment mes données sont utilisées</a></span></label>
  <input class="hp" type="text" data-hp tabindex="-1" autocomplete="off" aria-hidden="true">
  <button class="btn btn--signal btn--block qz__send" type="button" data-send>Envoyer mon avis</button>`;
}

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
    const sel = Array.isArray(A[q.id]) ? A[q.id].slice() : [];
    const o = tog.dataset.toggle; const i = sel.indexOf(o);
    if (i >= 0) sel.splice(i, 1); else if (sel.length < q.max) sel.push(o); else { err(`${q.max} points forts maximum : retire-en un pour en choisir un autre.`); return; }
    err(""); A[q.id] = sel; tog.setAttribute("aria-pressed", String(i < 0));
    const c = stage.querySelector("[data-multicount]"); if (c) c.textContent = `${sel.length}/${q.max} choisi${sel.length > 1 ? "s" : ""}`;
    save(); return;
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
    else if (q.type !== "choice") A[q.id] = q.type === "tasks" || q.type === "multi" ? [] : q.type === "scales" ? {} : "";
    advance(); return;
  }
  if (e.target.closest("[data-continue]")) { submitStep(); return; }
  if (e.target.closest("[data-to-recap]")) { submitStep(true); return; }
  const ed = e.target.closest("[data-edit]");
  if (ed) { editing = true; go(ed.dataset.edit); return; }
  if (e.target.closest("[data-tadd]")) { A.tasks.push({ label: "", pct: 25 }); render(); return; }
  const tx = e.target.closest("[data-tx]");
  if (tx) { A.tasks.splice(+tx.dataset.tx, 1); render(); return; }
  const idea = e.target.closest("[data-tidea]");
  if (idea) {
    let i = A.tasks.findIndex((r) => !r.label);
    if (i < 0 && A.tasks.length < 4) { A.tasks.push({ label: "", pct: 25 }); i = A.tasks.length - 1; }
    if (i >= 0) { A.tasks[i].label = idea.dataset.tidea; render(); }
    return;
  }
  const phx = e.target.closest("[data-phx]");
  if (phx) { const [p] = PH.splice(+phx.dataset.phx, 1); if (p) URL.revokeObjectURL(p.url); render(); return; }
  if (e.target.closest("[data-avx]")) { if (AV) URL.revokeObjectURL(AV.url); AV = null; render(); return; }
  if (e.target.closest("[data-send]")) { send(); return; }
});
stage.addEventListener("input", (e) => {
  const q = byId[cur];
  if (e.target.matches("[data-company]")) { hi = 0; comboUpdate(); return; }
  if (e.target.matches("[data-tl]")) { A.tasks[+e.target.dataset.tl].label = e.target.value; save(); return; }
  if (e.target.matches("[data-tp]")) { A.tasks[+e.target.dataset.tp].pct = +e.target.value; tasksUpdate(); save(); return; }
  if (e.target.matches("[data-input]")) { err(""); }
  if (e.target.matches("[data-phalt]")) { const p = PH[+e.target.dataset.phalt]; if (p) p.alt = e.target.value; return; }
  if (e.target.matches("[data-consent]")) A.consent = e.target.checked;
});
stage.addEventListener("change", (e) => {
  if (e.target.matches("[data-consent]")) { A.consent = e.target.checked; save(); return; }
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

function submitStep(toRecap = false) {
  const q = byId[cur];
  // Champ « Autre pays » caché quand un pays de la liste est choisi : on l'ignore.
  const input = [...stage.querySelectorAll("[data-input]")].find((el) => !el.closest("[hidden]"));
  if (input && (q.type === "text" || q.type === "long" || q.type === "choice")) {
    const v = input.value.trim();
    if (q.req && !v) return err("Cette réponse est nécessaire pour continuer.");
    if (v && q.check) { const m = q.check(v); if (m) return err(m); }
    if (q.id === "contact" && /@|\+?\d[\d .-]{7,}\d/.test(v)) return err("Pas d'email ni de numéro de téléphone ici.");
    A[q.id] = v;
  }
  if (q.type === "tasks") A.tasks = (A.tasks || []).filter((r) => r.label.trim());
  if (toRecap) { editing = false; go("recap"); return; }
  advance();
}

/* ---------- envoi ---------- */
async function send() {
  const btn = stage.querySelector("[data-send]");
  const missing = active().find((q) => q.req && q.type !== "recap" && empty(q.id));
  if (missing) { editing = true; go(missing.id); err("Il manque cette réponse."); return; }
  if (!A.consent) { err("Coche la case de confirmation pour envoyer."); stage.querySelector("[data-consent]").focus(); return; }
  if (stage.querySelector("[data-hp]").value) { finish(); return; }
  if (Date.now() - lastSent < 30000) { err("Patiente quelques secondes avant un nouvel envoi."); return; }
  const v = (k) => (A[k] && String(A[k]).trim()) || null;
  const pay = PAY.includes(A.pay) ? A.pay : null;
  const year = /^\d{4}$/.test(A.year || "") ? +A.year : null;
  const ab = abroad();
  const named = A.show_name === "Oui, mon prénom";
  const details = Object.fromEntries(Object.entries({
    form: "v4",
    year,
    highlights: Array.isArray(A.highlights) ? A.highlights.filter((h) => HIGHLIGHTS.includes(h)).slice(0, 3) : null,
    recommend: v("recommend"),
    tasks: (A.tasks || []).filter((r) => r.label && +r.pct > 0).map((r) => ({ label: r.label.trim().slice(0, 40), pct: +r.pct })),
    typical_day: v("typical_day"),
    city_scores: A.city_scores && Object.keys(A.city_scores).length ? A.city_scores : null,
    housing: ab ? v("housing") : null, rent: ab ? v("rent") : null, language: ab ? v("language") : null, visa: ab ? v("visa") : null,
    show_name: A.show_name === "Oui, mon prénom",
    level: v("level"),
    messages_ok: A.messages_ok === "Oui, par message",
    linkedin: named && A.contact_ok === "Oui" && v("linkedin") ? (/^https?:\/\//.test(A.linkedin) ? A.linkedin : "https://" + A.linkedin) : null,
    linkedin_ok: named && A.contact_ok === "Oui",
  }).filter(([, x]) => x !== null && x !== "" && !(Array.isArray(x) && !x.length)));
  const row = {
    company: v("company"), city: v("city"), country: v("country"), type: v("type"), role: v("role"), duration: v("duration"),
    rating: ratingFromRecommend(A.recommend), pay, channel: v("channel"), missions: v("missions"), recruitment: v("recruitment"), advice: v("advice"),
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
    err("L'envoi a échoué. Vérifie ta connexion et réessaie : ton brouillon est conservé.");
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
