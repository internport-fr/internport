-- Stagavis : protection de la base contre les envois abusifs et les photos privées.
-- À exécuter une fois dans Supabase > SQL Editor, après 2026-12-23_reponses_privees.sql.
-- N'efface aucun avis, compte ni photo, et peut être relancé. Essai complet : node scripts/test-securite.mjs
--
-- Ce que ça corrige :
--   1. Photos en attente : un compte pouvait citer dans son propre avis le chemin de la photo de quelqu'un d'autre
--      (ce chemin est lisible sur un avis publié), puis la voir et l'effacer avant sa relecture.
--   2. Envois en boucle : le questionnaire, les offres, les signalements et les photos n'avaient aucune limite côté base.
--   3. Contenu piégé : un visiteur pouvait remplir des champs réservés à l'équipe (photos publiées, date, note…).
--   4. Ancienne inscription aux alertes : plus utilisée par le site, elle permettait d'inscrire l'adresse d'autrui,
--      de lui faire envoyer un mail et de savoir si elle avait un compte.
-- L'équipe (/admin), les imports faits ici à la main et les fonctions du serveur ne sont pas concernés par les limites.

-- 1. Compteur d'envois. L'adresse IP n'est jamais enregistrée : seulement une empreinte avec un secret,
--    différente chaque jour, effacée au bout de deux heures au plus (tâche stagavis-limites).
create table if not exists public.visitor_hits (
  kind text not null,
  who text,
  at timestamptz not null default now()
);
create index if not exists visitor_hits_kind_at on public.visitor_hits (kind, at);
alter table public.visitor_hits enable row level security;
revoke all on public.visitor_hits from public, anon, authenticated;
comment on table public.visitor_hits is 'Limite d''envois par heure (avis, offres, signalements). Empreinte d''adresse IP gardée deux heures au plus.';

-- Vrai si la demande vient du site (visiteur ou étudiant connecté), faux pour l'équipe, le SQL Editor et le serveur.
create or replace function public.stagavis_is_visitor()
returns boolean language sql stable set search_path = public, pg_temp as $$
  select coalesce(current_setting('role', true), '') in ('anon', 'authenticated') and not public.is_admin()
$$;
revoke all on function public.stagavis_is_visitor() from public, anon, authenticated;

create or replace function public.stagavis_limit(p_kind text, p_each integer, p_all integer)
returns void language plpgsql security definer set search_path = public, pg_temp as $$
declare ip text; secret text; w text;
begin
  -- cf-connecting-ip est écrit par le réseau de Supabase ; x-forwarded-for, lui, peut être inventé par l'appelant.
  begin ip := nullif(current_setting('request.headers', true), '')::json ->> 'cf-connecting-ip'; exception when others then ip := null; end;
  if ip is not null then
    begin select decrypted_secret into secret from vault.decrypted_secrets where name = 'stagavis_cron_secret'; exception when others then secret := null; end;
    if secret is not null then w := encode(sha256(convert_to(secret || current_date::text || ip, 'UTF8')), 'hex'); end if;
  end if;
  perform pg_advisory_xact_lock(hashtextextended('stagavis-limit:' || p_kind, 0));
  if (select count(*) from visitor_hits where kind = p_kind and at > now() - interval '1 hour') >= p_all
     or (w is not null and (select count(*) from visitor_hits where kind = p_kind and who = w and at > now() - interval '1 hour') >= p_each) then
    raise exception 'Beaucoup d''envois en ce moment. Réessaie dans une heure.' using errcode = 'PT429';
  end if;
  insert into visitor_hits (kind, who) values (p_kind, w);
end $$;
revoke all on function public.stagavis_limit(text, integer, integer) from public, anon, authenticated;

select cron.unschedule('stagavis-limites') where exists (select 1 from cron.job where jobname = 'stagavis-limites');
select cron.schedule('stagavis-limites', '*/30 * * * *', $cron$ delete from public.visitor_hits where at < now() - interval '1 hour' $cron$);

-- 2. Avis : contrôle à l'envoi, et à chaque ajout de photos par l'auteur.
create or replace function public.stagavis_guard_experience()
returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
declare p text; before_paths jsonb := '[]'::jsonb;
begin
  if not public.stagavis_is_visitor() then return new; end if;

  if tg_op = 'INSERT' then
    -- 40 par heure et par connexion : une classe entière peut répondre depuis le même Wi-Fi.
    perform public.stagavis_limit('avis', 40, 200);
    new.id := gen_random_uuid();
    new.created_at := now();
    if new.details is not null then
      if jsonb_typeof(new.details) <> 'object' then raise exception 'Réponses invalides.'; end if;
      if octet_length(new.details::text) > 20000 then raise exception 'Réponses trop longues.'; end if;
      -- Champs remplis par l'équipe ou par d'anciens questionnaires, jamais par un envoi du site.
      new.details := new.details - array['photos', 'avatar', 'photos_waiting', 'tasks', 'score', 'scores'];
      if new.details ? 'pupil' and coalesce(new.details ->> 'pupil', '') not in ('3e', '2de') then new.details := new.details - 'pupil'; end if;
      if new.details ? 'claim' and coalesce(new.details ->> 'claim', '') !~ '^[a-z0-9-]{20,60}$' then new.details := new.details - 'claim'; end if;
      if new.details ? 'upload_id' and coalesce(new.details ->> 'upload_id', '') !~ '^[a-z0-9-]{10,60}$' then new.details := new.details - 'upload_id'; end if;
    end if;
  else
    before_paths := coalesce(old.details -> 'pending_photos', '[]'::jsonb) || coalesce(old.details -> 'avatar_pending', '[]'::jsonb);
  end if;

  if new.details is null or jsonb_typeof(new.details) <> 'object' then return new; end if;
  if jsonb_typeof(coalesce(new.details -> 'pending_photos', '[]'::jsonb)) <> 'array'
     or jsonb_array_length(coalesce(new.details -> 'pending_photos', '[]'::jsonb)) > 12 then
    raise exception 'Photo invalide.';
  end if;
  for p in
    select value from jsonb_array_elements_text(coalesce(new.details -> 'pending_photos', '[]'::jsonb))
    union select new.details ->> 'avatar_pending' where new.details ->> 'avatar_pending' is not null
  loop
    continue when before_paths ? p;
    if p is null or p !~ '^pending/[a-z0-9-]{10,60}/([0-9]{1,2}|avatar)\.jpg$' then raise exception 'Photo invalide.'; end if;
    -- Une photo n'appartient qu'à un seul avis : personne ne peut s'attribuer celle d'un autre.
    if exists (select 1 from experiences e where e.id <> new.id
        and (coalesce(e.details -> 'pending_photos', '[]'::jsonb) ? p or e.details ->> 'avatar_pending' = p)) then
      raise exception 'Photo invalide.';
    end if;
  end loop;
  return new;
