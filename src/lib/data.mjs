// Chargement et regroupement des données (Supabase, sinon copie locale).
import fs from "node:fs/promises";
import path from "node:path";
import { SUPA, FIELDS, OFIELDS, norm, slug, clean, countryMeta, domainOf, verdict, scoreOf, PAY, isPaid, schoolOf, abroad } from "../../public/assets/js/shared.mjs";

const timeout = (ms) => new Promise((_, r) => setTimeout(() => r(new Error("délai dépassé")), ms));

async function rest(table, select, order) {
  const url = `${SUPA.url}/rest/v1/${table}?select=${select}&order=${order}`;
  const res = await Promise.race([fetch(url, { headers: { apikey: SUPA.key, Authorization: `Bearer ${SUPA.key}` } }), timeout(12000)]);
  if (!res.ok) throw new Error(`${table} : HTTP ${res.status} ${await res.text()}`);
  return res.json();
}

export async function loadData(root) {
  const snap = JSON.parse(await fs.readFile(path.join(root, "src/data/snapshot.json"), "utf8"));
  let experiences, offers, live = true, hasDetails = true;
  try {
    try {
      experiences = await rest("experiences", FIELDS + ",details", "created_at.desc");
    } catch (e) {
      hasDetails = false; // colonne `details` pas encore créée : voir supabase/
      experiences = await rest("experiences", FIELDS, "created_at.desc");
    }
    offers = await rest("offers", OFIELDS, "posted_at.desc").catch((e) => {
      console.warn("Offres indisponibles, copie locale :", e.message);
      return snap.offers;
    });
  } catch (e) {
    console.warn("Base injoignable, copie locale utilisée :", e.message);
    experiences = snap.experiences;
    offers = snap.offers;
    live = false;
  }
  return { experiences, offers, live, hasDetails, snapshotAt: snap.taken_at };
}

export function shape({ experiences, offers }) {
  const X = experiences
    .filter((x) => clean(x.company) && clean(x.country))
    .map((x) => ({
      ...x,
      company: x.company.trim(),
      country: x.country.trim(),
      details: x.details && typeof x.details === "object" ? x.details : {},
      dom: domainOf(x),
      meta: countryMeta(x.country),
      cslug: slug(x.company),
    }));

  const groupBy = (arr, key) => {
    const m = new Map();
    for (const x of arr) {
      const k = key(x);
      if (!k) continue;
      if (!m.has(k)) m.set(k, []);
      m.get(k).push(x);
    }
    return m;
  };

  // Entreprises (regroupées par nom normalisé)
  const companies = [...groupBy(X, (x) => x.cslug)].map(([s, items]) => {
    const names = items.map((x) => x.company);
    const name = names.sort((a, b) => names.filter((n) => n === b).length - names.filter((n) => n === a).length)[0];
    const score = items.reduce((a, x) => a + verdict(x).score, 0) / items.length;
    return {
      slug: s,
      name,
      items: items.sort((a, b) => String(b.created_at).localeCompare(String(a.created_at))),
      score,
      countries: [...new Set(items.map((x) => x.meta.name))],
      places: [...new Set(items.map((x) => (clean(x.city) ? `${x.city}, ${x.meta.name}` : x.meta.name)))],
      domains: [...new Set(items.map((x) => x.dom).filter(Boolean))],
      types: [...new Set(items.map((x) => x.type).filter(Boolean))],
      updated: items.map((x) => x.created_at).filter(Boolean).sort().pop() || null,
      offers: offers.filter((o) => slug(o.company) === s),
    };
  }).sort((a, b) => a.name.localeCompare(b.name, "fr"));

  // Pays
  const countries = [...groupBy(X, (x) => x.meta.slug)].map(([s, items]) => ({
    slug: s,
    meta: items[0].meta,
    name: items[0].meta.name,
    items,
    companies: [...new Set(items.map((x) => x.cslug))],
    cities: [...new Set(items.map((x) => clean(x.city)).filter(Boolean))],
    offers: offers.filter((o) => norm(o.country) === norm(items[0].meta.name) || (norm(items[0].meta.name).includes(norm(o.country)) && o.country)),
  })).sort((a, b) => b.items.length - a.items.length || a.name.localeCompare(b.name, "fr"));

  // Écoles (sans « Autre école »)
  const schools = [...groupBy(X, (x) => (schoolOf(x) ? slug(schoolOf(x)) : null))].map(([s, items]) => ({
    slug: s,
    name: schoolOf(items[0]),
    items,
    countries: [...new Set(items.map((x) => x.meta.name))],
    companies: [...new Set(items.map((x) => x.cslug))],
  })).sort((a, b) => b.items.length - a.items.length);

  const N = X.length;
  const count = (f) => X.filter(f).length;
  const stats = {
    n: N,
    companies: companies.length,
    countries: countries.length,
    schools: schools.length,
    abroad: count(abroad),
    spontaneous: count((x) => x.channel === "Candidature spontanée"),
    paid: count(isPaid),
    payKnown: count((x) => !!x.pay),
    offerYes: count((x) => x.offer === "Oui"),
    top: count((x) => scoreOf(x) === 5),
    avg: X.reduce((a, x) => a + scoreOf(x), 0) / (N || 1),
    pct: (n, d = N) => (d ? Math.round((n / d) * 100) : 0),
    byPay: Object.fromEntries(PAY.map((p) => [p, count((x) => x.pay === p)])),
    byChannel: Object.entries(X.reduce((m, x) => (x.channel ? ((m[x.channel] = (m[x.channel] || 0) + 1), m) : m), {})).sort((a, b) => b[1] - a[1]),
    byType: Object.entries(X.reduce((m, x) => (x.type ? ((m[x.type] = (m[x.type] || 0) + 1), m) : m), {})).sort((a, b) => b[1] - a[1]),
    lastUpdate: X.map((x) => x.created_at).filter(Boolean).sort().pop() || null,
  };

  return { X, companies, countries, schools, offers, stats };
}
