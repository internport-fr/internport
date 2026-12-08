-- Comptes « alertes » : un étudiant laisse son email, coche des pays, et reçoit
--  - les nouveaux témoignages publiés dans ces pays ;
--  - les nouvelles offres de stage (dans ces pays, ou toutes s'il n'en coche aucun).
-- Pas de mot de passe : chaque compte a un lien secret (token) envoyé par email
-- pour confirmer, modifier ses pays ou supprimer son compte.
-- La table n'est lisible par personne depuis le navigateur : tout passe par les
-- fonctions ci-dessous, qui ne renvoient jamais la liste des inscrits.

create table if not exists public.alert_accounts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  email text not null unique check (char_length(email) <= 254 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  first_name text check (char_length(first_name) <= 40),
  countries text[] not null default '{}' check (cardinality(countries) <= 60),
  want_reviews boolean not null default true,
  want_offers boolean not null default true,
  token uuid not null unique default gen_random_uuid(),
  consent_at timestamptz not null default now(),
  confirmed_at timestamptz,
  confirm_sent_at timestamptz,
  last_reviews_sent_at timestamptz not null default now(),
  last_offers_sent_at timestamptz not null default now()
);
comment on table public.alert_accounts is 'Comptes alertes email (témoignages par pays, offres). Données personnelles : email et prénom facultatif. Accès uniquement par les fonctions alert_*.';

alter table public.alert_accounts enable row level security;
revoke all on public.alert_accounts from anon, authenticated;

-- Nettoie une liste de pays envoyée par le navigateur.
create or replace function public.alert_clean_countries(p text[])
returns text[] language sql immutable set search_path = public as $$
  select coalesce(array_agg(distinct left(trim(c), 80)) filter (where trim(c) <> ''), '{}')
  from unnest(coalesce(p, '{}')) as c
$$;

-- Inscription. Renvoie le lien secret pour un nouveau compte.
-- Si l'email existe déjà, ne modifie rien et ne renvoie rien (on ne peut pas
-- changer les alertes de quelqu'un d'autre en connaissant son email).
create or replace function public.alert_signup(p_email text, p_first_name text, p_countries text[], p_reviews boolean, p_offers boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare t uuid;
begin
  if (select count(*) from alert_accounts where created_at > now() - interval '1 hour') > 300 then
    raise exception 'Trop d''inscriptions en ce moment, réessaie dans une heure.';
  end if;
  if not coalesce(p_reviews, false) and not coalesce(p_offers, false) then
    raise exception 'Choisis au moins un type de mail.';
  end if;
  insert into alert_accounts (email, first_name, countries, want_reviews, want_offers)
  values (lower(trim(p_email)), nullif(left(trim(coalesce(p_first_name, '')), 40), ''), alert_clean_countries(p_countries), coalesce(p_reviews, true), coalesce(p_offers, true))
  on conflict (email) do nothing
  returning token into t;
  if t is null then return jsonb_build_object('status', 'exists'); end if;
  return jsonb_build_object('status', 'created', 'token', t);
end $$;

-- Lecture de son propre compte, avec le lien secret.
create or replace function public.alert_get(p_token uuid)
returns jsonb language sql security definer set search_path = public as $$
  select jsonb_build_object('email', email, 'first_name', first_name, 'countries', countries,
    'want_reviews', want_reviews, 'want_offers', want_offers, 'confirmed', confirmed_at is not null)
  from alert_accounts where token = p_token
$$;

create or replace function public.alert_update(p_token uuid, p_first_name text, p_countries text[], p_reviews boolean, p_offers boolean)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if not coalesce(p_reviews, false) and not coalesce(p_offers, false) then
    raise exception 'Choisis au moins un type de mail, ou supprime ton compte.';
  end if;
  update alert_accounts set first_name = nullif(left(trim(coalesce(p_first_name, '')), 40), ''),
    countries = alert_clean_countries(p_countries), want_reviews = coalesce(p_reviews, true), want_offers = coalesce(p_offers, true)
  where token = p_token;
  return found;
end $$;

create or replace function public.alert_confirm(p_token uuid)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  update alert_accounts set confirmed_at = coalesce(confirmed_at, now()),
    last_reviews_sent_at = case when confirmed_at is null then now() else last_reviews_sent_at end,
    last_offers_sent_at = case when confirmed_at is null then now() else last_offers_sent_at end
  where token = p_token;
  return found;
end $$;

-- Suppression définitive du compte (désinscription en un clic).
create or replace function public.alert_delete(p_token uuid)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  delete from alert_accounts where token = p_token;
  return found;
end $$;

revoke all on function public.alert_signup(text, text, text[], boolean, boolean) from public;
revoke all on function public.alert_get(uuid) from public;
revoke all on function public.alert_update(uuid, text, text[], boolean, boolean) from public;
revoke all on function public.alert_confirm(uuid) from public;
revoke all on function public.alert_delete(uuid) from public;
grant execute on function public.alert_signup(text, text, text[], boolean, boolean) to anon, authenticated;
grant execute on function public.alert_get(uuid) to anon, authenticated;
grant execute on function public.alert_update(uuid, text, text[], boolean, boolean) to anon, authenticated;
grant execute on function public.alert_confirm(uuid) to anon, authenticated;
grant execute on function public.alert_delete(uuid) to anon, authenticated;

-- Témoignages et offres déjà annoncés par email : chaque élément n'est envoyé
-- qu'une fois, au premier envoi qui suit sa publication. Tout ce qui était en
-- ligne le 8 décembre 2026 est marqué comme déjà annoncé.
create table if not exists public.alert_announced (
  kind text not null check (kind in ('review','offer')),
  item_id uuid not null,
  announced_at timestamptz not null default now(),
  primary key (kind, item_id)
);
alter table public.alert_announced enable row level security;
revoke all on public.alert_announced from anon, authenticated;
insert into public.alert_announced (kind, item_id) select 'review', id from public.experiences where status = 'published' on conflict do nothing;
insert into public.alert_announced (kind, item_id) select 'offer', id from public.offers where active on conflict do nothing;
