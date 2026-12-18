-- Stagavis : messagerie entre les lecteurs et les auteurs d'avis, sans jamais montrer qui est qui.
-- À exécuter une fois dans Supabase > SQL Editor, après 2026-12-14_comptes.sql et
-- 2026-12-14_alertes_quotidiennes.sql. N'efface aucune donnée et peut être relancé.
--
-- Principe :
--  - L'auteur d'un avis rattaché à son compte accepte les messages ou non (details.messages_ok de l'avis,
--    choisi dans le questionnaire puis modifiable dans « Mes avis »).
--  - Un lecteur connecté écrit à l'auteur depuis la page de l'avis : une conversation par avis et par lecteur.
--  - Chacun voit seulement le prénom que l'autre a choisi d'afficher, ou « anonyme ». Jamais d'adresse e-mail.
--  - Les tables sont privées (aucun accès direct depuis le navigateur) : tout passe par les fonctions ci-dessous,
--    qui vérifient que le compte connecté est l'une des deux personnes de la conversation.
--  - L'équipe ne lit une conversation que si l'une des deux personnes la signale (admin_reported_conversations).
--  - Chaque nouveau message prévient le destinataire par e-mail (fonction alerts, action « message »), sans le
--    contenu, et au plus un e-mail tant qu'il n'a pas lu les messages précédents.
--  - Supprimer son compte efface ses conversations (clés étrangères en cascade).

-- 1. Tables
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  experience_id uuid references public.experiences (id) on delete set null,
  reader_id uuid not null references auth.users (id) on delete cascade,  -- la personne qui écrit à l'auteur
  author_id uuid not null references auth.users (id) on delete cascade,  -- l'auteur de l'avis
  reader_name text check (reader_name is null or char_length(reader_name) <= 40),  -- vide = anonyme
  created_at timestamptz not null default now(),
  last_message_at timestamptz not null default now(),
  reader_read_at timestamptz,
  author_read_at timestamptz,
  reader_notified_at timestamptz,
  author_notified_at timestamptz,
  blocked_by uuid references auth.users (id) on delete set null,
  reported_by uuid references auth.users (id) on delete set null,
  reported_at timestamptz,
  report_reason text check (report_reason is null or char_length(report_reason) <= 500),
  report_resolved boolean not null default false,
  unique (experience_id, reader_id)
);
comment on table public.conversations is 'Messagerie Stagavis : une conversation par avis et par lecteur. Privée, lue seulement par les fonctions my_* et admin_*.';
create index if not exists conversations_reader on public.conversations (reader_id, last_message_at desc);
create index if not exists conversations_author on public.conversations (author_id, last_message_at desc);

create table if not exists public.messages (
  id bigint generated always as identity primary key,
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  sender_id uuid not null references auth.users (id) on delete cascade,
  body text not null check (char_length(body) between 2 and 2000),
  created_at timestamptz not null default now()
);
comment on table public.messages is 'Messages de la messagerie Stagavis. Privés, lus seulement par les fonctions my_* et admin_*.';
create index if not exists messages_conversation on public.messages (conversation_id, created_at);
create index if not exists messages_sender_created on public.messages (sender_id, created_at desc);

alter table public.conversations enable row level security;
alter table public.messages enable row level security;
revoke all on public.conversations from anon, authenticated;
revoke all on public.messages from anon, authenticated;

