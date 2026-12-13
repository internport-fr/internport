-- Stagavis : comptes étudiants (connexion par code ou lien reçu par e-mail, sans mot de passe).
-- À exécuter une fois dans Supabase > SQL Editor, après 2026-12-07_espace_validation.sql
-- et 2026-12-08_comptes_alertes.sql. N'efface aucune donnée et peut être relancé.
--
-- Principe : un compte = un utilisateur Supabase Auth. Le navigateur ne lit ni n'écrit
-- directement les tables du compte : tout passe par les fonctions my_* ci-dessous, qui ne
-- touchent qu'au compte connecté (auth.uid()). Les règles ajoutées commencent par « stagavis_ ».

-- 1. Profil : prénom, LinkedIn, photo de profil (validée par l'équipe), dernière visite.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  first_name text check (first_name is null or char_length(first_name) <= 40),
  linkedin text check (linkedin is null or char_length(linkedin) <= 200),
  avatar text,          -- photo validée : bucket photos, dossier avatars/
  avatar_pending text,  -- photo en attente : bucket photos-pending, dossier profiles/<id>/
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table public.profiles is 'Profil des comptes étudiants. Lecture : le titulaire et les admins. Écriture : fonctions my_* et admin_avatar_decide.';
alter table public.profiles enable row level security;
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
drop policy if exists "stagavis_profiles_read" on public.profiles;
create policy "stagavis_profiles_read" on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_admin());

