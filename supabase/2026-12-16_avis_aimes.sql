-- Cœurs sur les avis publiés : un par compte et par avis.
-- À exécuter une fois dans Supabase > SQL Editor, après 2026-12-14_comptes.sql. Les listes restent privées ;
-- seuls le nombre public et le fait que le compte connecté a déjà aimé l'avis sont exposés.

create table if not exists public.experience_likes (
  experience_id uuid not null references public.experiences (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (experience_id, user_id)
);
comment on table public.experience_likes is 'Cœurs privés des comptes étudiants sur les témoignages publiés.';
create index if not exists experience_likes_user_created on public.experience_likes (user_id, created_at desc);
alter table public.experience_likes enable row level security;
revoke all on public.experience_likes from anon, authenticated;

-- Seuls les comptes qui ont un avis publié peuvent connaître les compteurs ; aucun auteur de cœur n'est renvoyé.
create or replace function public.review_like_stats()
returns jsonb language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', e.id,
    'count', coalesce(c.n, 0),
    'liked', auth.uid() is not null and exists (
      select 1 from public.experience_likes mine
      where mine.experience_id = e.id and mine.user_id = auth.uid()
    ),
    'can_like', auth.uid() is null or not exists (
      select 1 from public.experience_owners own
      where own.experience_id = e.id and own.user_id = auth.uid()
    )
  ) order by e.created_at desc), '[]'::jsonb)
  from public.experiences e
  left join lateral (
    select count(*) as n from public.experience_likes l where l.experience_id = e.id
  ) c on true
  where e.status = 'published'
$$;

-- Un étudiant ne récupère que les identifiants de ses propres avis aimés, du plus récent au plus ancien.
create or replace function public.my_liked_review_ids()
returns jsonb language plpgsql stable security definer set search_path = public, pg_temp as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'Connecte-toi d''abord.'; end if;
  return (
    select coalesce(jsonb_agg(l.experience_id order by l.created_at desc), '[]'::jsonb)
    from public.experience_likes l
    join public.experiences e on e.id = l.experience_id
    where l.user_id = uid and e.status = 'published'
  );
end $$;

-- Le cœur est un signal d'utilité d'un témoignage, jamais une note d'entreprise.
-- Un seul cœur par compte et par avis ; les auteurs ne peuvent pas aimer leur propre avis.
create or replace function public.my_set_review_like(p_id uuid, p_liked boolean)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare
  uid uuid := auth.uid();
  liked boolean;
  n integer;
begin
  if uid is null then raise exception 'Connecte-toi d''abord.'; end if;
  if p_liked is null then raise exception 'Choisis si tu veux garder ce cœur.'; end if;
  perform pg_advisory_xact_lock(hashtextextended(uid::text || ':' || p_id::text, 0));
  if not exists (select 1 from public.experiences where id = p_id and status = 'published') then
    raise exception 'Avis introuvable.';
  end if;

  if p_liked then
    if exists (select 1 from public.experience_owners where experience_id = p_id and user_id = uid) then
      raise exception 'Tu ne peux pas aimer ton propre avis.';
    end if;
    insert into public.experience_likes (experience_id, user_id) values (p_id, uid) on conflict do nothing;
  else
    delete from public.experience_likes where experience_id = p_id and user_id = uid;
  end if;

  select exists (select 1 from public.experience_likes where experience_id = p_id and user_id = uid) into liked;
  select count(*) into n from public.experience_likes where experience_id = p_id;
  return jsonb_build_object('id', p_id, 'liked', liked, 'count', n);
end $$;

revoke all on function public.review_like_stats() from public, anon, authenticated;
grant execute on function public.review_like_stats() to anon, authenticated;
revoke all on function public.my_liked_review_ids() from public, anon, authenticated;
grant execute on function public.my_liked_review_ids() to authenticated;
revoke all on function public.my_set_review_like(uuid, boolean) from public, anon, authenticated;
grant execute on function public.my_set_review_like(uuid, boolean) to authenticated;