-- 2. Après chaque message : date de la conversation, « lu » pour l'expéditeur, et e-mail au destinataire.
--    L'appel à la fonction alerts part après l'enregistrement (pg_net) et ne bloque jamais l'envoi du message.
create or replace function public.message_after_insert()
returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
begin
  update public.conversations set
    last_message_at = new.created_at,
    reader_read_at = case when new.sender_id = reader_id then new.created_at else reader_read_at end,
    author_read_at = case when new.sender_id = author_id then new.created_at else author_read_at end
  where id = new.conversation_id;
  begin
    perform net.http_post(
      url := 'https://jbduwifupglfzinphinz.supabase.co/functions/v1/alerts',
      headers := jsonb_build_object('Content-Type', 'application/json',
        'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'stagavis_cron_secret')),
      body := jsonb_build_object('action', 'message', 'conversation', new.conversation_id),
      timeout_milliseconds := 15000
    );
  exception when others then
    null; -- pas d'e-mail plutôt que pas de message
  end;
  return new;
end $$;
revoke all on function public.message_after_insert() from public, anon, authenticated;
drop trigger if exists stagavis_message_after_insert on public.messages;
create trigger stagavis_message_after_insert after insert on public.messages
  for each row execute function public.message_after_insert();

-- 3. Page d'un avis : peut-on écrire à son auteur ? (avis publié, messages acceptés, auteur avec un compte)
--    Renvoie aussi si l'avis est celui du compte connecté, et sa conversation en cours avec cet auteur.
create or replace function public.review_contact(p_id uuid)
returns jsonb language sql stable security definer set search_path = public, pg_temp as $$
  select jsonb_build_object(
    'ok', o.user_id is not null,
    'mine', coalesce(o.user_id = auth.uid(), false),
    'conversation', (select c.id from public.conversations c where c.experience_id = p_id and c.reader_id = auth.uid())
  )
  from (select 1) as one
  left join public.experiences e on e.id = p_id and e.status = 'published' and e.details -> 'messages_ok' = 'true'::jsonb
  left join public.experience_owners o on o.experience_id = e.id
$$;

-- 4. Écrire
create or replace function public.my_message_send(p_conv uuid, p_body text)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare
  uid uuid := auth.uid();
  c public.conversations;
  b text := btrim(coalesce(p_body, ''));
  m public.messages;
begin
  if uid is null then raise exception 'Connecte-toi d''abord.'; end if;
  select * into c from public.conversations where id = p_conv and uid in (reader_id, author_id);
  if c.id is null then raise exception 'Conversation introuvable.'; end if;
  if c.blocked_by is not null then raise exception 'Cette conversation est fermée : plus personne ne peut y écrire.'; end if;
  if char_length(b) < 2 or char_length(b) > 2000 then raise exception 'Ton message doit faire entre 2 et 2 000 caractères.'; end if;
  if (select count(*) from public.messages where sender_id = uid and created_at > now() - interval '1 hour') >= 30 then
    raise exception 'Tu as envoyé beaucoup de messages en peu de temps. Patiente un peu avant de réessayer.';
  end if;
  insert into public.messages (conversation_id, sender_id, body) values (c.id, uid, b) returning * into m;
  return jsonb_build_object('id', m.id, 'mine', true, 'body', m.body, 'created_at', m.created_at);
end $$;

-- Premier message à l'auteur d'un avis (ou suite de la conversation déjà ouverte sur cet avis).
-- p_name : prénom à afficher, ou vide pour rester anonyme.
create or replace function public.my_message_start(p_review uuid, p_name text, p_body text)
returns uuid language plpgsql security definer set search_path = public, pg_temp as $$
declare
  uid uuid := auth.uid();
  v_owner uuid;
  nm text := nullif(btrim(coalesce(p_name, '')), '');
  b text := btrim(coalesce(p_body, ''));
  cid uuid;
begin
  if uid is null then raise exception 'Connecte-toi d''abord.'; end if;
  select o.user_id into v_owner
  from public.experiences e join public.experience_owners o on o.experience_id = e.id
  where e.id = p_review and e.status = 'published' and e.details -> 'messages_ok' = 'true'::jsonb;
  if v_owner is null then raise exception 'L''auteur de cet avis ne reçoit pas de messages.'; end if;
  if v_owner = uid then raise exception 'C''est ton avis : tu ne peux pas t''écrire à toi-même.'; end if;
  if char_length(b) < 2 or char_length(b) > 2000 then raise exception 'Ton message doit faire entre 2 et 2 000 caractères.'; end if;
  if nm is not null and nm !~ '^[[:alpha:]][[:alpha:] ''.-]{0,39}$' then
    raise exception 'Ton prénom ne peut contenir que des lettres, des espaces, des apostrophes et des tirets (40 caractères maximum).';
  end if;
  if exists (select 1 from public.conversations where blocked_by is not null
      and ((reader_id = uid and author_id = v_owner) or (reader_id = v_owner and author_id = uid))) then
    raise exception 'Cette personne ne reçoit plus tes messages.';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('stagavis-msg:' || uid::text, 0));
  select id into cid from public.conversations where experience_id = p_review and reader_id = uid;
  if cid is null then
    if (select count(*) from public.conversations where reader_id = uid and created_at > now() - interval '1 day') >= 5 then
      raise exception 'Tu as déjà écrit à 5 auteurs aujourd''hui. Réessaie demain.';
    end if;
    insert into public.conversations (experience_id, reader_id, author_id, reader_name)
    values (p_review, uid, v_owner, nm) returning id into cid;
  end if;
  perform public.my_message_send(cid, b);
  return cid;
end $$;

