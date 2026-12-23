-- Stagavis : les réponses réservées à l'équipe ne sont plus lisibles dans les avis publiés.
-- À exécuter une fois dans Supabase > SQL Editor (après 2026-12-18_messagerie.sql). Peut être relancé.
--
-- Pourquoi : un avis publié est lisible par tout le monde, avec toute sa colonne `details`. Elle contenait encore
--   * claim     : le jeton qui rattache l'avis au compte de son auteur (quelqu'un d'autre pouvait s'en servir) ;
--   * recommend : la réponse à « Tu le recommanderais ? », promise à l'équipe seulement ;
--   * score, scores et la colonne rating : l'ancienne note, qui n'est plus affichée.
--
-- Maintenant, dès qu'un avis est « published » (par /admin, par un import ou à la main) :
--   * le jeton est effacé ;
--   * les réponses privées sont déplacées dans experience_private, que seuls les admins peuvent lire.
-- Un avis en attente ne change pas : seuls les admins le voient, et son auteur peut encore le rattacher à son compte.

-- 1. Réponses privées des avis publiés.
create table if not exists public.experience_private (
  experience_id uuid primary key,
  rating text,
  answers jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
-- Contrôle repoussé à la fin de la transaction : un avis importé directement en « published » passe aussi.
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'experience_private_experience_id_fkey') then
    alter table public.experience_private
      add constraint experience_private_experience_id_fkey
      foreign key (experience_id) references public.experiences (id) on delete cascade
      deferrable initially deferred;
  end if;
end $$;

alter table public.experience_private enable row level security;
revoke all on public.experience_private from anon, authenticated;
grant select on public.experience_private to authenticated;
drop policy if exists "internport_private_admin_read" on public.experience_private;
create policy "internport_private_admin_read" on public.experience_private
  for select to authenticated using (public.is_admin());

-- 2. À chaque enregistrement d'un avis publié : ranger le privé, effacer le jeton.
create or replace function public.stagavis_experience_private()
returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
declare keep jsonb;
begin
  if new.status is distinct from 'published' then return new; end if;
  if new.details is not null and jsonb_typeof(new.details) = 'object' then
    select coalesce(jsonb_object_agg(key, value), '{}'::jsonb) into keep
      from jsonb_each(new.details) where key in ('recommend', 'score', 'scores');
    new.details := new.details - 'claim' - 'recommend' - 'score' - 'scores';
  else
    keep := '{}'::jsonb;
  end if;
  if new.rating is not null or keep <> '{}'::jsonb then
    insert into public.experience_private as p (experience_id, rating, answers)
    values (new.id, new.rating::text, keep)
    on conflict (experience_id) do update
      set rating = coalesce(excluded.rating, p.rating), answers = p.answers || excluded.answers, updated_at = now();
    new.rating := null;
  end if;
  return new;
end $$;
revoke all on function public.stagavis_experience_private() from public, anon, authenticated;

alter table public.experiences alter column rating drop not null;

drop trigger if exists stagavis_experience_private on public.experiences;
create trigger stagavis_experience_private
  before insert or update on public.experiences
  for each row execute function public.stagavis_experience_private();

-- 3. Les avis déjà publiés : un enregistrement à l'identique fait passer chacun par la règle ci-dessus.
update public.experiences set status = status
where status = 'published'
  and (rating is not null or coalesce(details, '{}'::jsonb) ?| array['claim', 'recommend', 'score', 'scores']);
