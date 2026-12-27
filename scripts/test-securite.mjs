// Essai des règles de sécurité de la base, sans toucher à la vraie : rejoue toutes les migrations de supabase/
// dans un Postgres local en mémoire, puis joue les attaques et les usages normaux.
//   npm i --no-save @electric-sql/pglite && node scripts/test-securite.mjs
// AVANT=1 : sans la migration du 27/12/2026, pour voir ce qu'elle corrige (des échecs sont alors attendus).
import fs from "node:fs/promises";
let PGlite;
try { ({ PGlite } = await import(process.env.PGLITE || "@electric-sql/pglite")); }
catch { console.error("Lance d'abord : npm i --no-save @electric-sql/pglite"); process.exit(2); }

const db = new PGlite();
const DIR = new URL("../supabase/", import.meta.url);
// Ce que Supabase fournit d'habitude (rôles, comptes, stockage, coffre, tâches), réduit au minimum,
// et les tables créées à la main avant la première migration.
await db.exec(`
create role anon; create role authenticated; create role service_role bypassrls;
create schema auth; create schema storage; create schema vault; create schema cron; create schema net; create schema extensions;
create table auth.users (id uuid primary key, email text);
create function auth.jwt() returns jsonb language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb $$;
create function auth.uid() returns uuid language sql stable as $$ select (auth.jwt() ->> 'sub')::uuid $$;
create table vault.secrets (name text, secret text, d text);
create view vault.decrypted_secrets as select name, secret as decrypted_secret from vault.secrets;
insert into vault.secrets values ('stagavis_cron_secret', 'essai', '');
create table cron.job (jobname text);
create function cron.schedule(a text, b text, c text) returns void language sql as $$ insert into cron.job values (a) $$;
create function cron.unschedule(a text) returns void language sql as $$ delete from cron.job where jobname = a $$;
create function net.http_post(url text, headers jsonb, body jsonb, timeout_milliseconds int) returns void language sql as $$ select $$;
create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects (id uuid default gen_random_uuid(), bucket_id text, name text, created_at timestamptz default now(), metadata jsonb, unique (bucket_id, name));
alter table storage.objects enable row level security;
create function storage.foldername(n text) returns text[] language sql immutable as $$ select (string_to_array(n, '/'))[1:array_length(string_to_array(n, '/'), 1) - 1] $$;
grant usage on schema public, auth, storage to anon, authenticated, service_role;
grant all on storage.objects to anon, authenticated;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
create table public.experiences (id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(), status text not null default 'pending',
  company text not null, city text, country text not null, lat float8, lon float8, type text, role text, duration text, rating text not null, pay text, channel text,
  advice text, missions text, recruitment text, offer text, author_display text, contact text, school text, source text default 'site');
create table public.offers (id uuid primary key default gen_random_uuid(), created_at timestamptz default now(), checked_at timestamptz default now(), active boolean default true,
  title text not null, company text not null, city text, country text default 'France', zone text, domain text, posted_at date, pay text, source text, url text not null unique);
create table public.reports (id uuid default gen_random_uuid(), created_at timestamptz default now(), experience_id uuid, reason text, handled boolean default false);
alter table public.experiences enable row level security; alter table public.offers enable row level security; alter table public.reports enable row level security;
create policy a on public.experiences for insert to anon, authenticated with check (status = 'pending' and source = 'site' and lat is null and lon is null);
create policy b on public.experiences for select to anon, authenticated using (status = 'published');
create policy c on public.offers for select to anon, authenticated using (active = true);
`);
for (const f of (await fs.readdir(DIR)).filter((f) => f.endsWith(".sql")).sort((a, b) => a.slice(0, 10).localeCompare(b.slice(0, 10)) || (/comptes/.test(b) - /comptes/.test(a)) || b.localeCompare(a))) {
  if (process.env.AVANT && f.startsWith("2026-12-27")) continue;
  const sql = (await fs.readFile(new URL(f, DIR), "utf8")).replace(/create extension[^;]*;/g, "").replace(/select vault\.create_secret[\s\S]*?;/g, "");
  for (let i = 0; i < (f.startsWith("2026-12-27") ? 2 : 1); i++) // la dernière peut être relancée
    try { await db.exec(sql); } catch (e) { console.error(`${f} : ${e.message}`); process.exit(1); }
}