-- 5. Lire
-- Ses conversations, de la plus récente à la plus ancienne, avec le nombre de messages non lus.
create or replace function public.my_conversations()
returns jsonb language plpgsql stable security definer set search_path = public, pg_temp as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'Connecte-toi d''abord.'; end if;
  return (
    select coalesce(jsonb_agg(jsonb_build_object(
      'id', c.id,
      'role', case when c.reader_id = uid then 'reader' else 'author' end,
      'other_name', case when c.reader_id = uid then e.author_display else c.reader_name end,
      'my_name', case when c.reader_id = uid then c.reader_name else e.author_display end,
      'review', case when e.id is null then null else jsonb_build_object(
        'id', e.id, 'company', e.company, 'role', e.role, 'type', e.type, 'city', e.city, 'country', e.country,
        'published', e.status = 'published') end,
      'created_at', c.created_at,
      'last_message_at', c.last_message_at,
      'last', case when m.body is null then null else jsonb_build_object('body', left(m.body, 140), 'mine', m.sender_id = uid) end,
      'unread', (select count(*) from public.messages u where u.conversation_id = c.id and u.sender_id <> uid
        and u.created_at > coalesce(case when c.reader_id = uid then c.reader_read_at else c.author_read_at end, '-infinity'::timestamptz)),
      'blocked', c.blocked_by is not null,
      'blocked_by_me', coalesce(c.blocked_by = uid, false),
      'reported', coalesce(c.reported_by = uid, false) and not c.report_resolved
    ) order by c.last_message_at desc), '[]'::jsonb)
    from public.conversations c
    left join public.experiences e on e.id = c.experience_id
    left join lateral (
      select x.body, x.sender_id from public.messages x where x.conversation_id = c.id order by x.created_at desc, x.id desc limit 1
    ) m on true
    where uid in (c.reader_id, c.author_id)
  );
end $$;

-- Les messages d'une conversation (et la conversation passe en « lue »).
create or replace function public.my_messages(p_conv uuid)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare uid uuid := auth.uid(); c public.conversations;
begin
  if uid is null then raise exception 'Connecte-toi d''abord.'; end if;
  select * into c from public.conversations where id = p_conv and uid in (reader_id, author_id);
  if c.id is null then raise exception 'Conversation introuvable.'; end if;
  if c.reader_id = uid then update public.conversations set reader_read_at = now() where id = c.id;
  else update public.conversations set author_read_at = now() where id = c.id; end if;
  return (
    select coalesce(jsonb_agg(jsonb_build_object('id', m.id, 'mine', m.sender_id = uid, 'body', m.body, 'created_at', m.created_at)
      order by m.created_at, m.id), '[]'::jsonb)
    from public.messages m where m.conversation_id = c.id
  );
end $$;

-- Nombre de messages non lus (pastille de l'en-tête). Les conversations qu'on a bloquées ne comptent pas.
create or replace function public.my_unread_messages()
returns integer language sql stable security definer set search_path = public, pg_temp as $$
  select count(*)::int
  from public.messages m join public.conversations c on c.id = m.conversation_id
  where auth.uid() in (c.reader_id, c.author_id)
    and m.sender_id <> auth.uid()
    and coalesce(c.blocked_by <> auth.uid(), true)
    and m.created_at > coalesce(case when c.reader_id = auth.uid() then c.reader_read_at else c.author_read_at end, '-infinity'::timestamptz)
$$;

-- 6. Se protéger
-- Bloquer (plus personne ne peut écrire dans la conversation, ni en ouvrir une nouvelle entre ces deux comptes),
-- ou débloquer une conversation qu'on a soi-même bloquée.
create or replace function public.my_conversation_block(p_conv uuid, p_block boolean)
returns boolean language plpgsql security definer set search_path = public, pg_temp as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'Connecte-toi d''abord.'; end if;
  if not exists (select 1 from public.conversations where id = p_conv and uid in (reader_id, author_id)) then
    raise exception 'Conversation introuvable.';
  end if;
  if coalesce(p_block, false) then
    update public.conversations set blocked_by = uid where id = p_conv and blocked_by is null;
  else
    update public.conversations set blocked_by = null where id = p_conv and blocked_by = uid;
  end if;
  return true;
end $$;

-- Signaler : l'équipe peut alors lire la conversation et savoir quels comptes l'ont écrite.
create or replace function public.my_conversation_report(p_conv uuid, p_reason text)
returns boolean language plpgsql security definer set search_path = public, pg_temp as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'Connecte-toi d''abord.'; end if;
  update public.conversations set reported_by = uid, reported_at = now(),
    report_reason = left(nullif(btrim(coalesce(p_reason, '')), ''), 500), report_resolved = false
  where id = p_conv and uid in (reader_id, author_id);
  if not found then raise exception 'Conversation introuvable.'; end if;
  return true;
end $$;

-- 7. L'auteur accepte (ou plus) les messages sur un de ses avis.
create or replace function public.my_review_set_messages(p_id uuid, p_ok boolean)
returns boolean language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if auth.uid() is null or not exists (select 1 from public.experience_owners where experience_id = p_id and user_id = auth.uid()) then
    raise exception 'Avis introuvable.';
  end if;
  update public.experiences set details = coalesce(details, '{}'::jsonb) || jsonb_build_object('messages_ok', coalesce(p_ok, false))
  where id = p_id;
  return true;
end $$;

-- « Mes avis » renvoie aussi si l'avis accepte les messages (même fonction que dans 2026-12-14_comptes.sql, plus messages_ok).
create or replace function public.my_reviews()
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', e.id, 'created_at', e.created_at, 'status', e.status,
    'company', e.company, 'role', e.role, 'type', e.type, 'duration', e.duration,
    'city', e.city, 'country', e.country, 'rating', e.rating, 'author_display', e.author_display,
    'show_name', coalesce((e.details ->> 'show_name')::boolean, e.author_display is not null),
    'messages_ok', coalesce(e.details -> 'messages_ok' = 'true'::jsonb, false),
    'score', e.details -> 'score', 'year', e.details -> 'year',
    'photos', coalesce(e.details -> 'photos', '[]'::jsonb),
    'pending_photos', coalesce(e.details -> 'pending_photos', '[]'::jsonb),
    'photo_alts', coalesce(e.details -> 'photo_alts', '{}'::jsonb)
  ) order by e.created_at desc), '[]'::jsonb)
  from experiences e
  join experience_owners o on o.experience_id = e.id
  where o.user_id = auth.uid()
