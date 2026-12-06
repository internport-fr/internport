-- Internport : espace de validation des avis et des photos.
-- À exécuter une fois dans Supabase > SQL Editor. Ce fichier contient aussi la migration précédente
-- (colonne details) : il suffit de lancer celui-ci. Il n'efface aucune donnée et peut être relancé.
-- Les règles ajoutées portent toutes un nom qui commence par « internport_ » : elles s'ajoutent
-- aux règles existantes sans les remplacer.

-- 1. Réponses détaillées du questionnaire (note sur 5, journée, ville, photos…)
alter table public.experiences add column if not exists details jsonb;

-- 2. Les administrateurs (par adresse email). Ajoute les vôtres en bas de ce fichier.
create table if not exists public.admins (
  email text primary key,
  added_at timestamptz not null default now()
);
alter table public.admins enable row level security;

create or replace function public.is_admin()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins a
    where lower(a.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;
grant execute on function public.is_admin() to anon, authenticated;

drop policy if exists "internport_admins_self" on public.admins;
create policy "internport_admins_self" on public.admins
  for select to authenticated
  using (lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));
grant select on public.admins to authenticated;

-- 3. Les avis : les admins voient tout (y compris « pending » et « rejected ») et peuvent modifier.
grant select, update, delete on public.experiences to authenticated;
drop policy if exists "internport_admin_read" on public.experiences;
create policy "internport_admin_read" on public.experiences
  for select to authenticated using (public.is_admin());
drop policy if exists "internport_admin_update" on public.experiences;
create policy "internport_admin_update" on public.experiences
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "internport_admin_delete" on public.experiences;
create policy "internport_admin_delete" on public.experiences
  for delete to authenticated using (public.is_admin());

-- 4. Les signalements : tout le monde peut signaler, seuls les admins lisent et traitent.
alter table public.reports add column if not exists id uuid default gen_random_uuid();
alter table public.reports add column if not exists created_at timestamptz not null default now();
alter table public.reports add column if not exists resolved boolean not null default false;
alter table public.reports enable row level security;
grant insert on public.reports to anon, authenticated;
grant select, update, delete on public.reports to authenticated;
drop policy if exists "internport_reports_insert" on public.reports;
create policy "internport_reports_insert" on public.reports
  for insert to anon, authenticated with check (true);
drop policy if exists "internport_reports_admin" on public.reports;
create policy "internport_reports_admin" on public.reports
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- 5. Réglages réservés aux admins (ex. le lien « Deploy Hook » de Vercel pour mettre le site à jour)
create table if not exists public.admin_settings (
  key text primary key,
  value text
);
alter table public.admin_settings enable row level security;
grant select, insert, update, delete on public.admin_settings to authenticated;
drop policy if exists "internport_settings_admin" on public.admin_settings;
create policy "internport_settings_admin" on public.admin_settings
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- 6. Les photos.
--    photos-pending : privé. Les étudiants y déposent leurs photos (dossier pending/), seuls les admins les voient.
--    photos         : public. Les admins y copient les photos validées, affichées sur le site.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('photos-pending', 'photos-pending', false, 3145728, array['image/jpeg', 'image/webp']),
  ('photos', 'photos', true, 3145728, array['image/jpeg', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "internport_pending_upload" on storage.objects;
create policy "internport_pending_upload" on storage.objects
  for insert to anon, authenticated
  with check (bucket_id = 'photos-pending' and (storage.foldername(name))[1] = 'pending');
drop policy if exists "internport_pending_admin_read" on storage.objects;
create policy "internport_pending_admin_read" on storage.objects
  for select to authenticated using (bucket_id = 'photos-pending' and public.is_admin());
drop policy if exists "internport_pending_admin_delete" on storage.objects;
create policy "internport_pending_admin_delete" on storage.objects
  for delete to authenticated using (bucket_id = 'photos-pending' and public.is_admin());
drop policy if exists "internport_photos_admin_insert" on storage.objects;
create policy "internport_photos_admin_insert" on storage.objects
  for insert to authenticated with check (bucket_id = 'photos' and public.is_admin());
drop policy if exists "internport_photos_admin_update" on storage.objects;
create policy "internport_photos_admin_update" on storage.objects
  for update to authenticated using (bucket_id = 'photos' and public.is_admin());
drop policy if exists "internport_photos_admin_delete" on storage.objects;
create policy "internport_photos_admin_delete" on storage.objects
  for delete to authenticated using (bucket_id = 'photos' and public.is_admin());
drop policy if exists "internport_photos_admin_select" on storage.objects;
create policy "internport_photos_admin_select" on storage.objects
  for select to authenticated using (bucket_id = 'photos' and public.is_admin());

-- 7. Vos comptes admin. Remplace les adresses, enlève les deux tirets en début de ligne, puis relance.
--    Crée aussi chaque compte dans Authentication > Users > Add user (avec un mot de passe, « Auto Confirm User » coché).
-- insert into public.admins (email) values ('prenom.nom@exemple.fr') on conflict do nothing;
-- insert into public.admins (email) values ('associe@exemple.fr') on conflict do nothing;