const A = "00000000-0000-4000-8000-00000000000a", B = "00000000-0000-4000-8000-00000000000b", ADM = "00000000-0000-4000-8000-0000000000ad";
await db.exec(`insert into auth.users values ('${A}','a@ex.test'),('${B}','b@ex.test'),('${ADM}','equipe@ex.test'); insert into public.admins values ('equipe@ex.test')`);
const mail = { [A]: "a@ex.test", [B]: "b@ex.test", [ADM]: "equipe@ex.test" };
async function as(who, sql, params = [], ip = "192.0.2.1") {
  return db.transaction(async (t) => {
    await t.query(`select set_config('request.jwt.claims', $1, true), set_config('request.headers', $2, true)`, [JSON.stringify(who ? { sub: who, email: mail[who] } : {}), JSON.stringify({ "cf-connecting-ip": ip, "x-forwarded-for": String(Math.random()) })]);
    await t.exec(`set local role ${who ? "authenticated" : "anon"}`);
    return (await t.query(sql, params));
  });
}
let ko = 0;
const ok = (label, v) => { if (!v) ko++; console.log(`${v ? "OK    " : "ÉCHEC "} ${label}`); };
const refused = async (label, p, re = /./) => { try { const r = await p; ok(label, r.rows.length === 0 && !r.affectedRows); } catch (e) { ok(label, re.test(e.message)); } };
const passes = async (label, p) => { try { const r = await p; ok(label, true); return r; } catch (e) { ok(`${label} (${e.message})`, false); } };
const send = (who, details, ip, extra = {}) => as(who, `insert into experiences (company, country, type, role, rating, source, status, details, created_at) values ('Essai', 'France', 'Stage', $1, 'bien', 'site', 'pending', $2, $3)`, [extra.role || "x", details && JSON.stringify(details), extra.at || new Date().toISOString()], ip);
const row = async (role) => (await db.query(`select * from experiences where role = $1`, [role])).rows[0];
const file = (n) => `pending/11111111-aaaa-4aaa-8aaa-111111111111/${n}.jpg`;
const put = (who, name, size = 4e5) => as(who, `insert into storage.objects (bucket_id, name, metadata) values ('photos-pending', $1, $2)`, [name, JSON.stringify({ size })]);

console.log("\n— Usage normal —");
await passes("photo envoyée sans compte", put(null, file(1)));
await passes("avis envoyé sans compte, avec photo", send(null, { form: "v5", year: 2026, pending_photos: [file(1)], photo_alts: { [file(1)]: "x" }, upload_id: "11111111-aaaa-4aaa-8aaa-111111111111", claim: "22222222-aaaa-4aaa-8aaa-111111111111", recommend: "Non" }, undefined, { role: "victime" }));
let v = await row("victime");
ok("ses réponses sont intactes", v.details.year === 2026 && v.details.pending_photos.length === 1 && v.details.recommend === "Non");
await passes("avis rattaché au compte de l'auteur", as(A, `select my_review_claim('22222222-aaaa-4aaa-8aaa-111111111111')`));
ok("l'auteur voit sa photo en attente", (await as(A, `select name from storage.objects`)).rows.length === 1);
await passes("avis d'élève", send(null, { form: "eleve-v1", pupil: "3e", year: 2025 }, undefined, { role: "eleve" }));
ok("niveau gardé", (await row("eleve")).details.pupil === "3e");
await passes("photo de profil", put(A, `profiles/${A}/avatar-1766000000000.jpg`));
await passes("photo de profil enregistrée", as(A, `select my_avatar_set('profiles/${A}/avatar-1766000000000.jpg')`));
await passes("l'équipe publie l'avis", as(ADM, `update experiences set status = 'published', details = details || '{"photos":["approved/x/1.jpg"]}' where id = $1`, [v.id]));
ok("photo publiée par l'équipe gardée", (await row("victime")).details.photos.length === 1);
await passes("l'auteur ajoute une photo", as(A, `select my_review_add_photos($1, $2)`, [v.id, JSON.stringify([{ path: "pending/33333333-aaaa-4aaa-8aaa-111111111111/1.jpg", alt: "vue" }])]));
await passes("l'auteur décrit sa photo", as(A, `select my_photo_alt($1, $2, 'ma vue')`, [v.id, file(1)]));
await passes("un lecteur signale l'avis", as(null, `insert into reports (experience_id, reason) values ($1, 'Autre')`, [v.id]));
await passes("offre proposée", as(null, `insert into offers (title, company, url, active, proposed, source) values ('a','b','https://ex.test/1', false, true, 'Proposée par un étudiant')`));
ok("l'équipe voit signalement et offre", (await as(ADM, `select 1 from reports`)).rows.length === 1 && (await as(ADM, `select 1 from offers where proposed`)).rows.length === 1);
await passes("lecture publique des avis et des offres", as(null, `select e.id from experiences e left join offers o on true`));
await db.query(`insert into admin_journal (level, title) values ('urgent', 'Essai')`).catch(() => {});
ok("l'équipe lit les nouveautés et les marque traitées", (await as(ADM, `select 1 from admin_journal`).catch(() => ({ rows: [] }))).rows.length === 1 && (await as(ADM, `update admin_journal set done_at = now()`).catch(() => ({}))).affectedRows === 1);
await passes("import de l'équipe dans le SQL Editor", db.query(`insert into experiences (company, country, rating, source, status, created_at) values ('Import','France','bien','tally','pending','2025-01-01')`));

