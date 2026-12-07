# Internport : consignes pour Claude

Site statique de témoignages de stage (français, tutoiement). Dépôt : github.com/internport-fr/internport. En ligne : https://internport-one.vercel.app

## Publier une modification
- Toute modification poussée sur `main` est mise en ligne automatiquement par Vercel (1 à 2 minutes). Pas de commande de déploiement à lancer.
- Avant de pousser : `npm run build` doit passer sans erreur, puis vérifier la page modifiée avec `npm run dev` (http://localhost:4321).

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
- Note sur 5 avec mention : 5 Incroyable, 4 Bien, 3 Correct, 2 Moyen, 1 À éviter.
- Garder la direction artistique de `DESIGN.md` : un seul orange, Schibsted Grotesk, accent manuscrit Yellowtail (1 à 3 mots maximum), grain de pellicule sur les photos.
- Vérifier le rendu en mobile (375 px) : pas de débordement horizontal.
- Ne jamais mettre de secret dans le dépôt (il est public). La clé Supabase présente dans `shared.mjs` est la clé publique, prévue pour le navigateur.
- Supabase : les règles d'accès sont dans `supabase/`. Ne pas modifier la base sans le dire à l'équipe.

## Importer les réponses du questionnaire Tally
- Les réponses du formulaire Tally « Ton stage peut aider quelqu'un » sont recopiées dans la table `experiences` avec `source = 'tally'`, d'abord en `status = 'pending'`, puis passées en `published` après relecture.
- Publier sous le prénom seulement si la personne l'a choisi, et n'afficher que le prénom (jamais le nom de famille). Sinon, `author_display` reste vide (anonyme).
- Ne jamais recopier d'email, de numéro de téléphone ni de nom de recruteur, même s'ils figurent dans la réponse (champ « Un contact pour postuler »). Garder seulement un site ou une page carrières.
- Une personne qui a répondu « Non, c'est juste pour aider le projet » n'est publiée qu'avec son accord écrit, en anonyme.
- Après un import, relancer un déploiement pour que les pages d'avis, d'entreprise et de pays soient régénérées.
