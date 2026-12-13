---
name: redaction-article-stagavis
description: Rédige UN guide Stagavis (stagavis.fr) optimisé SEO et GEO à partir d'un sujet ou d'une idée de titre - analyse des 3 premiers résultats Google, fusion de leurs structures Hn en une structure plus complète, rédaction en tutoiement au format de src/content/guides.mjs, avec chiffres calculés à partir des témoignages publiés, règles officielles sourcées et datées, photo Unsplash, FAQ, puis contrôle qualité. À utiliser dès que l'utilisateur demande un article, un guide, un comparatif, une checklist ou « rédige / écris un article sur … » pour Stagavis.
---

# Rédaction d'un guide Stagavis

Ce skill produit **un seul guide à la fois**, le plus précis et le plus utile possible. Il est pensé pour arriver 1er sur Google (SEO) et être cité par les moteurs IA (GEO). Ne jamais enchaîner plusieurs guides dans la même exécution : finir, vérifier et livrer celui-ci, puis proposer le suivant.

Les guides vivent dans `src/content/guides.mjs` : du texte éditorial, plus des chiffres calculés à partir des témoignages publiés, recalculés à chaque build.

## Règles éditoriales (non négociables)

- **Voix** : tutoiement du lecteur, partout. Les fondateurs parlent en « on » quand ils racontent ce qu'ils ont vécu (« On a cherché nos six mois de stage à l'étranger »). Jamais de vouvoiement, sauf à l'intérieur d'un modèle de mail adressé à une entreprise (bloc `<div class="template">`).
- **Ne rien inventer** (règle de CLAUDE.md) :
  - Les chiffres sur les stages (nombre de témoignages, part des candidatures spontanées, gratifications déclarées, destinations, entreprises) sont **calculés dans le code** à partir des données (`X`, `stats`), jamais écrits en dur. Si un chiffre repose sur trop peu de témoignages, ne pas l'afficher : le mettre sous condition, comme `byType("Stage").length ? … : ""`.
  - Toute règle légale ou administrative (gratification, convention, visa, sécurité sociale…) vient d'une **source officielle**, citée en lien dans le guide avec sa date : service-public.fr, URSSAF, Légifrance, travail-emploi.gouv.fr, France Diplomatie, ambassades, Agence Erasmus+, CLEISS, Ameli. Les blogs concurrents servent à repérer un sujet, jamais à prouver un fait.
  - Les citations d'étudiants sont de vrais conseils publiés (`x.advice`), affichés avec le helper `quote`. Aucune fausse citation, aucun témoignage inventé.
  - Rien sur les fondateurs au-delà de ce que l'utilisateur a donné (aujourd'hui : deux étudiants de KEDGE, partis six mois en stage à l'étranger). Pas de pays, d'entreprise ni d'anecdote qu'on ne t'a pas confiés.
- **Ne jamais copier** le texte des concurrents : on reprend seulement leur structure (les titres), jamais leurs phrases.
- **Ton** : phrases courtes, concrètes, sans jargon (voir `PRODUCT.md` et `DESIGN.md`). Chaque section apporte une info, un chiffre, une étape ou un conseil. Pas de remplissage.
- **Longueur** : au moins aussi complet que le meilleur des 3 concurrents, en général 1 200 à 2 500 mots.
- **Photo** : Unsplash uniquement. Le pied de page et les mentions légales créditent « Unsplash (licence Unsplash) » : une photo d'une autre source rendrait ce crédit faux.

## Étape 0 : avant d'écrire

1. D'autres sessions travaillent parfois dans ce dossier. Lancer `git status` et `git branch --show-current`. Ne jamais écraser ni mélanger un travail non commité qui n'est pas le tien : s'il y en a, ne change pas de branche dans ce dossier. Travaille dans un worktree à part :
   ```bash
   git fetch origin && git worktree add ../stagavis-guide-<slug> -b guide-<slug> origin/main
   ```
   Si le dossier est propre : `git switch main && git pull`, puis `git switch -c guide-<slug>`. Ne jamais pousser directement sur `main` : Vercel met en ligne tout seul.
2. Lire `CLAUDE.md`, `PRODUCT.md`, puis `src/content/guides.mjs` (format et helpers), `GUIDE_CATS` dans `src/lib/html.mjs` (catégories) et `PHOTOS` dans `src/config.mjs`.
3. Vérifier que le sujet n'existe pas déjà : `grep -n "slug:" src/content/guides.mjs`. S'il existe, on l'améliore (même slug) au lieu de créer un doublon.
4. Regarder ce que les données permettent de dire sur ce sujet (`src/data/snapshot.json`, ou les champs déjà utilisés dans `guides.mjs`) : combien de témoignages concernés, quelles entreprises, quelles destinations, quels conseils. Le guide s'appuie dessus.
5. Si le dossier contient `suivi/` (notes privées), y regarder la liste des guides déjà demandés et les consignes de l'utilisateur.

## Étape 1 : cadrer le sujet

