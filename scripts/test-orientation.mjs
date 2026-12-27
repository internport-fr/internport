// Contrôle du test « Quel stage choisir ? » : node scripts/test-orientation.mjs
// Profils types, puis parcours au hasard : aucun parcours bloqué, tous les métiers et pays peuvent sortir, liens relus à l'identique.
import assert from "node:assert/strict";
import { QUESTIONS, METIERS, DESTS, OIC, steps, nextStep, rankJobs, rankDests, jobsFor, encode, decode, none, questionHTML, optsFor, FAMILLES } from "../public/assets/js/orientation-data.mjs";

const pays = Object.keys(DESTS).filter((s) => s !== "france");
const top = (r, n = 3) => rankJobs(r).slice(0, n).map((j) => j.m.id);
const dst = (r, n = 3) => rankDests(r, ["france", ...pays]).slice(0, n).map((d) => d.slug);

// 1. Données cohérentes
const ids = (id) => QUESTIONS.find((q) => q.id === id).opts.map((o) => o[0]);
assert.equal(new Set(METIERS.map((m) => m.id)).size, METIERS.length);
const tags = new Set(QUESTIONS.find((q) => q.id === "matieres").opts.flatMap((o) => o.tags));
for (const m of METIERS) {
  assert.ok(OIC[m.ic], `icône ${m.id}`);
  assert.ok(FAMILLES[m.fam], `famille ${m.id}`);
  assert.ok(m.jour.length, `journée ${m.id}`);
  for (const [k, q] of [["jour", "jour"], ["evite", "evite"], ["etudes", "etudes"], ["fil", "filiere"]]) for (const v of m[k]) assert.ok(ids(q).includes(v), `${m.id} ${k} ${v}`);
  for (const v of m.mat) assert.ok(tags.has(v), `${m.id} matière ${v}`);
  for (const v of Object.keys(m.aime)) assert.ok(ids("aime").includes(v), `${m.id} aime ${v}`);
  if (m.pour !== "etu") assert.ok(m.ou.length >= 3 && m.q, `lieux ou question manquants : ${m.id}`);
  if (m.pour !== "eleve") assert.ok(m.mots.length && m.etudes.length, `intitulés ou études manquants : ${m.id}`);
}
for (const [s, d] of Object.entries(DESTS)) for (const [k, w] of Object.entries(d.w)) { assert.ok(ids("envies").includes(k)); if (w >= .3) assert.ok(d.pourquoi[k], `${s} ${k}`); }
for (const q of QUESTIONS) for (const o of q.opts || []) if (o[2] && q.type !== "cartes") assert.ok(OIC[o[2]], `${q.id} ${o[2]}`);

for (const o of QUESTIONS.find((q) => q.id === "matieres").opts) assert.ok(METIERS.filter((m) => o.tags.some((t) => m.mat.includes(t))).length >= 3, `matière sans métier : ${o[1]}`);
for (const v of ids("filiere").filter(Boolean)) assert.ok(METIERS.some((m) => m.pour !== "etu" && m.fil[0] === v), `filière sans métier principal : ${v}`);
for (const v of ids("etudes").filter(Boolean)) assert.ok(METIERS.filter((m) => m.pour !== "eleve" && m.etudes.includes(v)).length >= 3, `études sans métiers : ${v}`);