$$;

-- 8. Équipe : conversations signalées (avec les adresses des deux comptes), puis classer ou supprimer.
create or replace function public.admin_reported_conversations()
returns jsonb language plpgsql stable security definer set search_path = public, pg_temp as $$
begin
  if not public.is_admin() then raise exception 'Réservé à l''équipe.'; end if;
  return (
    select coalesce(jsonb_agg(jsonb_build_object(
      'id', c.id, 'reported_at', c.reported_at, 'reason', c.report_reason,
      'reported_by', case when c.reported_by = c.reader_id then 'reader' when c.reported_by = c.author_id then 'author' else null end,
      'reader_email', ur.email, 'author_email', ua.email,
      'reader_name', c.reader_name, 'author_name', e.author_display,
      'blocked', c.blocked_by is not null,
      'review', case when e.id is null then null else jsonb_build_object('id', e.id, 'company', e.company, 'role', e.role, 'type', e.type) end,
      'messages', (select coalesce(jsonb_agg(jsonb_build_object(
          'from', case when m.sender_id = c.reader_id then 'reader' else 'author' end, 'body', m.body, 'created_at', m.created_at)
          order by m.created_at, m.id), '[]'::jsonb)
        from public.messages m where m.conversation_id = c.id)
    ) order by c.reported_at desc), '[]'::jsonb)
    from public.conversations c
    left join public.experiences e on e.id = c.experience_id
    left join auth.users ur on ur.id = c.reader_id
    left join auth.users ua on ua.id = c.author_id
    where c.reported_at is not null and not c.report_resolved
  );
end $$;

create or replace function public.admin_conversation_close(p_conv uuid, p_delete boolean)
returns boolean language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if not public.is_admin() then raise exception 'Réservé à l''équipe.'; end if;
  if coalesce(p_delete, false) then
    delete from public.conversations where id = p_conv;
  else
    update public.conversations set report_resolved = true where id = p_conv;
  end if;
  return true;
end $$;

-- 9. Droits : seules les fonctions sont appelables ; review_contact aussi sans être connecté.
revoke all on function public.review_contact(uuid) from public, anon, authenticated;
grant execute on function public.review_contact(uuid) to anon, authenticated;
do $$
declare f text;
begin
  foreach f in array array[
    'my_message_send(uuid, text)', 'my_message_start(uuid, text, text)', 'my_conversations()', 'my_messages(uuid)',
    'my_unread_messages()', 'my_conversation_block(uuid, boolean)', 'my_conversation_report(uuid, text)',
    'my_review_set_messages(uuid, boolean)', 'my_reviews()', 'admin_reported_conversations()', 'admin_conversation_close(uuid, boolean)'
  ] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