end $$;
revoke all on function public.stagavis_guard_experience() from public, anon, authenticated;
drop trigger if exists stagavis_a_guard on public.experiences;
create trigger stagavis_a_guard before insert or update on public.experiences
  for each row execute function public.stagavis_guard_experience();

-- 3. Offres proposées et signalements.
create or replace function public.stagavis_guard_offer()
returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if not public.stagavis_is_visitor() then return new; end if;
  perform public.stagavis_limit('offre', 15, 100);
  new.id := gen_random_uuid();
  new.created_at := now();
  new.checked_at := now();
  if char_length(new.url) > 2000 then raise exception 'Lien trop long.'; end if;
  return new;
end $$;
revoke all on function public.stagavis_guard_offer() from public, anon, authenticated;
drop trigger if exists stagavis_a_guard on public.offers;
create trigger stagavis_a_guard before insert on public.offers
  for each row execute function public.stagavis_guard_offer();

create or replace function public.stagavis_guard_report()
returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if not public.stagavis_is_visitor() then return new; end if;
  perform public.stagavis_limit('signalement', 10, 100);
  new.id := gen_random_uuid();
  new.created_at := now();
  new.handled := false;
  new.resolved := false;
  if not exists (select 1 from experiences where id = new.experience_id and status = 'published') then
    raise exception 'Avis introuvable.';
  end if;
  return new;
end $$;
revoke all on function public.stagavis_guard_report() from public, anon, authenticated;
drop trigger if exists stagavis_a_guard on public.reports;
create trigger stagavis_a_guard before insert on public.reports
  for each row execute function public.stagavis_guard_report();

-- 4. Photos en attente : chemin au bon format, nombre par dossier, et place totale (l'offre gratuite s'arrête à 1 Go).
--    Une fois la limite atteinte, un avis part quand même, sans ses photos (le site le dit à l'auteur).
create or replace function public.stagavis_upload_ok(p_name text)
returns boolean language sql stable security definer set search_path = public, pg_temp as $$
  select (p_name ~ '^pending/[a-z0-9-]{10,60}/([0-9]{1,2}|avatar)\.jpg$' or p_name ~ '^profiles/[0-9a-f-]{36}/[a-z0-9-]{1,60}\.jpg$')
    and (select count(*) from storage.objects o where o.bucket_id = 'photos-pending'
      and starts_with(o.name, split_part(p_name, '/', 1) || '/' || split_part(p_name, '/', 2) || '/')) < 20
    and (select count(*) from storage.objects o where o.bucket_id = 'photos-pending' and o.created_at > now() - interval '1 hour') < 150
    and (select coalesce(sum((o.metadata ->> 'size')::bigint), 0) from storage.objects o where o.bucket_id = 'photos-pending') < 400 * 1024 * 1024
$$;
revoke all on function public.stagavis_upload_ok(text) from public;
grant execute on function public.stagavis_upload_ok(text) to anon, authenticated;

drop policy if exists "internport_pending_upload" on storage.objects;
create policy "internport_pending_upload" on storage.objects
  for insert to anon, authenticated
  with check (bucket_id = 'photos-pending' and (storage.foldername(name))[1] = 'pending' and public.stagavis_upload_ok(name));
drop policy if exists "stagavis_profile_upload" on storage.objects;
create policy "stagavis_profile_upload" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'photos-pending' and (storage.foldername(name))[1] = 'profiles'
    and (storage.foldername(name))[2] = auth.uid()::text and public.stagavis_upload_ok(name));

-- 5. Ancienne inscription aux alertes fermée. Les liens « modifier » et « supprimer » des anciens mails marchent toujours.
revoke all on function public.alert_signup(text, text, text[], boolean, boolean) from public, anon, authenticated;

-- 6. Droits au plus juste, en plus des règles d'accès (deux verrous au lieu d'un).
revoke all on public.admins, public.admin_settings, public.experiences, public.offers, public.reports from anon, authenticated;
grant select on public.admins to authenticated;
grant select, insert, update, delete on public.admin_settings to authenticated;
grant select, insert on public.experiences, public.offers to anon;
grant select, insert, update, delete on public.experiences, public.offers to authenticated;
grant insert on public.reports to anon;
grant select, insert, update, delete on public.reports to authenticated;
revoke all on function public.owns_pending(text) from anon;