console.log("\n— Attaques —");
await refused("s'attribuer la photo en attente d'un autre (nouvel avis)", send(B, { pending_photos: [file(1)] }, undefined, { role: "vol" }), /Photo invalide/);
await send(B, {}, undefined, { role: "b" });
await refused("s'attribuer la photo en attente d'un autre (ajout à son avis)", as(B, `select my_review_add_photos($1, $2)`, [(await row("b")).id, JSON.stringify([{ path: file(1) }])]), /Photo invalide/);
await refused("voir la photo en attente d'un autre", as(B, `select name from storage.objects where name = $1`, [file(1)]));
await refused("effacer la photo en attente d'un autre", as(B, `delete from storage.objects where name = $1`, [file(1)]));
await send(null, { photos: ["approved/x/1.jpg"], avatar: "avatars/a.jpg", tasks: [null], pupil: "x" }, undefined, { role: "piege", at: "2099-01-01T00:00:00Z" });
v = await row("piege");
ok("champs de l'équipe et date inventée ignorés", !v.details.photos && !v.details.avatar && !v.details.tasks && !v.details.pupil && new Date(v.created_at) < new Date(Date.now() + 6e4));
await refused("réponses géantes", send(null, { x: "a".repeat(30000) }), /trop longues/);
await refused("chemin de photo piégé", send(null, { pending_photos: ["../../rest/v1/x"] }), /Photo invalide/);
await refused("avis publié directement", as(null, `insert into experiences (company, country, rating, status) values ('x','x','bien','published')`), /row-level/);
await refused("offre publiée directement", as(null, `insert into offers (title, company, url) values ('a','b','https://ex.test/2')`), /row-level/);
await refused("signalement d'un avis inexistant", as(null, `insert into reports (experience_id, reason) values (gen_random_uuid(), 'x')`), /introuvable/);
await refused("inscrire l'adresse d'un autre aux alertes", as(null, `select alert_signup('z@ex.test', '', '{}', true, true)`), /permission/);
await refused("se nommer admin", as(B, `insert into admins values ('b@ex.test')`), /permission|row-level/);
await refused("modifier un avis publié", as(B, `update experiences set company = 'x'`));
for (const t of ["profiles", "conversations", "messages", "alert_accounts", "experience_owners", "experience_private", "visitor_hits", "admin_settings", "reports"]) await refused(`lire ${t} (compte d'un autre)`, as(B, `select 1 from ${t} where true`), /permission|exist/);
await refused("lire les nouveautés de l'équipe (sans compte)", as(null, `select 1 from admin_journal`), /permission/);
await refused("lire les nouveautés de l'équipe (compte étudiant)", as(B, `select 1 from admin_journal`));
await refused("marquer une nouveauté traitée (compte étudiant)", as(B, `update admin_journal set done_at = null`));
await refused("ajouter une nouveauté (compte étudiant)", as(B, `insert into admin_journal (level, title) values ('info', 'x')`), /permission/);
await refused("fichier au nom inattendu", put(null, "pending/x/virus.html"), /row-level/);

console.log("\n— Envois en boucle —");
const flood = async (n, f) => { let passed = 0, code = ""; for (let i = 0; i < n; i++) try { await f(i); passed++; } catch (e) { code = e.code; } return { passed, code }; };
let f = await flood(60, () => send(null, {}, "198.51.100.7"));
ok(`avis en boucle depuis une adresse : ${f.passed} acceptés, réponse ${f.code}`, f.passed === 40 && f.code === "PT429");
await passes("un autre visiteur peut encore envoyer", send(null, {}, "198.51.100.8"));
f = await flood(30, (i) => as(null, `insert into offers (title, company, url, active, proposed, source) values ('a','b',$1, false, true, 'Proposée par un étudiant')`, [`https://ex.test/f${i}`], "198.51.100.7"));
ok(`offres en boucle : ${f.passed} acceptées`, f.passed === 15);
f = await flood(200, (i) => put(null, `pending/aaaaaaaaaa${i}/1.jpg`));
ok(`photos en boucle : ${f.passed} acceptées`, f.passed < 150);
await db.query(`update storage.objects set created_at = now() - interval '2 hours', metadata = '{"size": 3145728}'`);
f = await flood(149, (i) => put(null, `pending/bbbbbbbbbb${i}/1.jpg`, 3145728));
ok(`place totale plafonnée : ${f.passed} acceptées de plus`, f.passed < 149);
if (!process.env.AVANT) ok("aucune adresse IP en clair dans le compteur", !JSON.stringify((await db.query(`select * from visitor_hits`)).rows).includes("198.51"));
console.log(ko ? `\n${ko} échec(s)` : "\nTout est bon.");
process.exit(ko ? 1 : 0);