À partir de l'idée de l'utilisateur, fixer :
- le **mot-clé principal**, tel que les étudiants le tapent (« stage à l'étranger », « gratification stage », « candidature spontanée stage ») ;
- 5 à 10 **mots-clés secondaires** et le champ lexical (termes officiels compris : convention de stage, plafond horaire de la Sécurité sociale, CEAM…) ;
- l'**intention** : informationnelle, comparative, tutoriel ou checklist ;
- la **catégorie** (`cat`) : une des `GUIDE_CATS`. Si aucune ne convient, proposer à l'utilisateur d'en ajouter une, sans le faire de ton propre chef ;
- les **pages du site à lier** : fiches entreprises (`/entreprises/<slug>`), pages destination et pages ville ou région (voir les `path:` dans `src/pages.mjs`), autres guides (`/guides/<slug>`), `/offres`, `/partager`.

## Étape 2 : analyser les 3 premiers résultats Google

1. Lancer une recherche web sur le mot-clé principal (et une variante avec l'année si l'actualité compte). Garder les **3 premiers résultats organiques qui sont des articles** : ignorer publicités, vidéos, forums et pages purement officielles. Si un forum ou une page officielle occupe le haut du classement, prendre le suivant et noter que Google valorise cette source.
2. Lire chaque page en demandant explicitement : « liste exacte des titres H1, H2, H3 dans l'ordre, nombre de mots approximatif, présence de tableaux, FAQ, images, date de mise à jour, sources citées, angle principal ». Ne pas récupérer le texte des paragraphes.
3. Compléter avec les questions « Autres questions posées » et les recherches associées.
4. Écrire la synthèse dans `suivi/serp/<slug>.md` (dossier privé, hors dépôt : vérifier avec `git check-ignore suivi/` ; s'il n'est pas ignoré, ajouter `suivi/` à `.git/info/exclude`). Contenu :
   - les 3 structures Hn côte à côte (URL, date, nombre de mots) ;
   - ce que chacun fait bien, ce qui manque à chacun ;
   - les questions des internautes à couvrir.

## Étape 3 : construire la structure fusionnée

- Prendre **l'union** des H2/H3 des trois articles, fusionner les doublons, réordonner selon le parcours du lecteur (comprendre → décider → faire → après).
- Ajouter ce qu'aucun des trois ne fait et que seul Stagavis peut apporter : **les chiffres et les conseils des témoignages publiés**, les entreprises et les destinations concernées. C'est l'avantage du site : l'exploiter dans chaque guide.
- Ajouter aussi ce qui manque aux concurrents : chiffres officiels à jour, étapes numérotées, pièges à éviter, cas particuliers (stage à l'étranger, alternance, stage de moins de deux mois…).
- Chaque H2 répond à une vraie question, avec les mots que l'étudiant tape (mot-clé principal dans au moins 2 H2).
- Ajouter la structure retenue à la fin de `suivi/serp/<slug>.md`, et la **montrer à l'utilisateur avant de rédiger**.

## Étape 4 : vérifier les faits

- Vérifier chaque règle et chaque montant sur la source officielle, et dater (« en 2026 », « depuis le 1er janvier 2026 »).
- Si les sources divergent, le dire. Si une source officielle est inaccessible (erreur 403), le signaler dans le compte rendu avec ce qui reste à vérifier.
- Un montant qui dépend d'un texte pas encore publié (ex. le plafond horaire de la Sécurité sociale de l'année suivante) ne s'écrit pas : on attend la publication.

## Étape 5 : rédiger au format de `src/content/guides.mjs`

Ajouter un objet dans la fonction `guides(D, …)`, puis l'ajouter au tableau renvoyé (`return [g1, g2, g3, gN];`) :

```js
const gN = {
  slug: "…",          // court, mot-clé principal, sans année si le guide est mis à jour chaque année
  cat: "…",           // id d'une catégorie de GUIDE_CATS
  short: "…",         // nom court (fil d'Ariane, menu)
  photo: "…",         // clé de PHOTOS (src/config.mjs)
  title: "… | Stagavis", // balise <title> : 60 caractères maximum affichés (« | Stagavis » est retiré au-delà)
  h1: "…",
  description: `…`,   // meta description : 120 à 155 caractères, bénéfice concret + mot-clé, tutoiement
  lead: "…",          // chapeau : 1 ou 2 phrases
  brief: `…`,         // « En bref » : la réponse directe en 2 à 4 phrases, avec les chiffres clés (c'est ce que citent les IA)
  sections: [["Titre H2", `<p>…</p>`], …],
  after: cta,
  faq: [["Question ?", "Réponse autonome de 40 à 80 mots."], …],
};
```

**Helpers disponibles** dans `guides.mjs` : `esc`, `clean`, `PAY`, `isPaid`, `abroad`, `author`, `schoolOf`, `plural` (de `shared.mjs`), et en paramètre `tickets(arr)` (cartes d'avis), `bars(paires, total)` (barres de répartition), `photo(clé, options)` et `inCountry(nom)`. Dans le fichier : `quote(x)` (conseil d'un étudiant, avec lien vers son entreprise) et `cta`.

**Ouverture (GEO)**
- `brief` répond directement à la question en 2 à 4 phrases, avec le mot-clé principal et les chiffres clés calculés. Une IA doit pouvoir le citer tel quel.

**Corps**
- Sous chaque H2, commencer par une phrase qui répond directement, puis détailler.
- `<ul>` pour les énumérations, `<ol>` pour les étapes, `<b>` pour les mots clés d'une ligne.
- Données : toute valeur venant des témoignages passe par `esc()`. Les chiffres viennent de variables calculées en haut de `guides()` (sur le modèle de `nA`, `spA`, `paidA`, `stats.pct`).
- Répartitions : `bars(...)` plutôt qu'un tableau. Les guides n'ont pas encore de style de tableau. Si un tableau est vraiment utile (ex. le minimum mensuel selon les heures par semaine), ajouter d'abord un style `.guide table` dans `public/assets/css/site.css`, dans le respect de `DESIGN.md`, et vérifier à 375 px.
- Conseils d'étudiants : `quote(x)` sur une sélection filtrée (voir `relance` dans `guides.mjs`). Avis complets : `tickets(...)`.
- Modèles de mail : `<div class="template">…</div>`, avec des [crochets] pour les parties à remplir.
- **Liens internes** : 5 à 10, ancres descriptives (« les témoignages de stage à Dublin »), vers les fiches entreprises concernées, les destinations, les autres guides, `/offres` et `/partager`.
- **Liens externes** : sources officielles uniquement, `target="_blank" rel="noopener"`.
- GEO : phrases autonomes et factuelles (sujet + verbe + chiffre + date + source), définitions courtes des termes (convention de stage, gratification, CEAM…), entités précises (organismes, villes, programmes).

**Fin**
- `faq` : 5 à 8 questions reprenant les « Autres questions posées ». Chaque réponse se suffit à elle-même (40 à 80 mots). Elles alimentent le schéma FAQPage.
- **Signature** : si `SITE.founders` est rempli dans `src/config.mjs` et que la page guide affiche la ligne « Par … », rien à faire. Sinon, le signaler dans le compte rendu. Ne jamais inventer de nom.

## Étape 6 : photo

1. D'abord, chercher dans `PHOTOS` (`src/config.mjs`) une photo qui convient déjà.
2. Sinon, choisir une photo sur unsplash.com sous **licence Unsplash** (pas Unsplash+), en paysage, et récupérer son adresse `https://images.unsplash.com/photo-…`. Puis, depuis la racine du projet :
   ```bash
   python3 .claude/skills/redaction-article-stagavis/scripts/photo.py "https://images.unsplash.com/photo-…" cle-de-la-photo
   ```
   Le script crée `public/assets/img/photos/<clé>-640.webp`, `-1200.webp` et `-1800.webp`, et affiche la ligne à ajouter dans `PHOTOS` : il reste à compléter `by` (nom du photographe tel qu'affiché sur Unsplash) et `alt`.
3. Texte alternatif : décrire ce que montre la photo, avec le lieu, en moins de 125 caractères.

## Étape 7 : contrôle qualité

```bash
npm run build
node .claude/skills/redaction-article-stagavis/scripts/check.mjs <slug>
```

Le script lit la page générée (`dist/guides/<slug>.html`) et affiche : longueur du title et de la description, H1, liste des H2, nombre de mots, questions FAQ (schéma FAQPage), liens internes et externes, vouvoiement repéré, tutoiement, photos sans alt, image de partage, signature. Corriger jusqu'à ce que tout soit conforme.

Générer ensuite l'image de partage du guide : `npm run og` (en local, Chrome requis).

Puis `npm run dev` et ouvrir http://localhost:4321/guides/<slug>, sur ordinateur et à 375 px de large (aucun débordement horizontal). Relire en entier :

- [ ] un seul guide traité, pas de doublon avec un guide existant ;
- [ ] structure issue de la fusion des 3 premiers résultats, plus complète que chacun ;
- [ ] chiffres des témoignages calculés dans le code, aucun en dur ;
- [ ] règles officielles sourcées en lien et datées ;
- [ ] tutoiement partout, rien d'inventé, aucun texte concurrent copié ;
- [ ] `brief` qui répond directement, avec les chiffres clés ;
- [ ] 5 à 10 liens internes (entreprises, destinations, guides) ;
- [ ] FAQ de 5 à 8 questions ;
- [ ] photo Unsplash avec crédit et texte alternatif ;
- [ ] rendu vérifié à 375 px.

## Étape 8 : livraison

- **Montrer le guide en local à l'utilisateur avant tout envoi.**
- Commiter sur la branche du guide. Pousser et ouvrir une pull request seulement si l'utilisateur le demande. Ne jamais pousser directement sur `main`.
- Après la mise en ligne : vérifier la page sur https://stagavis.fr/guides/<slug>, puis proposer de demander l'indexation dans Google Search Console (c'est l'utilisateur qui se connecte).
- Compte rendu final : titre, URL, mot-clé, nombre de mots, les 3 concurrents analysés (liens), ce que le guide apporte en plus, sources officielles utilisées, chiffres à revérifier, et la proposition du guide suivant.
