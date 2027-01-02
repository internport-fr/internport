// Vérifie la carte des témoignages : node scripts/test-carte.mjs
import fs from "node:fs";
import { groups, toX, toY } from "../public/assets/js/carte.mjs";
import { COUNTRIES } from "../public/assets/js/shared.mjs";
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log("✗", m); } };
// Tout pays du questionnaire a un centre : sinon ses avis n'apparaissent pas sur la carte.
const src = fs.readFileSync(new URL("../public/assets/js/explorer.mjs", import.meta.url), "utf8");
const PAYS = new Function(`return ${src.match(/const PAYS = (\{.*?\});/s)[1]}`)();
for (const k of Object.keys(COUNTRIES)) ok(PAYS[k], `pays sans position : ${k}`);
const P = [["a", 43.49, -1.47], ["b", 43.49, -1.47], ["c", 43.48, -1.56], ["d", 48.85, 2.35], ["e", -37.8, 144.9]].map(([id, la, lo]) => ({ id, x: toX(lo), y: toY(la) }));
for (const z of [1, 4, 7, 11]) ok(groups(P, z, 42).reduce((n, g) => n + g.ids.length, 0) === P.length, `avis perdu au zoom ${z}`);
ok(groups(P, 4, 42).length === 3, "regroupement à l'échelle de la France");
ok(groups(P, 11, 42).length === 4, "même adresse : toujours groupés");
console.log(bad ? `${bad} erreur(s)` : "Tout est bon."); process.exit(bad ? 1 : 0);
