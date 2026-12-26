// Contrôle du test « Quel stage choisir ? » : node scripts/test-orientation.mjs
// Profils types, puis parcours au hasard : aucun parcours bloqué, tous les métiers et pays peuvent sortir, liens relus à l'identique.
import assert from "node:assert/strict";
import { QUESTIONS, METIERS, DESTS, OIC, steps, nextStep, rankJobs, rankDests, jobsFor, encode, decode, none, questionHTML, optOf } from "../public/assets/js/orientation-data.mjs";

const pays = Object.keys(DESTS).filter((s) => s !== "france");
const top = (r, n = 3) => rankJobs(r).slice(0, n).map((j) => j.m.id);
const dst = (r, n = 3) => rankDests(r, ["france", ...pays]).slice(0, n).map((d) => d.slug);

// 1. Données cohérentes
const ids = (id) => QUESTIONS.find((q) => q.id === id).opts.map((o) => o[0]);
assert.equal(new Set(METIERS.map((m) => m.id)).size, METIERS.length);
for (const m of METIERS) {
  assert.ok(OIC[m.ic], `icône ${m.id}`);
  for (const [k, q] of [["lieux", "lieux"], ["evite", "evite"], ["etudes", "etudes"], ["matieres", "matieres"]]) for (const v of m[k]) assert.ok(ids(q).includes(v), `${m.id} ${k} ${v}`);
  for (const v of Object.keys(m.aime)) assert.ok(ids("aime").includes(v), `${m.id} aime ${v}`);
  if (m.pour !== "etu") assert.ok(m.ou.length >= 3 && m.q, `lieux ou question manquants : ${m.id}`);
  if (m.pour !== "eleve") assert.ok(m.mots.length, `intitulés manquants : ${m.id}`);
}
for (const [s, d] of Object.entries(DESTS)) for (const [k, w] of Object.entries(d.w)) { assert.ok(ids("envies").includes(k)); if (w >= .3) assert.ok(d.pourquoi[k], `${s} ${k}`); }
for (const q of QUESTIONS) for (const o of q.opts || []) if (o[2] && q.type !== "cartes") assert.ok(OIC[o[2]], `${q.id} ${o[2]}`);

// 2. Profils types
const P = [
  [{ p: "eleve", niveau: "3e", matieres: ["svt"], aime: ["nature", "aider"], s: "0", m: "1", f: "0", v: "0", lieux: ["soin"], evite: none() }, "animaux"],
  [{ p: "eleve", niveau: "3e", matieres: ["techno"], aime: ["fabriquer", "tech"], s: "-1", m: "1", f: "-1", v: "1", lieux: ["atelier"], evite: ["vendre"] }, "meca"],
  [{ p: "eleve", niveau: "2de", matieres: ["arts"], aime: ["cuisiner", "creer"], s: "0", m: "1", f: "0", v: "1", lieux: ["boutique"], evite: none() }, "boulange"],
  [{ p: "france", etudes: "finance", aime: ["chiffres", "organiser"], s: "-1", m: "-1", f: "-1", v: "0", lieux: ["bureau"], evite: ["vendre"] }, "compta"],
  [{ p: "france", etudes: "com", aime: ["ecrire", "creer"], s: "0", m: "-1", f: "1", v: "1", lieux: ["bureau"], evite: none() }, "reseaux"],
  [{ p: "etranger", etudes: "commerce", aime: ["organiser", "aider"], s: "1", m: "1", f: "1", v: "1", lieux: ["scene"], evite: none() }, "evenement"],
  [{ p: "etranger", etudes: "tourisme", aime: ["aider", "organiser"], s: "1", m: "0", f: "-1", v: "1", lieux: ["accueil"], evite: none() }, "hotel"],
  [{ p: "france", etudes: "info", aime: ["tech", "chercher"], s: "-1", m: "-1", f: "0", v: "0", lieux: ["bureau"], evite: none() }, "web"],
];
for (const [r, want] of P) { const t = top(r); console.log(want.padEnd(10), t.join(", ")); assert.ok(t[0] === want, `attendu ${want}`); }
const V = [
  [{ p: "etranger", envies: ["anglais", "paye"], langue: ["en"], loin: "europe", visa: "non" }, "irlande"],
  [{ p: "etranger", envies: ["soleil", "anglais"], langue: ["en"], loin: "europe", visa: "non" }, "malte"],
  [{ p: "etranger", envies: ["cout", "depays", "soleil"], langue: ["en"], loin: "loin", visa: "oui" }, "thailande"],
  [{ p: "etranger", envies: ["nature", "depays"], langue: ["fr"], loin: "loin", visa: "non" }, "nouvelle-caledonie"],
  [{ p: "etranger", envies: ["soleil", "proche"], langue: ["es"], loin: "europe", visa: "non" }, "espagne"],
  [{ p: "hesite", envies: ["proche", "cout"], langue: ["fr"], loin: "europe", visa: "non" }, "france"],
];
for (const [r, want] of V) { const t = dst(r); console.log(want.padEnd(18), t.join(", ")); assert.ok(t[0] === want, `attendu ${want}`); }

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
      else { const L = q.opts.map((o) => o[0]).map((v) => [rnd(), v]).sort((a, b) => a[0] - b[0]).map((e) => e[1]).slice(0, 1 + Math.floor(rnd() * q.max)); r[q.id] = L; }
    } else r[q.id] = q.type === "pays" ? pick(pays) : q.type === "metier" ? pick([...jobsFor({ ...r, etudes: "" }).map((m) => m.id), "autre"]) : q.milieu && rnd() < .3 ? "0" : pick(q.opts)[0];
  }
  maxQ = Math.max(maxQ, n); minQ = Math.min(minQ, n);
  assert.deepEqual(encode(decode(encode(r), { pays })), encode(r));
  assert.equal(nextStep(decode(encode(r), { pays })), null);
  const J = r.aime ? rankJobs(r).slice(0, 3) : []; // métier déjà connu : c'est nearJobs qui sert
  for (const j of J) { const g = nJ[r.p === "eleve" ? "eleve" : "etu"]; g[j.m.id] = (g[j.m.id] || 0) + 1; assert.ok(Number.isFinite(j.pts)); }
  if (r.envies) for (const d of dst(r)) { nD[d] = (nD[d] || 0) + 1; }
  if (r.visa === "non" && r.loin !== "loin" && DESTS[dst(r)[0]].visa) badLang++;
}
for (const g of ["eleve", "etu"]) {
  const L = METIERS.filter((m) => (g === "eleve" ? m.pour !== "etu" : m.pour !== "eleve"));
  console.log(g, L.map((m) => `${m.id}:${nJ[g][m.id] || 0}`).join(" "));
  for (const m of L) assert.ok(nJ[g][m.id] > 30, `${m.id} ne sort presque jamais (${g})`);
}
console.log("pays", nD); for (const s of Object.keys(DESTS)) assert.ok(nD[s] > 30, `${s} ne sort jamais`);
assert.equal(badLang, 0, "un pays avec visa arrive premier malgré « sans visa »");
for (const bad of ["p=zzz", "p=eleve&aime=x.y&niveau=9", "p=etranger&spays=oui&pays=<script>", "%%%", "p=france&smetier=oui&metier=animaux"]) nextStep(decode(bad, { pays }));
console.log(`OK : de ${minQ} à ${maxQ} questions selon le parcours.`);