-- 2. À qui appartient un avis (rempli automatiquement quand un étudiant connecté envoie le questionnaire).
create table if not exists public.experience_owners (
  experience_id uuid primary key references public.experiences (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists experience_owners_user on public.experience_owners (user_id);
alter table public.experience_owners enable row level security;
revoke all on public.experience_owners from anon, authenticated;

create or replace function public.experience_set_owner()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    insert into public.experience_owners (experience_id, user_id) values (new.id, auth.uid())
    on conflict do nothing;
  end if;
  return new;
end $$;
drop trigger if exists stagavis_experience_owner on public.experiences;
create trigger stagavis_experience_owner after insert on public.experiences
  for each row execute function public.experience_set_owner();

-- 3. Alertes : un compte alertes peut être relié à un compte étudiant ; critères zone et domaine en plus des pays.
alter table public.alert_accounts add column if not exists user_id uuid unique references auth.users (id) on delete cascade;
alter table public.alert_accounts add column if not exists zones text[] not null default '{}';
alter table public.alert_accounts add column if not exists domains text[] not null default '{}';

-- 4. Photos : un étudiant connecté dépose sa photo de profil dans photos-pending/profiles/<son id>/,
--    et voit (ou retire) ses propres photos en attente. Les règles « internport_ » existantes restent.
create or replace function public.owns_pending(p_name text)
returns boolean language sql stable security definer set search_path = public as $$
  select auth.uid() is not null and (
    (split_part(p_name, '/', 1) = 'profiles' and split_part(p_name, '/', 2) = auth.uid()::text)
    or exists (
      select 1 from public.experiences e
      join public.experience_owners o on o.experience_id = e.id
      where o.user_id = auth.uid()
        and (coalesce(e.details -> 'pending_photos', '[]'::jsonb) ? p_name or e.details ->> 'avatar_pending' = p_name)
    )
  )
$$;
revoke all on function public.owns_pending(text) from public;
grant execute on function public.owns_pending(text) to authenticated;

drop policy if exists "stagavis_profile_upload" on storage.objects;
create policy "stagavis_profile_upload" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'photos-pending' and (storage.foldername(name))[1] = 'profiles' and (storage.foldername(name))[2] = auth.uid()::text);
drop policy if exists "stagavis_pending_owner_read" on storage.objects;
create policy "stagavis_pending_owner_read" on storage.objects
  for select to authenticated using (bucket_id = 'photos-pending' and public.owns_pending(name));
drop policy if exists "stagavis_pending_owner_delete" on storage.objects;
create policy "stagavis_pending_owner_delete" on storage.objects
  for delete to authenticated using (bucket_id = 'photos-pending' and public.owns_pending(name));

-- 5. Fonctions du compte connecté.

-- Ouvre le compte (crée le profil, relie un ancien compte alertes de la même adresse) et le renvoie.
create or replace function public.my_account()
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  mail text := lower(coalesce(auth.jwt() ->> 'email', ''));
  p public.profiles;
  a public.alert_accounts;
begin
  if uid is null then raise exception 'Connecte-toi d''abord.'; end if;
  insert into profiles (id) values (uid) on conflict do nothing;
  if mail <> '' then
    if exists (select 1 from alert_accounts where user_id = uid) then
      -- Adresse changée : le compte alertes suit (et un ancien compte orphelin de la même adresse disparaît).
      delete from alert_accounts where user_id is null and lower(email) = mail;
      update alert_accounts set email = mail where user_id = uid and email <> mail;
    else
      update alert_accounts set user_id = uid, confirmed_at = coalesce(confirmed_at, now())
      where user_id is null and lower(email) = mail;
    end if;
  end if;
  select * into p from profiles where id = uid;
  select * into a from alert_accounts where user_id = uid;
  return jsonb_build_object(
    'email', mail,
    'first_name', p.first_name,
    'linkedin', p.linkedin,
    'avatar', p.avatar,
    'avatar_pending', p.avatar_pending,
    'last_seen_at', p.last_seen_at,
    'created_at', p.created_at,
    'alerts', case when a.id is null then null else jsonb_build_object(
      'countries', a.countries, 'zones', a.zones, 'domains', a.domains,
      'want_reviews', a.want_reviews, 'want_offers', a.want_offers) end
  );
end $$;

-- Préférences d'alertes (pays, zones, domaines, types de mails). Adresse déjà vérifiée par la connexion.
create or replace function public.my_alerts_save(p_countries text[], p_zones text[], p_domains text[], p_reviews boolean, p_offers boolean)
returns boolean language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  mail text := lower(coalesce(auth.jwt() ->> 'email', ''));
begin
  if uid is null or mail = '' then raise exception 'Connecte-toi d''abord.'; end if;
  if cardinality(coalesce(p_countries, '{}')) > 60 or cardinality(coalesce(p_zones, '{}')) > 20 or cardinality(coalesce(p_domains, '{}')) > 30 then
    raise exception 'Trop de critères.';
  end if;
  perform public.my_account();
  if exists (select 1 from alert_accounts where user_id = uid) then
    update alert_accounts set
      countries = alert_clean_countries(p_countries), zones = alert_clean_countries(p_zones), domains = alert_clean_countries(p_domains),
      want_reviews = coalesce(p_reviews, false), want_offers = coalesce(p_offers, false),
      confirmed_at = coalesce(confirmed_at, now())
    where user_id = uid;
  else
    insert into alert_accounts (email, user_id, countries, zones, domains, want_reviews, want_offers, confirmed_at)
    values (mail, uid, alert_clean_countries(p_countries), alert_clean_countries(p_zones), alert_clean_countries(p_domains),
      coalesce(p_reviews, false), coalesce(p_offers, false), now());
  end if;
  return true;
end $$;

-- Notifications dans le site : « vu jusqu'à maintenant ».
create or replace function public.my_seen()
returns timestamptz language plpgsql security definer set search_path = public as $$
declare t timestamptz;
begin
  if auth.uid() is null then raise exception 'Connecte-toi d''abord.'; end if;
  update profiles set last_seen_at = now() where id = auth.uid() returning last_seen_at into t;
  return t;
end $$;

-- Prénom et LinkedIn. Les avis signés du compte prennent le nouveau prénom (visible après la reconstruction du site).
create or replace function public.my_profile_save(p_first_name text, p_linkedin text)
returns boolean language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  fn text := nullif(btrim(p_first_name), '');
  li text := nullif(btrim(p_linkedin), '');
begin
  if uid is null then raise exception 'Connecte-toi d''abord.'; end if;
  if fn is not null and fn !~ '^[[:alpha:]][[:alpha:] ''.-]{0,39}$' then
    raise exception 'Ton prénom ne peut contenir que des lettres, des espaces, des apostrophes et des tirets (40 caractères maximum).';
  end if;
  if li is not null and li !~* '^https?://' then li := 'https://' || li; end if;
  if li is not null and li !~* '^https://([a-z0-9-]+\.)?linkedin\.com/[^ ]{1,180}$' then
    raise exception 'Le lien LinkedIn doit ressembler à linkedin.com/in/ton-profil.';
  end if;
  perform public.my_account();
  update profiles set first_name = fn, linkedin = li, updated_at = now() where id = uid;
  update experiences e set
    author_display = case when coalesce((e.details ->> 'show_name')::boolean, e.author_display is not null) then fn else e.author_display end,
    details = case
      when coalesce((e.details ->> 'linkedin_ok')::boolean, false) and li is not null then jsonb_set(coalesce(e.details, '{}'::jsonb), '{linkedin}', to_jsonb(li))
      when coalesce((e.details ->> 'linkedin_ok')::boolean, false) then coalesce(e.details, '{}'::jsonb) - 'linkedin'
      else e.details end
  from experience_owners o
  where o.experience_id = e.id and o.user_id = uid;
  return true;
end $$;

-- Photo de profil envoyée (en attente de validation par l'équipe).
create or replace function public.my_avatar_set(p_path text)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Connecte-toi d''abord.'; end if;
  if p_path !~ ('^profiles/' || auth.uid()::text || '/[a-z0-9-]{1,60}\.jpg$') then raise exception 'Photo invalide.'; end if;
  perform public.my_account();
  update profiles set avatar_pending = p_path, updated_at = now() where id = auth.uid();
  return true;
end $$;

-- Retirer sa photo de profil (validée ou en attente), aussi sur ses avis.
create or replace function public.my_avatar_remove()
returns boolean language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); old text;
begin
  if uid is null then raise exception 'Connecte-toi d''abord.'; end if;
  select avatar into old from profiles where id = uid;
  update profiles set avatar = null, avatar_pending = null, updated_at = now() where id = uid;
  if old is not null then
    update experiences e set details = coalesce(e.details, '{}'::jsonb) - 'avatar'
    from experience_owners o
    where o.experience_id = e.id and o.user_id = uid and e.details ->> 'avatar' = old;
  end if;
  return true;
end $$;

-- Ses avis, publiés ou non, avec leurs photos.
create or replace function public.my_reviews()
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', e.id, 'created_at', e.created_at, 'status', e.status,
    'company', e.company, 'role', e.role, 'type', e.type, 'duration', e.duration,
    'city', e.city, 'country', e.country, 'rating', e.rating, 'author_display', e.author_display,
    'show_name', coalesce((e.details ->> 'show_name')::boolean, e.author_display is not null),
    'score', e.details -> 'score', 'year', e.details -> 'year',
    'photos', coalesce(e.details -> 'photos', '[]'::jsonb),
    'pending_photos', coalesce(e.details -> 'pending_photos', '[]'::jsonb),
    'photo_alts', coalesce(e.details -> 'photo_alts', '{}'::jsonb)
  ) order by e.created_at desc), '[]'::jsonb)
  from experiences e
  join experience_owners o on o.experience_id = e.id
  where o.user_id = auth.uid()
