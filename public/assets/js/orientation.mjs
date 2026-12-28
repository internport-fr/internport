// Test « Quel stage choisir ? » : enchaînement des questions et résultat. Rien n'est envoyé : tout se calcule ici.
import { esc, plural, track } from "./shared.mjs";
import { QUESTIONS, METIERS, DESTS, OIC, steps, nextStep, answered, optOf, NIVEAUX, pro, rankJobs, nearJobs, rankDests, encode, decode, none, questionHTML } from "./orientation-data.mjs";

const root = document.querySelector("[data-oq]");
const stage = root.querySelector("[data-stage]");
const bar = root.querySelector("[data-bar]");
const prog = bar.querySelector(".oq-prog");
const B = JSON.parse(document.getElementById("oq-data").textContent);
const paysOk = B.pays.map((p) => p.slug);
const read = () => decode(location.hash, { pays: paysOk });
const nb = (s) => esc(s).replace(/ ([:;?!»])/g, "&nbsp;$1");

let r = read();
let cur = null;      // question affichée, null sur le résultat
let edit = false;    // on corrige une réponse depuis le résultat
let busy = false;
const refus = new Set(); // métiers écartés avec « Pas pour moi »
let shown = 3;

/* ---------- navigation ---------- */
function go(q, { push = true, focus = true } = {}) {
  r = decode(encode(r), { pays: paysOk }); // retire les réponses d'un parcours abandonné
  cur = q;
  const h = encode(r);
  const url = location.pathname + location.search + (h ? "#" + h : "");
  history[push ? "pushState" : "replaceState"]({ q: q ? q.id : "fin" }, "", url);
  draw(focus);
}
window.addEventListener("popstate", (e) => {
  r = read(); edit = false;
  const id = e.state && e.state.q;
  cur = id && id !== "fin" ? steps(r).find((q) => q.id === id) || nextStep(r) : nextStep(r);
  draw(true);
});
function draw(focus) {
  const L = steps(r);
  const i = cur ? L.indexOf(cur) : L.length;
  const started = i > 0;
  root.classList.toggle("is-on", started);
  root.classList.toggle("is-done", !cur);
  bar.hidden = !started;
  // Tant qu'on ne sait pas si le métier est connu, on compte le parcours le plus long : le total ne peut que baisser.
  const total = steps({ ...r, smetier: r.smetier || "non" }).length;
  const pc = cur ? Math.round((i / total) * 100) : 100;
  prog.setAttribute("aria-valuenow", String(pc));
  prog.firstElementChild.style.transform = `scaleX(${pc / 100})`;
  if (cur) {
    stage.innerHTML = questionHTML(cur, r, { n: i + 1, total: i > 1 || (i && r.p !== "etranger" && r.p !== "eleve") ? total : 0, pays: B.pays }) + (cur.type === "rang" || cur.type === "plusieurs" ? `<div class="oq-go"><button class="btn btn--signal" type="button" data-next>Continuer</button>${cur.vide ? `<button class="btn btn--ghost" type="button" data-none>${cur.vide}</button>` : ""}</div>` : "");
    marks();
  } else stage.innerHTML = result();
  stage.classList.remove("is-in"); void stage.offsetWidth; stage.classList.add("is-in");
  if (!focus) return;
  if (root.getBoundingClientRect().top < 0 || started) window.scrollTo({ top: Math.max(0, root.getBoundingClientRect().top + scrollY - 76), behavior: "instant" });
  const t = stage.querySelector("[tabindex='-1']");
  if (t) t.focus({ preventScroll: true });
}
function advance() {
  const L = steps(r);
  const q = edit ? nextStep(r) : L.slice(L.indexOf(cur) + 1)[0] || nextStep(r);
  if (!q) { edit = false; refus.clear(); shown = 3; track("test-orientation", { parcours: r.p }); }
  go(q || null);
}

