// Chargement et regroupement des données (Supabase, sinon copie locale).
import fs from "node:fs/promises";
import path from "node:path";
import { FR_REGIONS, FR_CITY_PAGES, PLACES } from "../data/context.mjs";
import { SUPA, FIELDS, OFIELDS, norm, slug, clean, countryMeta, domainOf, PAY, isPaid, schoolOf, abroad, tidy, withoutPrivate, pupilOf } from "../../public/assets/js/shared.mjs";

const timeout = (ms) => new Promise((_, r) => setTimeout(() => r(new Error("délai dépassé")), ms));

async function rest(table, select, order, filter = "") {
  const url = `${SUPA.url}/rest/v1/${table}?select=${select}&order=${order}${filter ? "&" + filter : ""}`;
  const res = await Promise.race([fetch(url, { headers: { apikey: SUPA.key, Authorization: `Bearer ${SUPA.key}` } }), timeout(12000)]);
  if (!res.ok) { const t = await res.text(); const e = new Error(`${table} : HTTP ${res.status} ${t}`); e.status = res.status; e.body = t; throw e; }
  return res.json();
}

export async function loadData(root) {
  const snap = JSON.parse(await fs.readFile(path.join(root, "src/data/snapshot.json"), "utf8"));
  let experiences, offers, live = true, hasDetails = true;
  try {
    try {
      experiences = await rest("experiences", FIELDS + ",details", "created_at.desc", "status=eq.published");
    } catch (e) {
      // Colonne `details` absente (erreur Postgres 42703) : on continue sans elle.
      // Toute autre panne (délai, 5xx) ne doit pas faire croire au navigateur que la colonne n'existe pas :
      // sinon chaque 3/5 « Correct » s'afficherait 2/5 « Décevant » jusqu'au build suivant.
      if (!(e.status === 400 && /42703|PGRST204/.test(e.body || ""))) throw e;
      hasDetails = false;
      experiences = await rest("experiences", FIELDS, "created_at.desc", "status=eq.published");
    }
    offers = await rest("offers", OFIELDS, "posted_at.desc.nullslast", "active=eq.true").catch((e) => {
      console.warn("Offres indisponibles, copie locale :", e.message);
      return snap.offers;
    });
  } catch (e) {
    console.warn("Base injoignable, copie locale utilisée :", e.message);
    experiences = [...snap.experiences, ...(snap.pupils || [])];
    offers = snap.offers;
    live = false;
  }
  // Filet de sécurité : même si la base laissait passer une réponse privée, elle n'entre pas dans les fichiers du site.
  experiences = experiences.map(withoutPrivate);
  return { experiences, offers, live, hasDetails, snapshotAt: snap.taken_at };
}

export function shape({ experiences, offers }) {
  const all = experiences
    .filter((x) => clean(x.company) && clean(x.country))
    .map((x) => ({
      ...tidy(x),
      company: x.company.trim(),
      country: x.country.trim(),
      details: x.details && typeof x.details === "object" ? x.details : {},
      dom: domainOf(x),
      meta: countryMeta(x.country),
      cslug: slug(x.company),
    }));

  // Stages de 3e et de 2de à part (rubrique /stage-3e-seconde) : jamais dans X, donc jamais dans les chiffres.
  const X = all.filter((x) => !pupilOf(x));
  const pupils = all.filter(pupilOf).sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));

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
    return {
      slug: s,
      name,
      items: items.sort((a, b) => String(b.created_at).localeCompare(String(a.created_at))),
      countries: [...new Set(items.map((x) => x.meta.name))],
      places: [...new Set(items.map((x) => (clean(x.city) ? `${x.city}, ${x.meta.name}` : x.meta.name)))],
      domains: [...new Set(items.map((x) => x.dom).filter(Boolean))],
      types: [...new Set(items.map((x) => x.type).filter(Boolean))],
      updated: items.map((x) => x.created_at).filter(Boolean).sort().pop() || null,
      offers: offers.filter((o) => slug(o.company) === s),
      pupils: pupils.filter((x) => x.cslug === s),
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

  // Stage en France : villes et régions (pages /france/...).
  const frItems = X.filter((x) => x.meta.slug === "france");
  const frOffers = offers.filter((o) => norm(o.country) === "france");
  const cityMap = new Map();
  const cityOf = (name) => {
    const k = slug(clean(name) || "");
    if (!k) return null;
    if (!cityMap.has(k)) cityMap.set(k, { slug: k, names: [], items: [], offers: [], zones: [] });
    const c = cityMap.get(k);
    c.names.push(clean(name));
    return c;
  };
  for (const x of frItems) { const c = cityOf(x.city); if (c) c.items.push(x); }
  for (const o of frOffers) { const c = cityOf(o.city); if (c) { c.offers.push(o); if (o.zone) c.zones.push(o.zone); } }
  const frCities = [...cityMap.values()].map((c) => {
    const pl = PLACES[norm(c.names[0])];
    const name = pl ? pl.name : c.names.sort((a, b) => c.names.filter((n) => n === b).length - c.names.filter((n) => n === a).length)[0];
    const region = FR_REGIONS.find((r) => r.cities.includes(c.slug)) || FR_REGIONS.find((r) => r.zone && c.zones.includes(r.zone)) || null;
    const main = !!region && region.main === c.slug;
    const hasPage = !main && (FR_CITY_PAGES.includes(c.slug) || c.items.length >= 2 || (c.items.length === 1 && c.offers.length >= 3));
    return { slug: c.slug, name, region: region ? region.slug : null, items: c.items, offers: c.offers, hasPage, path: main ? `/france/${region.slug}` : hasPage ? `/france/${c.slug}` : null };
  }).sort((a, b) => b.items.length - a.items.length || b.offers.length - a.offers.length || a.name.localeCompare(b.name, "fr"));
  const frRegions = FR_REGIONS.map((r) => {
    const cs = frCities.filter((c) => c.region === r.slug);
    return { ...r, path: `/france/${r.slug}`, cities: cs, items: cs.flatMap((c) => c.items), offers: cs.flatMap((c) => c.offers) };
  });
  const france = { items: frItems, offers: frOffers, cities: frCities, regions: frRegions, elsewhere: frCities.filter((c) => !c.region) };
  // Lien le plus précis pour un témoignage en France : sa ville, sinon sa région, sinon /france.
  france.hrefFor = (x) => {
    const c = frCities.find((c) => c.slug === slug(clean(x.city) || ""));
    if (c && c.path) return { href: c.path, label: `Stage à ${c.name}` };
    const r = c && frRegions.find((r) => r.slug === c.region);
    if (r) return { href: r.path, label: `Stage ${r.in}` };
    return { href: "/france", label: "Stage en France" };
  };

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
    pct: (n, d = N) => (d ? Math.round((n / d) * 100) : 0),
    byPay: Object.fromEntries(PAY.map((p) => [p, count((x) => x.pay === p)])),
    byChannel: Object.entries(X.reduce((m, x) => (x.channel ? ((m[x.channel] = (m[x.channel] || 0) + 1), m) : m), {})).sort((a, b) => b[1] - a[1]),
    byType: Object.entries(X.reduce((m, x) => (x.type ? ((m[x.type] = (m[x.type] || 0) + 1), m) : m), {})).sort((a, b) => b[1] - a[1]),
    lastUpdate: X.map((x) => x.created_at).filter(Boolean).sort().pop() || null,
  };

  return { X, pupils, companies, countries, schools, offers, stats, france };
}