$$;

-- Ajouter des photos (avec leur description facultative) à un de ses avis : elles passent par la validation.
create or replace function public.my_review_add_photos(p_id uuid, p_photos jsonb)
returns boolean language plpgsql security definer set search_path = public as $$
declare d jsonb; item jsonb; paths jsonb := '[]'::jsonb; alts jsonb; alt text;
begin
  if auth.uid() is null or not exists (select 1 from experience_owners where experience_id = p_id and user_id = auth.uid()) then
    raise exception 'Avis introuvable.';
  end if;
  select coalesce(details, '{}'::jsonb) into d from experiences where id = p_id;
  alts := coalesce(d -> 'photo_alts', '{}'::jsonb);
  for item in select value from jsonb_array_elements(coalesce(p_photos, '[]'::jsonb)) loop
    if coalesce(item ->> 'path', '') !~ '^pending/[a-z0-9-]{1,60}/[0-9]{1,2}\.jpg$' then raise exception 'Photo invalide.'; end if;
    paths := paths || to_jsonb(item ->> 'path');
    alt := nullif(btrim(coalesce(item ->> 'alt', '')), '');
    if alt is not null then alts := alts || jsonb_build_object(item ->> 'path', left(alt, 200)); end if;
  end loop;
  if jsonb_array_length(coalesce(d -> 'pending_photos', '[]'::jsonb)) + jsonb_array_length(coalesce(d -> 'photos', '[]'::jsonb)) + jsonb_array_length(paths) > 12 then
    raise exception '12 photos maximum par avis.';
  end if;
  update experiences set details = d || jsonb_build_object(
    'pending_photos', coalesce(d -> 'pending_photos', '[]'::jsonb) || paths,
    'photo_alts', alts,
    'photos_waiting', true)
  where id = p_id;
  return true;
end $$;

