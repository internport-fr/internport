# Stagavis : consignes pour Claude

Site statique de témoignages de stage (français, tutoiement). Dépôt : github.com/internport-fr/internport. En ligne : https://stagavis.fr

## Publier une modification
- Toute modification poussée sur `main` est mise en ligne automatiquement par Vercel (1 à 2 minutes). Pas de commande de déploiement à lancer.
- Avant de pousser : `npm run build` doit passer sans erreur, puis vérifier la page modifiée avec `npm run dev` (http://localhost:4321).
- Les fichiers CSS et JS sont mis en cache un an. Les pages les chargent depuis un dossier propre à chaque build, `/assets/v/<version>/css|js/` (fonction `asset()` de `src/lib/html.mjs`, copie faite par `scripts/build.mjs`) : ne pas revenir à un simple `?v=`, que le cache de Vercel ignore (un navigateur pouvait recevoir l'ancien style sous la nouvelle adresse). Pour un nouveau script de page, passer son chemin `/assets/js/…` à `page({ scripts })`. Dans le code source, importer les modules avec un chemin relatif simple (`./api.mjs`).
- Le navigateur lit `/data/meta.json` (logos, petit) ; `/data/snapshot.json` (lourd) ne sert qu'en cas de panne de Supabase.

## Commandes
- `npm run dev` : génère le site dans `dist/` et le sert en local.
- `npm run build` : génère seulement (c'est ce que fait Vercel).
- `npm run og` : régénère les images de partage et les icônes (en local, Chrome requis). À relancer après un changement de nom d'entreprise, de destination ou de style.

## Où modifier quoi
- Pages et textes : `src/pages.mjs` (accueil, témoignages, fiches entreprise, destinations, écoles, offres, questionnaire, page de chaque avis, admin, pages légales).
- Guides : `src/content/guides.mjs`.
- Présentation des entreprises et repères des villes : `src/data/context.mjs` (ne rien inventer : s'appuyer sur le site de l'entreprise, sources générales pour les villes).
- En-tête, menu, pied de page, balises SEO : `src/lib/html.mjs`.
- Données : `src/lib/data.mjs` (lecture Supabase au moment du build, sinon `src/data/snapshot.json`).
- Composants partagés navigateur et build (carte d'avis, note sur 5, offres) : `public/assets/js/shared.mjs`.
- Styles : `public/assets/css/site.css`. Système de design : `DESIGN.md`. Produit : `PRODUCT.md`.
- Questionnaire : `public/assets/js/share.mjs`. Espace de validation : `public/assets/js/admin.mjs`.
- Réglages (adresse du site, email de contact, fondateurs) : `src/config.mjs`.

## Règles
- Aucun chiffre ni fait inventé : tout ce qui est affiché vient des témoignages publiés ou d'une source vérifiable.
- Note sur 5 avec mention : 5 Incroyable, 4 Bien, 3 Correct, 2 Décevant, 1 À éviter (« Moyen » se lisait comme 3/5).
- Garder la direction artistique de `DESIGN.md` : un seul orange, Schibsted Grotesk, accent manuscrit Yellowtail (1 à 3 mots maximum), grain de pellicule sur les photos.
- Vérifier le rendu en mobile (375 px) : pas de débordement horizontal.
- Ne jamais mettre de secret dans le dépôt (il est public). La clé Supabase présente dans `shared.mjs` est la clé publique, prévue pour le navigateur.
- Supabase : les règles d'accès sont dans `supabase/`. Ne pas modifier la base sans le dire à l'équipe.

## Importer les réponses du questionnaire Tally
- Les réponses du formulaire Tally « Ton stage peut aider quelqu'un » sont recopiées dans la table `experiences` avec `source = 'tally'`, d'abord en `status = 'pending'`, puis passées en `published` après relecture.
- Publier sous le prénom seulement si la personne l'a choisi, et n'afficher que le prénom (jamais le nom de famille). Sinon, `author_display` reste vide (anonyme).
- Ne jamais recopier d'email, de numéro de téléphone ni de nom de recruteur, même s'ils figurent dans la réponse (champ « Un contact pour postuler »). Garder seulement un site ou une page carrières.
- Une personne qui a répondu « Non, c'est juste pour aider le projet » n'est publiée qu'avec son accord écrit, en anonyme.
- Après un import, le site se reconstruit tout seul la nuit suivante (GitHub Action `Reconstruction nocturne`). Pour l'avoir tout de suite : Actions > Reconstruction nocturne > Run workflow, ou pousser un commit sur `main`.

## Comptes alertes (/alertes)
- Page `alertsPage` dans `src/pages.mjs`, script `public/assets/js/alerts.mjs`. Pas de mot de passe : chaque compte a un lien secret (`/alertes?t=…`) envoyé par mail.
- Base : tables `alert_accounts` et `alert_announced` (`supabase/2026-12-08_comptes_alertes.sql`). Illisibles depuis le navigateur : tout passe par les fonctions `alert_signup`, `alert_get`, `alert_update`, `alert_confirm`, `alert_delete`.
- Envoi : fonction Supabase `alerts` (`supabase/functions/alerts/index.ts`). Les nouveaux témoignages ne partent qu'aux comptes qui ont coché leur pays ; les offres, aux comptes qui ont coché le pays de l'offre (toutes si « Tous les pays » ou aucun pays). Chaque élément n'est annoncé qu'une fois.
- Pour activer les envois (pas encore fait) :
  1. Créer un compte Resend (resend.com), y vérifier le domaine (ex. stagavis.fr).
  2. Dans Supabase > Edge Functions > Secrets : `RESEND_API_KEY`, `MAIL_FROM` (ex. `Stagavis <alertes@stagavis.fr>`), `CRON_SECRET` (mot de passe long au hasard), `SITE_URL`.
  3. Planifier un appel quotidien : POST `https://jbduwifupglfzinphinz.supabase.co/functions/v1/alerts` avec `{"action":"digest"}` et l'en-tête `x-cron-secret` (Supabase Cron ou pg_cron + pg_net).
  4. Envoyer le mail de confirmation aux comptes déjà créés (non confirmés) avant le premier envoi.
- Ne jamais mettre ces secrets dans le dépôt.

## Offres proposées par les visiteurs (/partager-une-offre)
- Page `offerSharePage` dans `src/pages.mjs`, script `public/assets/js/propose.mjs`. Règle d'accès : `supabase/2026-12-09_offres_proposees.sql`.
- Une offre proposée arrive dans `offers` avec `active = false`, `proposed = true`, `source = 'Proposée par un étudiant'` (invisible sur le site). Le champ `note` est un mot pour l'équipe, jamais affiché.
- Pour publier : vérifier que le lien marche et que l'offre est ouverte, puis passer `active` à `true` (le domaine, la ville ou la zone peuvent être corrigés). Pour refuser : supprimer la ligne. Relancer ensuite un déploiement.
