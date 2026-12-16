# Stagavis — produit

## En une phrase
Stagavis rassemble les retours de stage écrits par des étudiants, pour des étudiants : où ils sont allés, ce qu'ils faisaient vraiment, combien ils étaient payés, comment ils ont été recrutés, et ce qu'ils conseillent. Le tout forme un annuaire humain des entreprises qui prennent des stagiaires, en France et à l'étranger.

## Pourquoi
Les fondateurs, deux étudiants de KEDGE, ont cherché six mois de stage à l'étranger. LinkedIn, Indeed et JobTeaser listent des offres, mais ne disent jamais s'il y a quelqu'un derrière, si le stage est formateur, ni comment on y entre. Stagavis est le carnet qu'ils auraient voulu avoir.

## Pour qui
- **Lecteurs** : étudiants de 18 à 25 ans (écoles de commerce, IAE, universités, BTS), en recherche de stage, d'alternance ou de job, souvent pour l'étranger. Ils lisent sur téléphone, entre deux cours, et veulent une réponse rapide et crédible.
- **Contributeurs** : étudiants qui viennent de finir un stage. Ils donnent 3 minutes si on leur explique pourquoi et si c'est anonyme quand ils le veulent.
- **Écoles** (plus tard) : relais de diffusion. Stagavis reste indépendant des écoles.

## Promesse et ton
- Humain, direct, tutoiement. Des faits, pas d'enthousiasme forcé.
- Chaque chiffre vient de la base ; rien n'est inventé.
- Gratuit à lire et à partager sans compte, toutes écoles. Un compte facultatif sert aux alertes et à retrouver les témoignages aimés.

## Données (Supabase)
- `experiences` : company, city, country, lat, lon, type, role, duration, rating (top | bien | moyen | eviter), pay, channel, missions, recruitment, advice, offer, author_display, contact, school, status, source, created_at, + `details` (jsonb, questionnaire v2, voir `supabase/`).
- `offers` : offres de stage collectées (Indeed, sites carrières…), avec zone et domaine.
- `reports` : signalements de témoignages.
- `experience_likes` : cœur privé d'un compte sur un avis publié ; le total public sert au tri des avis les plus utiles, sans agrégation ni classement d'entreprises.
- Lecture publique des témoignages validés ; insertion en `status = pending`, relue avant publication.

## Surfaces et modes
| Surface | Mode |
|---|---|
| Accueil | Persuade |
| Témoignages (explorateur + carte), Offres, Partager | Operate |
| Fiches entreprise, destination, école | Read (avec données) |
| Guides, À propos | Read |

## Objectifs mesurables
1. Être la première réponse (Google et assistants IA) à « stage chez {entreprise} avis » et « stage en {pays} témoignage ».
2. Faire passer le nombre de témoignages de 21 à plusieurs centaines, toutes écoles confondues.
3. Garder un questionnaire riche (logement, visa, encadrement) sans faire fuir : l'essentiel en 1 minute, le reste facultatif.