// 2. Profils types
const E = (niveau, x, aime, jour, evite = none()) => ({ p: "eleve", niveau, ...x, aime, jour, evite });
const U = (etudes, aime, jour, evite = none()) => ({ p: "france", etudes, aime, jour, evite });
let ko = 0;
const P = [
  [E("3e", { matieres: ["svt"] }, ["nature", "aider"], ["soutien"]), "veto"],
  [E("3e", { matieres: ["techno"] }, ["fabriquer", "tech"], ["mains"], ["vendre"]), "meca"],
  [E("3e", { matieres: ["eps"] }, ["bouger", "aider"], ["urgence"]), "pompier"],
  [E("3e", { matieres: ["musique"] }, ["creer", "tech"], ["scene"]), "son"],
  [E("2de", { matieres: ["hotellerie"] }, ["cuisiner", "creer"], ["mains"]), "cuisine"],
  [E("2de", { matieres: ["ses", "histoire"] }, ["convaincre", "chercher"], ["dossier"]), "droit"],
  [E("2de", { matieres: ["snt", "maths"] }, ["tech"], ["creation"]), "web"],
  [E("3pm", { filiere: "bois" }, ["fabriquer", "creer"], ["mains"]), "bois"],
  [E("2pro", { filiere: "beaute" }, ["creer", "aider"], ["client"]), "beaute"],
  [E("2pro", { filiere: "soin" }, ["aider"], ["soutien"]), "aide"],
  [E("2pro", { filiere: "elec" }, ["fabriquer", "tech"], ["route"]), "elec"],
  [U("finance", ["chiffres", "organiser"], ["dossier"], ["vendre"]), "compta"],
  [U("com", ["ecrire", "creer"], ["creation"]), "reseaux"],
  [U("commerce", ["organiser", "aider"], ["projet", "scene"]), "evenement"],
  [U("tourisme", ["aider", "organiser"], ["client"]), "hotel"],
  [U("info", ["tech", "chercher"], ["creation"]), "web"],
  [U("sante", ["aider"], ["soutien"]), "infirmier"],
  [U("shs", ["chercher", "ecrire"], ["groupe"]), "musee"],
  [U("agri", ["nature"], ["dehors"]), "ferme"],
];
for (const [r, want] of P) { const t = top(r); console.log(want.padEnd(10), t.join(", ")); if (t[0] !== want) { ko++; console.log("  ^ attendu", want); } }
const V = [
  [{ p: "etranger", spays: "europe", envies: ["anglais", "paye"], bloque: ["visa"] }, "irlande"],
  [{ p: "etranger", spays: "europe", envies: ["soleil", "anglais"], bloque: ["visa", "loyer"] }, "malte"],
  [{ p: "etranger", spays: "loin", envies: ["cout", "depays", "soleil"], bloque: none() }, "thailande"],
  [{ p: "etranger", spays: "loin", envies: ["nature", "depays"], bloque: ["visa", "langue"] }, "nouvelle-caledonie"],
  [{ p: "etranger", spays: "europe", envies: ["espagnol", "soleil"], bloque: none() }, "espagne"],
  [{ p: "etranger", spays: "egal", envies: ["proche", "ville"], bloque: ["langue"] }, "belgique"],
  [{ p: "hesite", envies: ["proche", "cout"], bloque: ["visa", "langue"] }, "france"],
];
for (const [r, want] of V) { const t = dst(r); console.log(want.padEnd(18), t.join(", ")); if (t[0] !== want) { ko++; console.log("  ^ attendu", want); } }
assert.equal(ko, 0, `${ko} profils types inattendus`);

// 3. Parcours au hasard
let seed = 7;
const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = (a) => a[Math.floor(rnd() * a.length)];
const nJ = { eleve: {}, etu: {} }, nD = {};
let maxQ = 0, minQ = 99, badLang = 0;
for (let i = 0; i < 20000; i++) {
  let r = {}, q, n = 0;
  while ((q = nextStep(r))) {
    if (++n > 30) throw new Error("parcours sans fin " + encode(r));
    questionHTML(q, r, { pays: [] });
    if (q.type === "rang" || q.type === "plusieurs") {
      if (q.vide && rnd() < .3) r[q.id] = none();
      else { const L = optsFor(q, r).map((o) => o[0]).map((v) => [rnd(), v]).sort((a, b) => a[0] - b[0]).map((e) => e[1]).slice(0, 1 + Math.floor(rnd() * q.max)); r[q.id] = L; }
    } else r[q.id] = q.type === "pays" ? pick(pays) : q.type === "metier" ? pick([...jobsFor({ ...r, etudes: "sante" }).map((m) => m.id), "autre"]) : pick(optsFor(q, r))[0];
  }
  maxQ = Math.max(maxQ, n); minQ = Math.min(minQ, n);
  assert.deepEqual(encode(decode(encode(r), { pays })), encode(r));
  assert.equal(nextStep(decode(encode(r), { pays })), null);
  const J = r.aime ? rankJobs(r).slice(0, 3) : []; // métier déjà connu : c'est nearJobs qui sert
  for (const j of J) { const g = nJ[r.p === "eleve" ? "eleve" : "etu"]; g[j.m.id] = (g[j.m.id] || 0) + 1; assert.ok(Number.isFinite(j.pts)); }
  if (r.envies) for (const d of dst(r)) { nD[d] = (nD[d] || 0) + 1; }
  if (r.envies && (r.bloque || []).includes("visa") && r.spays !== "loin" && DESTS[dst(r)[0]].visa) badLang++;
}
for (const g of ["eleve", "etu"]) {
  const L = METIERS.filter((m) => (g === "eleve" ? m.pour !== "etu" : m.pour !== "eleve"));
  console.log(g, L.map((m) => `${m.id}:${nJ[g][m.id] || 0}`).join(" "));
  const rares = L.filter((m) => !(nJ[g][m.id] > 30)).map((m) => m.id);
  assert.deepEqual(rares, [], `ne sortent presque jamais (${g})`);
}
console.log("pays", nD); for (const s of Object.keys(DESTS)) assert.ok(nD[s] > 30, `${s} ne sort jamais`);
assert.equal(badLang, 0, "un pays avec visa arrive premier alors que le visa bloque");
for (const bad of ["p=zzz", "p=eleve&aime=x.y&niveau=9", "p=etranger&spays=oui&pays=<script>", "%%%", "p=france&smetier=oui&metier=animaux"]) nextStep(decode(bad, { pays }));
assert.ok(maxQ <= 10, `parcours trop long : ${maxQ}`);
console.log(`OK : ${METIERS.length} métiers, de ${minQ} à ${maxQ} questions selon le parcours.`);