-- Décrire une de ses photos (texte alternatif, utile à Google et aux lecteurs d'écran).
create or replace function public.my_photo_alt(p_id uuid, p_path text, p_alt text)
returns boolean language plpgsql security definer set search_path = public as $$
declare d jsonb; alt text := left(nullif(btrim(coalesce(p_alt, '')), ''), 200);
begin
  if auth.uid() is null or not exists (select 1 from experience_owners where experience_id = p_id and user_id = auth.uid()) then
    raise exception 'Avis introuvable.';
  end if;
  select coalesce(details, '{}'::jsonb) into d from experiences where id = p_id;
  if not (coalesce(d -> 'photos', '[]'::jsonb) ? p_path or coalesce(d -> 'pending_photos', '[]'::jsonb) ? p_path) then
    raise exception 'Photo introuvable.';
  end if;
  update experiences set details = d || jsonb_build_object('photo_alts',
    case when alt is null then coalesce(d -> 'photo_alts', '{}'::jsonb) - p_path
    else coalesce(d -> 'photo_alts', '{}'::jsonb) || jsonb_build_object(p_path, alt) end)
  where id = p_id;
  return true;
end $$;

-- Afficher ou masquer son prénom (et sa photo de profil) sur un de ses avis.
create or replace function public.my_review_set_name(p_id uuid, p_show boolean)
returns boolean language plpgsql security definer set search_path = public as $$
declare p public.profiles;
begin
  if auth.uid() is null or not exists (select 1 from experience_owners where experience_id = p_id and user_id = auth.uid()) then
    raise exception 'Avis introuvable.';
  end if;
  select * into p from profiles where id = auth.uid();
  if coalesce(p_show, false) and p.first_name is null then raise exception 'Ajoute d''abord ton prénom dans ton profil.'; end if;
  update experiences set
    author_display = case when coalesce(p_show, false) then p.first_name else null end,
    details = case when coalesce(p_show, false) and p.avatar is not null
      then coalesce(details, '{}'::jsonb) || jsonb_build_object('show_name', true, 'avatar', p.avatar)
      else (coalesce(details, '{}'::jsonb) - 'avatar') || jsonb_build_object('show_name', coalesce(p_show, false)) end
  where id = p_id;
  return true;
end $$;

-- Rattacher à son compte un avis envoyé juste avant sans être connecté (jeton gardé dans le navigateur).
-- Le jeton est retiré dès le rattachement, et à la publication par l'espace admin.
create or replace function public.my_review_claim(p_claim text)
returns boolean language plpgsql security definer set search_path = public as $$
declare eid uuid;
begin
  if auth.uid() is null then raise exception 'Connecte-toi d''abord.'; end if;
  if coalesce(p_claim, '') !~ '^[a-z0-9-]{20,60}$' then return false; end if;
  select e.id into eid from experiences e
  where e.details ->> 'claim' = p_claim and e.created_at > now() - interval '30 days'
    and not exists (select 1 from experience_owners o where o.experience_id = e.id)
  limit 1;
  if eid is null then return false; end if;
  insert into experience_owners (experience_id, user_id) values (eid, auth.uid()) on conflict do nothing;
  update experiences set details = details - 'claim' where id = eid;
  return true;
end $$;

-- 6. Admins : valider ou refuser une photo de profil (la copie du fichier est faite par l'espace admin).
create or replace function public.admin_avatar_decide(p_user uuid, p_avatar text)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Réservé à l''équipe.'; end if;
  if p_avatar is not null and p_avatar !~ '^avatars/[a-z0-9-]{1,80}\.jpg$' then raise exception 'Chemin invalide.'; end if;
  update profiles set avatar = coalesce(p_avatar, avatar), avatar_pending = null, updated_at = now() where id = p_user;
  if p_avatar is not null then
    update experiences e set details = coalesce(e.details, '{}'::jsonb) || jsonb_build_object('avatar', p_avatar)
    from experience_owners o
    where o.experience_id = e.id and o.user_id = p_user
      and coalesce((e.details ->> 'show_name')::boolean, e.author_display is not null);
  end if;
  return true;
end $$;

-- Supprimer son compte : ses avis restent publiés, mais anonymes (sans prénom, photo de profil ni LinkedIn).
create or replace function public.my_account_delete()
returns boolean language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'Connecte-toi d''abord.'; end if;
  update experiences e set author_display = null,
    details = (coalesce(e.details, '{}'::jsonb) - 'avatar' - 'linkedin') || '{"show_name": false, "linkedin_ok": false}'::jsonb
  from experience_owners o
  where o.experience_id = e.id and o.user_id = uid;
  delete from auth.users where id = uid;
  return true;
end $$;

-- Envoi quotidien des alertes : la fonction alerts vérifie l'appel avec un secret rangé dans le coffre de la base
-- (voir 2026-12-14_alertes_quotidiennes.sql), jamais copié ailleurs.
create or replace function public.alerts_cron_ok(p_secret text)
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(p_secret, '') <> '' and exists (select 1 from vault.decrypted_secrets where name = 'stagavis_cron_secret' and decrypted_secret = p_secret)
$$;
revoke all on function public.alerts_cron_ok(text) from public, anon, authenticated;
grant execute on function public.alerts_cron_ok(text) to service_role;

-- 7. Droits : seules les fonctions sont appelables, et seulement une fois connecté.
do $$
declare f text;
begin
  foreach f in array array[
    'my_account()', 'my_alerts_save(text[], text[], text[], boolean, boolean)', 'my_seen()',
    'my_profile_save(text, text)', 'my_avatar_set(text)', 'my_avatar_remove()', 'my_reviews()',
    'my_review_add_photos(uuid, jsonb)', 'my_photo_alt(uuid, text, text)', 'my_review_set_name(uuid, boolean)',
    'my_account_delete()', 'my_review_claim(text)', 'admin_avatar_decide(uuid, text)'
  ] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
revoke all on function public.experience_set_owner() from public, anon, authenticated;