/* ---------- réponses ---------- */
function marks() {
  const v = r[cur.id];
  if (cur.type !== "rang" && cur.type !== "plusieurs") return;
  const L = Array.isArray(v) ? v : [];
  stage.querySelectorAll("[data-o]").forEach((b) => {
    const k = L.indexOf(b.dataset.o);
    b.setAttribute("aria-pressed", String(k >= 0));
    b.disabled = k < 0 && L.length >= cur.max;
    const n = b.querySelector(".oq-n");
    if (n) n.textContent = k < 0 ? "" : cur.type === "rang" ? String(k + 1) : "✓";
    if (cur.type === "rang") b.setAttribute("aria-label", b.querySelector("b").textContent + (k < 0 ? "" : `, choix numéro ${k + 1}`));
  });
  stage.querySelector("[data-next]").disabled = !L.length;
}
stage.addEventListener("click", (e) => {
  const t = (s) => e.target.closest(s);
  const o = t("[data-o]");
  if (o && cur && !busy) {
    const v = o.dataset.o;
    if (cur.type === "rang" || cur.type === "plusieurs") {
      let L = Array.isArray(r[cur.id]) ? [...r[cur.id]] : [];
      if (L.includes(v)) L = L.filter((a) => a !== v);
      else if (L.length < cur.max) L.push(v);
      if (L.length) r[cur.id] = L; else delete r[cur.id];
      marks();
    } else {
      r[cur.id] = v;
      stage.querySelectorAll("[data-o]").forEach((b) => b.setAttribute("aria-pressed", String(b === o)));
      busy = true;
      setTimeout(() => { busy = false; advance(); }, 170); // le temps de voir son choix
    }
    return;
  }
  if (t("[data-next]")) return advance();
  if (t("[data-none]")) { r[cur.id] = none(); return advance(); }
  const ed = t("[data-edit]");
  if (ed) { edit = true; return go(QUESTIONS.find((q) => q.id === ed.dataset.edit)); }
  const no = t("[data-refus]");
  if (no) { refus.add(no.dataset.refus); const y = scrollY; stage.innerHTML = result(); window.scrollTo({ top: y, behavior: "instant" }); const f = stage.querySelector("[data-jobs-h]"); f.focus({ preventScroll: true }); return; }
  if (t("[data-plus]")) { const n = shown; shown += 3; stage.querySelector("[data-jobs]").innerHTML = jobsHTML(); const f = stage.querySelectorAll(".oq-job")[n]; if (f) { f.tabIndex = -1; f.focus(); } return; }
  const cp = t("[data-lien]");
  if (cp) navigator.clipboard.writeText(location.href).then(() => { cp.textContent = "Lien copié"; }, () => { cp.textContent = "Copie l'adresse de la page"; });
});
bar.addEventListener("click", (e) => {
  if (busy) return;
  if (e.target.closest("[data-restart]")) { r = {}; edit = false; refus.clear(); return go(QUESTIONS[0]); }
  if (e.target.closest("[data-back]")) {
    const L = steps(r);
    const i = cur ? L.indexOf(cur) : L.length;
    if (edit && answered(cur, r)) { edit = false; return go(nextStep(r)); }
    edit = false;
    if (i > 0) go(L[i - 1]);
  }
});

/* ---------- résultat ---------- */
const jobKnown = () => (r.p !== "eleve" && r.smetier === "oui" && r.metier !== "autre" ? METIERS.find((m) => m.id === r.metier) : null);
const avisDe = (id) => B.avis[id] || [];
function jobs() {
  const k = jobKnown();
  return (k ? nearJobs(k.id, r) : rankJobs(r)).filter((j) => !refus.has(j.m.id));
}
function dests() {
  if (r.p === "etranger" && r.spays === "oui") return [{ slug: r.pays, d: DESTS[r.pays] || null, why: [], connu: true }];
  if (r.p !== "etranger" && r.p !== "hesite") return [];
  const k = jobKnown();
  const top = k ? [k] : jobs().slice(0, 3).map((j) => j.m);
  return rankDests(r, ["france", ...paysOk], (s) => top.reduce((n, m, i) => n + (avisDe(m.id).some((a) => a.p === s) ? (i ? .4 : 1.2) : 0), 0)).slice(0, 3);
}
const paysDe = (s) => (s === "france" ? { slug: s, nom: "France", iso: "FRA", photo: "france", n: B.france.n } : B.pays.find((p) => p.slug === s));
const destHref = (s) => (s === "france" ? "/france" : `/destinations/${s}`);

