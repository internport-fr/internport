// Rafraîchit la copie locale des données (src/data/snapshot.json) depuis Supabase.
// Utilisé chaque nuit par .github/workflows/reconstruction-nocturne.yml :
// si des témoignages ou des offres ont changé, la copie est mise à jour et poussée sur main,
// ce qui relance le déploiement Vercel (le build relit alors Supabase et régénère toutes les pages).
//
//   node scripts/refresh-data.mjs                 lit Supabase et met la copie à jour si besoin
//   node scripts/refresh-data.mjs --check-live T  attend que le site en ligne soit reconstruit après l'heure T (ISO)
//
// Ne lit que ce que la clé publique peut lire (témoignages publiés, offres actives) : rien de privé.
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SUPA, FIELDS, OFIELDS, clean, countryMeta, slug, withoutPrivate, pupilOf } from "../public/assets/js/shared.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FILE = path.join(ROOT, "src/data/snapshot.json");
const SITE_URL = (process.env.SITE_URL || "https://stagavis.fr").replace(/\/$/, "");

function output(key, value) {
  if (process.env.GITHUB_OUTPUT) return fs.appendFile(process.env.GITHUB_OUTPUT, `${key}=${value}\n`);
}

async function rest(table, select, order) {
  const url = `${SUPA.url}/rest/v1/${table}?select=${select}&order=${order}`;
  const res = await fetch(url, { headers: { apikey: SUPA.key, Authorization: `Bearer ${SUPA.key}` }, signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`${table} : HTTP ${res.status} ${await res.text()}`);
  const rows = await res.json();
  if (!Array.isArray(rows)) throw new Error(`${table} : réponse inattendue`);
  return rows;
}

// Ce que le site affiche réellement (mêmes règles que src/lib/data.mjs)
function count(experiences) {
  const X = experiences.filter((x) => clean(x.company) && clean(x.country));
  return {
    n: X.length,
    companies: new Set(X.map((x) => slug(x.company.trim()))).size,
    countries: new Set(X.map((x) => countryMeta(x.country.trim()).slug)).size,
  };
}

async function refresh() {
  const old = JSON.parse(await fs.readFile(FILE, "utf8"));
  // Avis de 3e et de 2de à part, avec leur colonne `details` (c'est elle qui dit le niveau) :
  // la copie locale ne doit jamais les mélanger aux étudiants, et un nouvel avis d'élève relance bien une mise en ligne.
  const all = (await rest("experiences", FIELDS + ",details", "created_at.desc,id.desc")).map(withoutPrivate);
  const pupils = all.filter(pupilOf);
  const experiences = all.filter((x) => !pupilOf(x)).map(({ details, ...x }) => x);
  const offers = await rest("offers", OFIELDS, "posted_at.desc,id.desc");

  // Garde-fou : une base vide ou qui perd d'un coup plus de la moitié des témoignages
  // ressemble à une panne ou à une règle d'accès cassée. On ne touche pas à la copie.
  if (!experiences.length || experiences.length < old.experiences.length / 2) {
    throw new Error(`seulement ${experiences.length} témoignages lus (contre ${old.experiences.length} dans la copie) : copie conservée, à vérifier dans Supabase`);
  }

  const c = count(experiences);
  const oldIds = new Set(old.experiences.map((x) => x.id));
  const added = experiences.filter((x) => !oldIds.has(x.id)).length;
  const removed = old.experiences.length - (experiences.length - added);
  const summary = `${c.n} témoignages, ${c.companies} entreprises, ${c.countries} pays, ${offers.length} offres`
    + (added ? ` (+${added} témoignage${added > 1 ? "s" : ""})` : "")
    + (removed > 0 ? ` (-${removed} retiré${removed > 1 ? "s" : ""})` : "");

  const same = JSON.stringify(old.experiences) === JSON.stringify(experiences) && JSON.stringify(old.pupils || []) === JSON.stringify(pupils) && JSON.stringify(old.offers) === JSON.stringify(offers);
  if (same) {
    console.log(`Rien de neuf : ${summary}.`);
    await output("changed", "false");
  } else {
    await fs.writeFile(FILE, JSON.stringify({ taken_at: new Date().toISOString().replace(/\.\d+Z$/, "Z"), experiences, pupils, offers }));
    console.log(`Copie mise à jour : ${summary}.`);
    await output("changed", "true");
  }
  await output("summary", summary);
}

// Attend que /data/meta.json du site en ligne porte une date de build postérieure à `since`.
async function checkLive(since) {
  const t0 = Date.parse(since);
  if (Number.isNaN(t0)) throw new Error(`date invalide : ${since}`);
  const deadline = Date.now() + 10 * 60 * 1000;
  let last = "aucune réponse";
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`${SITE_URL}/data/meta.json?t=${Date.now()}`, { cache: "no-store", signal: AbortSignal.timeout(15000) });
      if (res.ok) {
        const meta = await res.json();
        last = `build du ${meta.built_at}, ${meta.n} témoignages`;
        if (Date.parse(meta.built_at) >= t0) return console.log(`Site en ligne à jour : ${last}.`);
      } else last = `HTTP ${res.status}`;
    } catch (e) {
      last = e.message;
    }
    await new Promise((r) => setTimeout(r, 20000));
  }
  throw new Error(`le site n'a pas été reconstruit dans les 10 minutes (dernier état : ${last}). Regarder l'onglet Deployments de Vercel.`);
}

try {
  const i = process.argv.indexOf("--check-live");
  if (i > -1) await checkLive(process.argv[i + 1]);
  else await refresh();
} catch (e) {
  console.error(`Échec : ${e.message}`);
  process.exit(1);
}
