-- Stagavis : les étudiants peuvent proposer une offre de stage (page /partager-une-offre).
-- L'offre arrive dans la table offers, invisible (active = false, proposed = true).
-- L'équipe la vérifie puis la publie en passant active à true. Sans risque : n'efface rien.

alter table public.offers add column if not exists proposed boolean not null default false;
alter table public.offers add column if not exists note text;
alter table public.offers drop constraint if exists offers_note_len;
alter table public.offers add constraint offers_note_len check (note is null or char_length(note) <= 400);

comment on column public.offers.proposed is 'true si l''offre a été proposée par un visiteur depuis /partager-une-offre (à vérifier avant publication).';
comment on column public.offers.note is 'Mot laissé à l''équipe par la personne qui propose l''offre. Jamais affiché sur le site.';

-- Tout le monde peut proposer une offre, seulement invisible et marquée « proposée ».
grant insert on public.offers to anon, authenticated;
drop policy if exists "Proposer une offre (en attente)" on public.offers;
create policy "Proposer une offre (en attente)" on public.offers
  for insert to anon, authenticated
  with check (active = false and proposed = true and source = 'Proposée par un étudiant');
