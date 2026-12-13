-- Stagavis : appel quotidien de la fonction « alerts » (nouveaux témoignages et offres par e-mail,
-- ménage des photos jamais validées). À exécuter une fois, après 2026-12-14_comptes.sql et après
-- avoir déployé la fonction alerts. Peut être relancé.
-- Le secret de l'appel est généré dans le coffre de la base (Vault) : personne n'a besoin de le copier.

create extension if not exists pg_net with schema extensions;
create extension if not exists pg_cron;

select vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'stagavis_cron_secret', 'Secret de l''appel quotidien de la fonction alerts')
where not exists (select 1 from vault.secrets where name = 'stagavis_cron_secret');

select cron.unschedule('stagavis-alertes') where exists (select 1 from cron.job where jobname = 'stagavis-alertes');
-- Tous les jours à 7 h UTC (8 h à Paris l'hiver, 9 h l'été).
select cron.schedule('stagavis-alertes', '0 7 * * *', $cron$
  select net.http_post(
    url := 'https://jbduwifupglfzinphinz.supabase.co/functions/v1/alerts',
    headers := jsonb_build_object('Content-Type', 'application/json',
      'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'stagavis_cron_secret')),
    body := jsonb_build_object('action', 'digest'),
    timeout_milliseconds := 120000
  )
$cron$);
