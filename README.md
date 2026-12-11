<p align="center"><img src="public/icon-192.png" width="96" height="96" alt="Logo Stagavis"></p> 

<h1 align="center">Stagavis</h1>

<p align="center">Les stages racontés par ceux qui y sont passés.</p>

![Aperçu](public/assets/og/default.png)

Les stages racontés par ceux qui y sont passés. Site statique généré à partir de la base Supabase existante, optimisé pour Google et pour les assistants IA.

## Ce qu'il y a dedans

| Page | Adresse |
|---|---|
| Accueil | `/` |
| Tous les témoignages (filtres + carte) | `/experiences` |
| Une page détaillée par avis | `/avis/carrefour-acheteur-non-alimentaire-299826`… |
| Annuaire des entreprises + une fiche par entreprise | `/entreprises`, `/entreprises/carrefour`… |
| Destinations + une page par pays | `/destinations`, `/destinations/thailande`… |
| Écoles + une page par école | `/ecoles`, `/ecoles/kedge-bayonne`… |
| Offres de stage (en direct) | `/offres` |
| Questionnaire en 5 étapes | `/partager` |
| Guides (étranger, gratification, candidature spontanée) | `/guides/…` |
| Notre histoire, confidentialité, mentions légales, 404 | `/a-propos`, `/confidentialite`, `/mentions-legales` |

Référencement : titres et descriptions uniques, adresses propres, `sitemap.xml`, `robots.txt` (moteurs IA autorisés), données structurées (Organization, WebSite + recherche, BreadcrumbList, EmployerAggregateRating, FAQPage, Article), images de partage par page, `llms.txt` et `llms-full.txt` pour les assistants IA.

## Travailler à plusieurs

- Le code vit dans l'organisation GitHub [internport-fr](https://github.com/internport-fr). Chaque collaborateur garde son propre compte GitHub : un propriétaire l'invite dans People > Invite member, en « Owner » pour avoir les mêmes droits que tout le monde.
- Toute modification poussée sur la branche `main` met le site en ligne automatiquement (Vercel, en une à deux minutes). Pas besoin d'accès Vercel pour modifier le site.
- Supabase : inviter chaque collaborateur dans l'organisation Supabase (Organization > Team), et ajouter son email dans la table `admins` pour qu'il accède à `/admin`.
- Ne partagez pas de mots de passe : chacun se connecte avec son propre compte, et on retire l'accès d'une personne qui part sans rien changer pour les autres.

## Lancer en local

```bash
npm run dev
```

Puis ouvrir http://localhost:4321. Aucune dépendance à installer (Node 20 ou plus).

## Mettre en ligne sur Vercel

1. Pousser ce dossier sur le dépôt GitHub relié au projet Vercel (ou `vercel deploy`).
2. Vercel lit `vercel.json` : commande `node scripts/build.mjs`, dossier `dist`.
3. Variables d'environnement (facultatives) : `SITE_URL` (ton futur nom de domaine), `CONTACT_EMAIL`, `PUBLISHER`.
4. Dans Google Search Console, ajouter le site et soumettre `https://…/sitemap.xml`.

## Une fois, dans Supabase

Exécuter `supabase/2026-12-06_questionnaire_v2.sql` dans le SQL Editor. Cela ajoute la colonne `details` qui reçoit la note sur 5 et les nouvelles questions (répartition de la journée, journée type, notes de la ville, logement, visa…). Avant ça, le site fonctionne : il envoie seulement les champs de base.

Présentations des entreprises et repères des villes : `src/data/context.mjs`.

## Valider les avis et les photos (/admin)

1. Lancer `supabase/2026-12-07_espace_validation.sql` dans Supabase (SQL Editor). Il contient aussi la colonne `details`.
2. Créer vos comptes : Authentication > Users > Add user (mot de passe, « Auto Confirm User » coché).
3. Ajouter vos emails dans la table `admins` (ligne prévue en bas du fichier SQL).
4. Conseillé : Authentication > Sign In / Providers > désactiver « Allow new users to sign up », pour que personne d'autre ne crée de compte.
5. Se connecter sur `/admin`. Onglets : À valider, Publiés, Refusés, Signalements, Réglages.

Chaque avis envoyé arrive « à valider ». Sur sa carte : les photos (décocher celles à ne pas publier), toutes les réponses, les textes modifiables (retirer un nom, corriger une faute), puis « Publier » ou « Refuser ». Les photos validées sont copiées dans l'espace public `photos`, les autres sont supprimées.

## Garder les pages à jour

Les fiches entreprise, pays et école sont générées au déploiement. Les listes (témoignages, offres, chiffres de l'accueil) se mettent à jour en direct.

**Chaque nuit (3 h 17, heure de Paris)**, la GitHub Action `Reconstruction nocturne` (`.github/workflows/reconstruction-nocturne.yml`) relit Supabase avec `scripts/refresh-data.mjs`. S'il y a un nouveau témoignage, une offre en plus ou en moins, elle met à jour `src/data/snapshot.json` (la copie de secours) et la pousse sur `main` : Vercel redéploie et les nouvelles fiches apparaissent. Elle vérifie ensuite que le site en ligne a bien été reconstruit ; en cas d'échec, GitHub envoie un mail. S'il n'y a rien de neuf, rien n'est poussé.

- Pour mettre à jour tout de suite : onglet Actions > Reconstruction nocturne > Run workflow.
- Le commit est signé au nom du propriétaire du compte Vercel (sinon Vercel refuse de déployer). Pour changer : variable `DEPLOY_AUTHOR` dans Settings > Secrets and variables > Actions > Variables.
- GitHub met en pause les tâches planifiées d'un dépôt sans activité depuis 60 jours : il suffit alors de la réactiver dans l'onglet Actions.
- Autre possibilité : coller un *Deploy Hook* Vercel (Settings > Git > Deploy Hooks) dans /admin > Réglages pour avoir un bouton « Mettre le site à jour ».

## Réglages

- `src/config.mjs` : adresse du site, email de contact, éditeur, fondateurs (nom, photo, ligne) affichés sur la page À propos.
- `public/assets/js/shared.mjs` : sites officiels des entreprises (`SITES`), pays.
- `npm run og` : régénère les images de partage et les icônes (Chrome requis, en local). Si une page n'a pas d'image dédiée, l'image par défaut est utilisée.

## Structure

```
scripts/build.mjs     génération du site (dist/)
scripts/og.mjs        images de partage et icônes
scripts/serve.mjs     serveur local
src/pages.mjs         toutes les pages
src/content/guides.mjs les guides
src/lib/              gabarit HTML et données
public/               styles, scripts, polices, photos, logos (copiés tels quels)
supabase/             migration SQL
PRODUCT.md, DESIGN.md cadrage produit et système visuel
```