// Zone de /offres qui correspond au parcours ("" : toutes).
function zones() {
  if (r.p === "etranger") return ["Étranger"];
  if (r.p === "france") { const g = B.regions[r.region]; return g && g.zone ? [g.zone] : ["Pays basque & Landes", "Béarn & Bigorre", "Bordeaux & Nouvelle-Aquitaine"]; }
  return ["Pays basque & Landes", "Béarn & Bigorre", "Bordeaux & Nouvelle-Aquitaine", "Étranger"];
}
function offersLink(m) {
  const c = m.dom && B.offres[m.dom];
  if (!c) return "";
  const Z = zones();
  const n = Z.reduce((a, z) => a + (c[z] || 0), 0);
  if (!n) return "";
  // Une seule zone filtrable à la fois sur /offres : sinon on annonce le total du domaine, celui que la page affichera.
  const one = Z.length === 1;
  const total = one ? n : Object.values(c).reduce((a, b) => a + b, 0);
  return `<a class="tlink" href="/offres?${one ? `zone=${encodeURIComponent(Z[0])}&` : ""}domaine=${encodeURIComponent(m.dom)}">${plural(total, "offre", "offres")} en ${esc(m.dom.toLowerCase())}</a>`;
}
function reviews(m, ds) {
  const pref = r.p === "france" ? ["france"] : ds.map((d) => d.slug);
  return [...avisDe(m.id)].sort((a, b) => pref.includes(b.p) - pref.includes(a.p)).slice(0, 2);
}
// Une réponse, plusieurs pistes : les métiers voisins du premier, sans ceux déjà affichés.
const voisins = (m, vus) => nearJobs(m.id, r).map((j) => j.m).filter((x) => !refus.has(x.id) && !vus.includes(x.id)).slice(0, 4);
const chips = (L, t = "Ce qui colle avec toi") => (L.length ? `<div class="oq-why"><p class="lbl">${t}</p><ul>${L.map((w) => `<li>${esc(w)}</li>`).join("")}</ul></div>` : "");
function jobCard(j, i, ds, { known = false, vus = [] } = {}) {
  const m = j.m;
  const A = r.p === "eleve" ? [] : reviews(m, ds);
  const inner = r.p === "eleve"
    ? `<div class="oq-ou"><p class="lbl">Où demander</p><ul>${m.ou.map((o) => `<li>${esc(o)}</li>`).join("")}</ul></div><p class="oq-ask"><span class="lbl">À demander sur place</span>${nb(`« ${m.q} »`)}</p>`
    : `${A.length ? `<div class="oq-ou"><p class="lbl">Des étudiants l'ont fait</p><ul>${A.map((a) => `<li><a href="${a.h}">${esc(a.r)}<small>${esc(a.e)}, ${esc(a.v)}</small></a></li>`).join("")}</ul></div>` : `<p class="oq-none">Personne n'a encore raconté ce métier ici.</p>`}
       <p class="oq-ask"><span class="lbl">À taper dans une recherche d'offres</span>${m.mots.map(esc).join(" · ")}</p>${offersLink(m)}`;
  const F = (B.fiches || {})[m.id] || [];
  const V = i === 0 && !known ? voisins(m, vus) : [];
  return `<li class="oq-job${i === 0 ? " oq-job--1" : ""}"><div class="oq-job__h"><span class="oq-job__ic">${OIC[m.ic]}</span><div><h3>${esc(m.nom)}</h3><p>${nb(m.quoi)}</p></div></div>
    ${known ? "" : chips(j.why, jobKnown() ? "En commun" : undefined)}${inner}${F.length ? `<p class="oq-ask"><span class="lbl">Fiche métier</span>${F.map((f) => `<a class="tlink" href="${esc(f.h)}">${esc(f.n)}</a>`).join(" ")}</p>` : ""}${V.length ? `<p class="oq-ask oq-vois"><span class="lbl">Dans le même esprit</span>${V.map((x) => esc(x.nom)).join(" · ")}</p>` : ""}
    ${known ? "" : `<button class="linkbtn oq-no" type="button" data-refus="${m.id}">Pas pour moi<span class="sr"> : ${esc(m.nom)}</span></button>`}</li>`;
}
function jobsHTML() {
  const L = jobs(), ds = dests(), k = jobKnown();
  if (!L.length) return `<h2 class="h2 h2--s" tabindex="-1" data-jobs-h>Tu as tout écarté</h2><p>Reviens sur tes réponses : change ce que tu aimes ou ce que tu refuses.</p>`;
  return `<h2 class="h2 h2--s" tabindex="-1" data-jobs-h>${k ? "Et si tu élargissais ?" : "Tes métiers, dans l'ordre"}</h2>
  <ol class="oq-jobs">${L.slice(0, shown).map((j, i) => jobCard(j, k ? 1 : i, ds, { vus: L.slice(0, shown).map((x) => x.m.id) })).join("")}</ol>
  ${r.p === "eleve" ? `<p class="oq-aide">Certains lieux fixent un âge minimum, surtout dans la santé, la sécurité et les ateliers. Demande-le dès le premier contact.${pro(r) ? " Ton lycée ou ton collège doit aussi valider le lieu." : ""}</p>` : ""}
  ${L.length > shown && shown < 9 ? `<button class="btn btn--ghost" type="button" data-plus>Voir d'autres métiers</button>` : ""}`;
}
function destHTML(ds) {
  if (!ds.length) return "";
  const card = (x, i) => {
    const p = paysDe(x.slug);
    return `<li class="oq-dest"><a class="oq-dest__img" href="${destHref(p.slug)}" tabindex="-1" aria-hidden="true">${p.photo ? `<img src="/assets/img/photos/${p.photo}-640.webp" alt="" width="640" height="427" decoding="async">` : ""}<i class="mono">${esc(p.iso)}</i></a>
      <div><h3>${x.connu ? "" : `${i + 1}. `}${esc(p.nom)}</h3>${x.why.length ? `<ul class="oq-dest__w">${x.why.map((w) => `<li><b>${esc(optOf("envies", w[0])[1])}</b> ${nb(w[1])}</li>`).join("")}</ul>` : ""}
      ${x.d ? `<p class="oq-dest__s"><span class="lbl">À savoir</span>${nb(x.d.savoir)}</p>` : ""}
      <a class="tlink" href="${destHref(p.slug)}">${p.n > 1 ? `Lire les ${p.n} témoignages` : "Lire le témoignage"}</a></div></li>`;
  };
  return `<section class="oq-sec"><h2 class="h2 h2--s">${ds[0].connu ? "Ta destination" : "Tes destinations, dans l'ordre"}</h2><ol class="oq-dests">${ds.map(card).join("")}</ol></section>`;
}
function regionHTML() {
  if (r.p !== "france") return "";
  const g = B.regions[r.region];
  return `<section class="oq-sec"><h2 class="h2 h2--s">Où chercher</h2><p class="oq-reg">${g
    ? `<a class="btn btn--ink" href="${g.path}">Stages ${esc(g.dans)}</a><span>${plural(g.n, "témoignage", "témoignages")}, les entreprises et les offres du coin.</span>`
    : `<a class="btn btn--ink" href="/france">Stages en France</a><span>${plural(B.france.n, "témoignage", "témoignages")}. Le Sud-Ouest est mieux couvert que le reste du pays pour l'instant.</span>`}</p></section>`;
}
function nextHTML(ds) {
  const abroad = r.p === "etranger" || (r.p === "hesite" && ds[0] && ds[0].slug !== "france");
  const L = r.p === "eleve"
    ? r.niveau === "2pro"
      ? [["https://www.onisep.fr/formation/apres-la-3-la-voie-professionnelle/les-stages-en-lycee-professionnel", "Les stages en lycée professionnel", "Durée, allocation, bureau des entreprises : la page de l'Onisep"], ["/guides/lettre-motivation-stage-3e-seconde", "La lettre et le mail", "Des modèles à adapter"], ["/guides/preparer-entretien-stage", "L'entretien", "Les questions qu'on te posera"]]
      : [[r.niveau === "2de" ? "/guides/stage-de-seconde" : "/guides/stage-de-3e", `Le guide du stage de ${r.niveau === "2de" ? "seconde" : "3e"}`, "Les règles, les dates, quoi dire"], ["/guides/lettre-motivation-stage-3e-seconde", "La lettre et le mail", "Des modèles à adapter"], ["https://1eleve1stage.education.gouv.fr/", "Les offres sur 1élève1stage", "Le site officiel et gratuit du ministère"]]
    : abroad ? [["/guides/stage-a-l-etranger", "Trouver un stage à l'étranger", "La méthode, étape par étape"], ["/guides/cv-en-anglais-stage", "Le CV en anglais", "Ce qui change par rapport au CV français"], ["/guides/checklist-depart-stage-etranger", "La checklist de départ", "Ce qu'il faut faire, mois par mois"]]
    : [["/guides/trouver-un-stage", "Trouver un stage", "Les canaux qui marchent vraiment"], ["/guides/candidature-spontanee", "La candidature spontanée", "Écrire à une entreprise sans offre"], ["/guides/cv-stage-etudiant", "Le CV de stage", "Une page, claire et adaptée"]];
  return `<section class="oq-sec"><h2 class="h2 h2--s">Et maintenant</h2><ol class="oq-next">${L.map(([u, t, d], i) => `<li><a href="${u}"${u.startsWith("http") ? ' target="_blank" rel="noopener"' : ""}><span class="mono">0${i + 1}</span><span><b>${esc(t)}</b><small>${esc(d)}</small></span><i aria-hidden="true">→</i></a></li>`).join("")}</ol></section>`;
}
function answersHTML() {
  const txt = (q) => {
    const v = r[q.id];
    if (q.type === "pays") return paysDe(v).nom;
    if (q.type === "metier") return v === "autre" ? "Pas dans la liste" : METIERS.find((m) => m.id === v).nom;
    if (Array.isArray(v)) return v.length ? v.map((x) => optOf(q.id, x)[1]).join(", ") : q.vide;
    return optOf(q.id, v)[1];
  };
  return `<details class="oq-ans"><summary>Revoir ou changer mes réponses</summary><ul>${steps(r).map((q) => `<li><span>${nb(q.q)}</span><b>${esc(txt(q))}</b><button class="linkbtn" type="button" data-edit="${q.id}">Changer<span class="sr"> : ${esc(q.q)}</span></button></li>`).join("")}</ul></details>`;
}
function result() {
  const ds = dests(), k = jobKnown();
  const m = k || (jobs()[0] || rankJobs(r)[0]).m;
  const el = r.p === "eleve";
  const g = B.regions[r.region];
  const ou = el ? "Près de chez toi" : ds[0] ? paysDe(ds[0].slug).nom : g ? g.nom : "France";
  const N = NIVEAUX[r.niveau];
  const code = el ? N.court : ds[0] ? paysDe(ds[0].slug).iso : "FRA";
  return `<div class="oq-pass${el ? ` oq-pass--${N.court}` : ""}"><div class="oq-pass__m"><p class="lbl">Ton résultat</p><h2 tabindex="-1">${esc(m.nom)}</h2>
      <dl><div><dt>Où</dt><dd>${esc(ou)}</dd></div><div><dt>Type</dt><dd>${el ? N.type : "Stage étudiant"}</dd></div></dl></div>
    <div class="oq-pass__s"><b>${esc(code)}</b><span class="oq-pass__ic">${OIC[m.ic]}</span></div></div>
  <div class="oq-acts"><button class="btn btn--signal" type="button" data-lien>Copier le lien de mon résultat</button><small>Le lien contient tes réponses.</small></div>
  ${answersHTML()}
  ${k ? `<section class="oq-sec"><h2 class="h2 h2--s">Ton métier</h2><ol class="oq-jobs">${jobCard({ m: k, why: [] }, 0, ds, { known: true })}</ol></section>` : ""}
  ${k ? destHTML(ds) + regionHTML() : ""}
  <section class="oq-sec" data-jobs>${jobsHTML()}</section>
  ${k ? "" : destHTML(ds) + regionHTML()}
  ${nextHTML(ds)}
  <p class="oq-aide">C'est une piste, pas un verdict : le test compare tes réponses à des profils écrits par l'équipe. Avant de choisir, lis des témoignages et parle à quelqu'un du métier.</p>`;
}

/* ---------- départ : question suivante, ou résultat si le lien est complet ---------- */
const first = nextStep(r);
if (first !== QUESTIONS[0]) go(first, { push: false, focus: false });
else { cur = first; history.replaceState({ q: "p" }, "", location.pathname + location.search); }
