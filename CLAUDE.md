# Stagavis : consignes pour Claude

Site statique de témoignages de stage (français, tutoiement). Dépôt : github.com/internport-fr/internport. En ligne : https://stagavis.fr

## Publier une modification
- Toute modification poussée sur `main` est mise en ligne automatiquement par Vercel (1 à 2 minutes). Pas de commande de déploiement à lancer.
- Avant de pousser : `npm run build` doit passer sans erreur, puis vérifier la page modifiée avec `npm run dev` (http://localhost:4321).
- Les fichiers CSS et JS sont mis en cache un an. Les pages les chargent depuis un dossier propre à chaque build, `/assets/v/<version>/css|js/` (fonction `asset()` de `src/lib/html.mjs`, copie faite par `scripts/build.mjs`) : ne pas revenir à un simple `?v=`, que le cache de Vercel ignore (un navigateur pouvait recevoir l'ancien style sous la nouvelle adresse). Pour un nouveau script de page, passer son chemin `/assets/js/…` à `page({ scripts })`. Les dossiers des versions précédentes n'existent plus après une mise en ligne : `vercel.json` (`rewrites`) sert alors les fichiers actuels à leur place, pour Google (qui affiche les pages explorées plus tard) et les onglets restés ouverts. Ne pas retirer cette règle. Dans le code source, importer les modules avec un chemin relatif simple (`./api.mjs`).
- Le navigateur lit `/data/meta.json` (logos, petit) ; `/data/snapshot.json` (lourd) ne sert qu'en cas de panne de Supabase.

## Commandes
- `npm run dev` : génère le site dans `dist/` et le sert en local.
- `npm run build` : génère seulement (c'est ce que fait Vercel).
- `npm run og` : régénère les images de partage et les icônes (en local, Chrome requis) ; `npm run og -- --manquantes` ne crée que celles qui manquent (nouvelle entreprise, nouveau pays). Pages de rubrique : `OG_PAGES` dans `src/config.mjs`. À relancer après un changement de nom d'entreprise, de destination ou de style.

## Où modifier quoi
- Pages et textes : `src/pages.mjs` (accueil, témoignages, fiches entreprise, destinations, écoles, offres, questionnaire, page de chaque avis, admin, pages légales).
- Guides : `src/content/guides.mjs` (29 guides, dont 4 pour les élèves de 3e et de 2de dans `guides-eleves.mjs` ; tableau : `<div class="gtable"><table>…</table></div>` ; aides `quote`, `story` pour les récits des fondateurs, `fig` pour une photo, `addTo` pour enrichir une section). Liste à cocher : `<div class="gcheck" data-checklist="…">` avec des cases `value` uniques, gardées dans le navigateur par `app.mjs` (exemple : checklist de départ à l'étranger). Ne jamais mettre entre guillemets une phrase qu'un fondateur n'a pas écrite lui-même. Simulateur de gratification : `simulatorPage` dans `src/pages.mjs` et `public/assets/js/simu.mjs` (taux 4,50 €/h, à mettre à jour avec le guide gratification).
- Fiches métiers (`/metiers/<slug>`) : un fichier par métier dans `src/content/metiers/`, ajouté tout seul au site, au plan du site, à llms.txt et au test « Quel stage choisir ? » (champ `quiz` : l'entrée du test). Le modèle et les titres de partie sont dans `src/metiers.mjs` : toutes les fiches gardent le même ordre. Un chiffre = une source datée en lien. Smic et salaire des apprentis : `src/data/salaires.mjs` (partagé avec les guides, à mettre à jour à chaque revalorisation). Sources et calculs communs aux fiches (Smic, règles des mineurs, embauches prévues par France Travail, à changer chaque année) : `src/data/sources-metiers.mjs`. Contrôle : `check.mjs metiers/<slug>`, puis `npm run og -- --manquantes`.
- Photos : toutes hébergées dans `public/assets/img/photos/` (640, 1200, 1800 px, script `.claude/skills/redaction-article-stagavis/scripts/photo.py`). Ne plus utiliser `remote` dans `PHOTOS`.
- Présentation des entreprises et repères des villes : `src/data/context.mjs` (ne rien inventer : s'appuyer sur le site de l'entreprise, sources générales pour les villes). `REPORTS` : repères pour un rapport de stage sur une entreprise (faits datés, tirés de son site), affichés sur sa fiche.
- En-tête, menu, pied de page, balises SEO : `src/lib/html.mjs`. Menu du téléphone : une ligne par rubrique qui se déplie (`<details class="menu__r">`, icônes `MENU_IC`), rempli par `RUB` comme le menu d'ordinateur ; il doit tenir sur un écran une fois replié. Pied de page : replié par `app.mjs` sous 680 px. Règles propres au téléphone : à la fin de `site.css`.
- Données : `src/lib/data.mjs` (lecture Supabase au moment du build, sinon `src/data/snapshot.json`).
- Composants partagés navigateur et build (carte d'avis, note sur 5, offres) : `public/assets/js/shared.mjs`.
- Styles : `public/assets/css/site.css`. Système de design : `DESIGN.md`. Produit : `PRODUCT.md`.
- Menus déroulants : `public/assets/js/select.mjs` (chargé par `app.mjs`) habille tous les `<select>` aux couleurs du site ; le `<select>` reste la source de vérité. `data-native` pour garder le menu du navigateur.
- Cœurs : `public/assets/js/likes.mjs` (bouton `reviewLikeButton` de `shared.mjs`, dans la souche des cartes).
- Messagerie : `public/assets/js/messages.mjs` (bouton « Écrire à… » des pages d'avis), onglet « Messages » de `compte.mjs`, onglet « Messages signalés » de `admin.mjs`. Voir la section « Messagerie » plus bas.
- Typographie : `scripts/build.mjs` (`typo`) met une espace insécable avant « : ; ? ! » dans le texte des pages. Les textes libres des témoignages passent par `tidy` (`shared.mjs`) à l'affichage : majuscule, « Etre » → « Être », points doublés.
- Questionnaire : `public/assets/js/share.mjs` (les questions, tableau `Q`) et `public/assets/js/recit.mjs` (les idées à cocher par métier et l'assemblage des réponses en récit : missions, journée, équipe, recrutement, bilan, conseil). L'auteur relit et corrige le texte assemblé avant l'envoi. Ne jamais y ajouter une phrase qui ne vient pas d'une réponse, et éviter les accords au féminin ou au masculin. Tailles limites de la base : missions et recrutement 800 caractères, conseil 600 (`LIMITS`). Après une modification : `node scripts/test-recit.mjs`. Espace de validation : `public/assets/js/admin.mjs`.
- Réglages (adresse du site, email de contact, fondateurs) : `src/config.mjs`.

## Règles
- Aucun chiffre ni fait inventé : tout ce qui est affiché vient des témoignages publiés ou d'une source vérifiable.
- Pas de note sur 5 ni de classement d'entreprises sur le site (retirés en décembre 2026 : risque de litige avec les entreprises). On montre des faits (gratification, durée, recrutement, embauche proposée) et jusqu'à 3 points forts choisis par l'étudiant (`HIGHLIGHTS` dans `shared.mjs`). « Tu le recommanderais ? » et la colonne `rating` servent à la modération : dès qu'un avis est publié, la base les range dans `experience_private`, lisible par les admins seulement (`supabase/2026-12-23_reponses_privees.sql`), et efface le jeton `claim`. Un avis publié est lisible en entier par tout le monde, colonne `details` comprise : ne jamais y laisser une réponse promise à l'équipe (ajouter sa clé dans ce déclencheur et dans `PRIVATE_DETAILS` de `shared.mjs`). Les cœurs évaluent seulement l'utilité d'un témoignage individuel : ne jamais les agréger ni classer les entreprises à partir de ces cœurs.
- Relu n'est pas vérifié : l'équipe relit les avis mais ne contrôle aucun justificatif. Ne jamais écrire qu'un avis est « vérifié » ou « réellement effectué ». Les règles sont sur `/regles-de-publication` (`rulesPage`) : les mettre à jour si la relecture change.
- Un avis sans aucun récit ni conseil reste visible mais n'est pas proposé à Google (`thin` dans `reviewPage`, hors sitemap). Il y revient tout seul dès qu'il est complété. Dans le questionnaire, l'année, au moins deux missions, un exemple précis, un point du bilan et un conseil sont obligatoires ; les réponses trop vagues (« c'était bien ») sont refusées (`vague` dans `recit.mjs`).
- Une recherche Google = une seule page qui la vise dans son titre ; les autres en disent une phrase et lui font un lien. Répartition (26/12/2026) : publier une offre et trouver un stagiaire → `/partager-une-offre` ; congés et RTT → `conges-stagiaire` (pas `droits-du-stagiaire`) ; calcul et montant par mois → `/simulateur-gratification-stage` (`GRAT_YEAR` dans `src/pages.mjs`, à changer chaque année) ; règles et minimum légal → `gratification-de-stage` ; embaucher un stagiaire → `embauche-apres-stage`. Une entreprise ajoutée à `REPORTS` reçoit toute seule le titre « avis et rapport de stage » et un lien depuis le guide du rapport.
- Bordeaux n'a pas de page à part : `/france/gironde` couvre les deux (`main` dans `FR_REGIONS`, redirection dans `vercel.json`).
- Page `/comment-ca-marche` (`methodPage`) : elle décrit le fonctionnement réel du site pour les lecteurs et les IA. La mettre à jour si la relecture, les sources d'offres ou l'équipe changent.
- Garder la direction artistique de `DESIGN.md` : un seul orange, Schibsted Grotesk, accent manuscrit Yellowtail (1 à 3 mots maximum), grain de pellicule sur les photos.
- Vérifier le rendu en mobile (375 px) : pas de débordement horizontal.
- Ne jamais mettre de secret dans le dépôt (il est public). La clé Supabase présente dans `shared.mjs` est la clé publique, prévue pour le navigateur.
- Supabase : les règles d'accès sont dans `supabase/`. Ne pas modifier la base sans le dire à l'équipe.

## Sécurité
- Politique de sécurité du navigateur (`Content-Security-Policy` dans `vercel.json`, appliquée aussi par `npm run dev`) : aucun script dans le HTML (`<script>` avec du code, `onclick=`, `onload=`), aucun fichier, image ou appel vers un site qui n'est pas dans la liste. Un nouveau service (mesure d'audience Umami, par exemple) doit y être ajouté : `script-src` pour son script, `connect-src` pour ses appels. Sinon il est bloqué sans message pour le visiteur (l'erreur est dans la console).
- Base : `supabase/2026-12-27_securite.sql`. Les envois des visiteurs passent par les déclencheurs `stagavis_a_guard` : limites par heure (avis 40 par connexion, offres 15, signalements 10), champs réservés à l'équipe retirés (`photos`, `avatar`, `tasks`…), une photo en attente n'appartient qu'à un avis. Trop d'envois : réponse 429, message dans les formulaires. L'équipe et le SQL Editor ne sont pas limités.
- Nouvelle table : activer RLS et retirer les droits par défaut (`revoke all … from anon, authenticated`). Nouvelle fonction : `security definer` avec `set search_path`, contrôle de `auth.uid()`, puis `revoke` et `grant` explicites.
- Après toute modification de `supabase/` : `npm i --no-save @electric-sql/pglite && node scripts/test-securite.mjs` (Postgres local, rejoue les migrations, les usages normaux et les attaques).
- Le dépôt est public : appliquer un correctif de faille dans Supabase avant de pousser le fichier qui la décrit.
- Tout texte venu de la base passe par `esc`, tout lien par `safeUrl` ou `webUrl`.

## Importer les réponses du questionnaire Tally
- Les réponses du formulaire Tally « Ton stage peut aider quelqu'un » sont recopiées dans la table `experiences` avec `source = 'tally'`, d'abord en `status = 'pending'`, puis passées en `published` après relecture.
- Publier sous le prénom seulement si la personne l'a choisi, et n'afficher que le prénom (jamais le nom de famille). Sinon, `author_display` reste vide (anonyme).
- Ne jamais recopier d'email, de numéro de téléphone ni de nom de recruteur, même s'ils figurent dans la réponse (champ « Un contact pour postuler »). Garder seulement un site ou une page carrières.
- Une personne qui a répondu « Non, c'est juste pour aider le projet » n'est publiée qu'avec son accord écrit, en anonyme.
- Après un import, le site se reconstruit tout seul la nuit suivante (GitHub Action `Reconstruction nocturne`). Pour l'avoir tout de suite : Actions > Reconstruction nocturne > Run workflow, ou pousser un commit sur `main`.

## Comptes alertes (/alertes)
- Page `alertsPage` dans `src/pages.mjs`, script `public/assets/js/alerts.mjs`. Les nouvelles alertes passent par le compte Stagavis (code par e-mail) ; les anciens comptes à lien secret (`/alertes?t=…`) restent utilisables et sont reliés au compte de la même adresse.
- Base : tables `alert_accounts` et `alert_announced` (`supabase/2026-12-08_comptes_alertes.sql`). Illisibles depuis le navigateur : tout passe par les fonctions `alert_signup`, `alert_get`, `alert_update`, `alert_confirm`, `alert_delete`.
- Envoi : fonction Supabase `alerts` (`supabase/functions/alerts/index.ts`). Les nouveaux témoignages ne partent qu'aux comptes qui ont coché leur pays ; les offres, aux comptes qui ont coché le pays de l'offre (toutes si « Tous les pays » ou aucun pays). Chaque élément n'est annoncé qu'une fois.
- État au 14/12/2026 : compte Resend créé (boîte Gmail de l'équipe), domaine stagavis.fr ajouté (région Irlande), fonction `alerts` déployée (vérification JWT désactivée, contrôle par secret), appel quotidien planifié à 7 h UTC. Reste : enregistrements DNS Resend chez OVH (TXT `resend._domainkey`, CNAME `rsend` et `send`), puis `RESEND_API_KEY` dans les secrets de la fonction et le SMTP Resend dans Supabase Auth (Resend > Settings > Integrations > Supabase).
- Ne jamais mettre ces secrets dans le dépôt.

## Comptes étudiants (/compte)
- Connexion sans mot de passe : code à 6 chiffres (ou lien) envoyé par Supabase Auth, expéditeur Resend (SMTP, contact@stagavis.fr). Session dans le navigateur : `public/assets/js/auth.mjs` (aucune bibliothèque). Garder « Email OTP length » à 6 dans Supabase (Authentication > Sign In / Providers > Email) : le site attend 6 chiffres.
- Textes des e-mails de connexion (français) : `supabase/emails/`, à recoller dans Supabase > Authentication > Emails > Templates après modification.
- Page `src/account.mjs` (accountPage), script `public/assets/js/compte.mjs` : nouveautés selon les critères, alertes (pays, régions, domaines), mes avis (statut, photos, prénom affiché ou non), profil (prénom, LinkedIn, photo, e-mail), suppression du compte.
- Base : `supabase/2026-12-14_comptes.sql` (tables `profiles`, `experience_owners`, colonnes `user_id`, `zones`, `domains` d'`alert_accounts`, fonctions `my_*`). Le navigateur ne touche les tables du compte qu'à travers ces fonctions.
- Un avis envoyé en étant connecté est rattaché au compte (déclencheur). Envoyé sans compte : un jeton `details.claim` gardé dans le navigateur permet de le rattacher au compte créé juste après ; la base l'efface à la publication.
- Cœurs : migration `supabase/2026-12-16_avis_aimes.sql` (après `2026-12-14_comptes.sql`). La table `experience_likes` est privée (RLS, aucun accès direct), le RPC `review_like_stats` ne renvoie que les identifiants publiés, le nombre de cœurs et l'état du compte connecté ; `my_liked_review_ids` et `my_set_review_like` ne servent que le compte connecté. La suppression du compte efface les cœurs via la clé étrangère.
- Photos : description facultative (`details.photo_alts`, texte alternatif et légende). Photos et photo de profil validées dans /admin (onglets « À valider » et « Photos de profil »). Photos jamais validées supprimées après 90 jours par la fonction `alerts`.
- En-tête : petit personnage à droite de « Partager mon stage » (`src/lib/html.mjs`, bloc `.me`). Pas connecté : lien vers /compte. Connecté : `public/assets/js/me.mjs` (chargé par `app.mjs` seulement si une session existe) affiche photo ou initiale, pastille de nouveautés et menu vers tout l'espace.
- « Rester connecté » (coché par défaut) : session gardée dans le navigateur et renouvelée toute seule. La déconnexion ne vaut que pour l'appareil (`/auth/v1/logout?scope=local`) ; ne jamais revenir à une déconnexion globale. Un lien de connexion qui arrive sur une autre page que /compte est aussi accepté (`app.mjs`). Décoché : gardée dans l'onglet seulement. Une panne passagère ne déconnecte pas ; deux onglets partagent la même session (`auth.mjs`).
- Admin : connexion par code e-mail, adresses autorisées dans la table `admins`.
- Onglet « À savoir » de /admin (`renderNews` dans `admin.mjs`) : ce qui attend sur le site, puis les nouveautés de la table privée `admin_journal` (`supabase/2026-12-27_journal_admin.sql`), rangées en `urgent`, `todo`, `info`, `ignore`. Lignes ajoutées depuis le SQL Editor seulement, avec un `ref` stable pour éviter les doublons ; l'équipe les marque traitées. Jamais de code de connexion, de mot de passe ni d'adresse e-mail dedans.
- Envoi quotidien : `supabase/2026-12-14_alertes_quotidiennes.sql` (pg_cron + pg_net, secret généré dans Vault). Il ne faut qu'un secret dans Supabase > Edge Functions > Secrets : `RESEND_API_KEY`.

## Messagerie (lecteurs et auteurs d'avis)
- Base : `supabase/2026-12-18_messagerie.sql` (tables privées `conversations` et `messages`, fonctions `review_contact`, `my_message_*`, `my_conversation*`, `my_unread_messages`, `my_review_set_messages`, `admin_*`). Le navigateur ne lit jamais les tables directement.
- Un avis accepte les messages si `details.messages_ok = true` (question « Les étudiants peuvent t'écrire ? » du questionnaire, puis case dans « Mes avis ») et s'il est rattaché à un compte. Le bouton est écrit dans la page au build quand `messages_ok` est vrai, puis affiché seulement si `review_contact` le confirme.
- Personne ne voit l'adresse de l'autre : seulement le prénom choisi (prénom de l'avis pour l'auteur, prénom ou anonyme choisi à l'envoi pour le lecteur). Limites : 5 nouvelles conversations par jour et par compte, 30 messages par heure, 2 000 caractères.
- L'équipe ne lit une conversation que si quelqu'un la signale (/admin, « Messages signalés », avec les deux adresses). Ne jamais ajouter de lecture de toutes les conversations.
- E-mail « nouveau message » : la base appelle la fonction `alerts` (action `message`, même secret que l'envoi quotidien), qui écrit au destinataire sans le contenu, une fois tant qu'il n'a pas lu.
- LinkedIn : demandé et affiché seulement sur les avis signés d'un prénom (sur un avis anonyme, il dévoilerait l'auteur).

## Rubrique 3e et 2de (/stage-3e-seconde)
- Pages : `src/pupils.mjs` (page de la rubrique, questionnaire court `/stage-3e-seconde/raconter`, bandeau de l'accueil, bloc sur une fiche entreprise). Script : `public/assets/js/pupils.mjs`. Idées de lieux, dates et sources officielles : `src/data/pupils.mjs` (`SECONDE` : dates du stage de seconde, à changer chaque année). Quatre guides : `src/content/guides-eleves.mjs` (thème `3e-et-2de`, rangé dans son propre menu).
- Un avis d'élève est une ligne normale de `experiences` avec `details.pupil` = `"3e"` ou `"2de"` (`pupilOf` dans `shared.mjs`). `src/lib/data.mjs` le met dans `D.pupils`, jamais dans `D.X` : il ne compte dans aucun chiffre, filtre, carte ou alerte des étudiants. Toute nouvelle lecture de la table doit garder cette séparation.
- Une seule page pour tous ces avis : pas de page par avis, par entreprise ni par ville tant qu'il n'y en a pas beaucoup (pages presque vides, mauvaises pour Google). Pas d'offres pour les élèves : on renvoie vers 1élève1stage.
- Beaucoup d'auteurs sont mineurs : toujours anonyme, sans compte, photo, messagerie, cœur ni nom d'établissement. Avant 15 ans, l'accord d'un parent est demandé dans le formulaire ; ni l'âge ni cet accord ne sont enregistrés, car un avis publié est lisible en entier. Relire ces avis avec plus d'attention.
- Couleurs de la souche : voir `DESIGN.md`. Les questions adressées à un professionnel sont au vouvoiement, le reste au tutoiement.

## Test « Quel stage choisir ? » (/quel-stage-choisir)
- Page et données du build : `src/orientation.mjs`. Questions, destinations (`DESTS`) et calcul : `public/assets/js/orientation-data.mjs`. Les 85 métiers, rangés en 12 familles : `public/assets/js/orientation-metiers.mjs`. Enchaînement et résultat : `public/assets/js/orientation.mjs`. Après une modification : `node scripts/test-orientation.mjs` (profils types et 20 000 parcours au hasard).
- Quatre entrées : France, étranger, élèves, « j'hésite ». Pays ou métier déjà connu : les questions correspondantes sautent. Lien direct vers un parcours : `/quel-stage-choisir#p=eleve` (ou `etranger`, `france`, `hesite`).
- Dix écrans au maximum, six pour un élève (contrôlé par le script). Avant d'ajouter une question, chercher si une réponse existante peut donner l'information : « Quelle journée te ressemble ? » (`jour`) dit à la fois le lieu, le rythme et le contact.
- Élèves : 3e générale, 3e prépa-métiers ou Segpa, 2de générale et technologique, 2de professionnelle ou CAP (`NIVEAUX`). Matières et options (`MATIERES`) pour les classes générales, filière (`FILIERES`, les 14 familles de métiers et les autres filières) pour la voie pro. À relire à chaque rentrée : la famille hôtellerie-restauration disparaît en 2027 (Éduscol).
- Aucune réponse n'est envoyée ni enregistrée : elles sont dans l'adresse, après le `#`. Beaucoup de lecteurs sont mineurs : garder ce principe.
- Jamais de pourcentage de compatibilité. Chaque résultat montre les réponses qui l'ont fait monter. Les avis cités sont choisis sur l'intitulé du poste (`re`) ; sans avis, la carte le dit.
- Un nouveau pays avec un témoignage n'est proposé que s'il a une entrée dans `DESTS` : phrases à tirer de `visas.mjs`, `context.mjs` ou d'une source citée (prix : Eurostat). Relire ces phrases quand une fiche visa change.
- Les métiers réservés aux élèves (`pour: "eleve"`) sont ceux dont le stage étudiant dépend d'une formation précise.

## Offres proposées par les visiteurs (/partager-une-offre)
- Publication depuis /admin, onglet « Offres proposées » (Publier / Refuser), après la règle d'accès `supabase/2026-12-18_offres_admin.sql`.
- Page `offerSharePage` dans `src/pages.mjs`, script `public/assets/js/propose.mjs`. Règle d'accès : `supabase/2026-12-09_offres_proposees.sql`.
- Une offre proposée arrive dans `offers` avec `active = false`, `proposed = true`, `source = 'Proposée par un étudiant'` (invisible sur le site). Le champ `note` est un mot pour l'équipe, jamais affiché.
- Pour publier : vérifier que le lien marche et que l'offre est ouverte, puis passer `active` à `true` (le domaine, la ville ou la zone peuvent être corrigés). Pour refuser : supprimer la ligne. Relancer ensuite un déploiement.
