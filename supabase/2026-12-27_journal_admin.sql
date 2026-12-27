-- Stagavis : onglet « À savoir » de /admin (nouveautés, messages reçus, alertes à traiter).
-- À exécuter une fois dans Supabase > SQL Editor, après 2026-12-07_espace_validation.sql (fonction is_admin).
-- N'efface aucune donnée et peut être relancé.
-- Seule l'équipe lit ces lignes ; depuis le site, elle peut seulement les marquer comme traitées.
-- Les lignes sont ajoutées depuis le SQL Editor. Jamais de code de connexion ni de mot de passe dedans.

create table if not exists public.admin_journal (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  level text not null check (level in ('urgent', 'todo', 'info', 'ignore')),
  source text check (char_length(source) <= 60),
  title text not null check (char_length(title) <= 160),
  body text check (char_length(body) <= 2000),
  url text check (url ~ '^(https://|/)'),
  ref text unique, -- repère stable : le même sujet n'est jamais ajouté deux fois
  done_at timestamptz
);
create index if not exists admin_journal_at on public.admin_journal (created_at desc);
alter table public.admin_journal enable row level security;
revoke all on public.admin_journal from public, anon, authenticated;
grant select, update (done_at) on public.admin_journal to authenticated;

drop policy if exists "stagavis_journal_admin_read" on public.admin_journal;
create policy "stagavis_journal_admin_read" on public.admin_journal
  for select to authenticated using (public.is_admin());
drop policy if exists "stagavis_journal_admin_update" on public.admin_journal;
create policy "stagavis_journal_admin_update" on public.admin_journal
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
