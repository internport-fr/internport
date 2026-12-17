-- Stagavis : l'équipe voit, publie et refuse les offres proposées par les étudiants, depuis /admin
-- (onglet « Offres proposées »). À exécuter une fois dans Supabase > SQL Editor, après
-- 2026-12-07_espace_validation.sql (fonction is_admin) et 2026-12-09_offres_proposees.sql.
-- N'efface aucune donnée et peut être relancé. Les visiteurs ne voient toujours que les offres actives.

grant select, update, delete on public.offers to authenticated;

-- Lire toutes les offres (dont celles en attente) : administrateurs seulement.
drop policy if exists "stagavis_offers_admin_read" on public.offers;
create policy "stagavis_offers_admin_read" on public.offers
  for select to authenticated using (public.is_admin());

-- Publier (active = true) ou corriger une offre : administrateurs seulement.
drop policy if exists "stagavis_offers_admin_update" on public.offers;
create policy "stagavis_offers_admin_update" on public.offers
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- Refuser une offre proposée (suppression) : administrateurs seulement, et jamais une offre collectée.
drop policy if exists "stagavis_offers_admin_delete" on public.offers;
create policy "stagavis_offers_admin_delete" on public.offers
  for delete to authenticated using (public.is_admin() and proposed = true);
