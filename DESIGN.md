# Stagavis — système de design (v3, « carnet d'expédition »)

## L'idée en une phrase
Une affiche de voyage au grain de pellicule pour donner envie de partir, et une interface sobre qui montre l'essentiel de chaque stage en un coup d'œil.

Inspiration : la collection Envato « Authentic Dusty Textures » (photo d'aventurier plein cadre, grain et poussière, accent manuscrit, petites étiquettes en capitales aux coins). Adaptée aux couleurs du site : l'orange remplace le jaune, et les textures sont recréées en SVG (aucune ressource Envato n'est utilisée dans le site).

## Règles d'expérience (l'essentiel d'abord)
1. **Comprendre en 5 secondes** : en haut de l'accueil, ce qu'est Stagavis, la preuve (chiffres réels, dans la phrase d'accroche) et une seule action, la recherche.
7. **Ordre de l'accueil** : photo et recherche, les témoignages avec filtres, « Par où tu continues ? », notre histoire et les destinations, les offres, les guides, « Raconte ton stage », la FAQ. Sur téléphone, le billet du dernier avis est masqué (le fil commence par cet avis).
8. **Téléphone d'abord** : moins d'informations sur petit écran (3 derniers avis, 2 offres, pas de photo décorative), et les rangées de cartes (destinations, guides) se font glisser.
2. **Les infos clés toujours au même endroit**, comme le temps de livraison sur Uber Eats : sur chaque carte de témoignage, une ligne fixe « gratification/mois · durée · embauche proposée », puis les points forts, en format court (« 600–1 000 € », « 5–6 mois »), avec icônes.
3. **Chiffres avant le texte** : sur une fiche entreprise, la ligne de chiffres clés passe avant le résumé.
4. **Un seul orange** pour l'action et les repères ; le reste en noir, blanc cassé et gris.
5. **Mouvement discret** : la photo du haut s'installe une fois (léger zoom arrière), survols de 2 px ; rien ne bouge au défilement ; tout s'arrête si l'utilisateur demande moins d'animations.
6. **Détails à la demande** : la carte résume, la fiche entreprise détaille (missions, recrutement, vie sur place).

## Notation
Plus de note sur 5 (retirée en décembre 2026). On montre des faits et jusqu'à 3 points forts. Les **cœurs** disent qu'un témoignage a été utile à un lecteur : jamais une note de l'entreprise, jamais agrégés.

## Page d'un avis (/avis/…)
Une seule fiche, sans cartes ni colonne latérale : l'étudiant doit avoir la note, le contact et l'essentiel en quelques secondes.
1. En haut : logo, poste et entreprise, lieu et date, puis les points forts en pastilles sous le titre.
2. Juste dessous, les actions : « Contacter via {site} » (ou « Postuler sur {page carrières} »), la fiche entreprise, puis le cœur « Utile ».
3. Une bande de faits séparés par des filets (durée, gratification, type, trouvé via, année, après le stage).
4. Le conseil de l'étudiant en citation, puis des rangées titre à gauche / texte à droite : missions (une ligne saisie = une puce), journée type, recrutement, bilan (+ / –), notes détaillées, photos, vie sur place, l'entreprise (seulement si sa présentation vient de son site), la ville ou le pays.
5. Pied de fiche : auteur, copier le lien, WhatsApp, signaler. Puis les autres avis sur l'entreprise et dans le même pays.

## Questionnaire (/partager)
Une question par écran. Un clic sur une réponse passe à la suivante ; les champs texte se valident avec Entrée. Recherche d'entreprise avec logos. Récapitulatif modifiable avant l'envoi. Brouillon gardé sur l'appareil.

## Typographie
- **Schibsted Grotesk** (400 à 900) : tout, des titres d'affiche (800, interlettrage serré) au texte courant.
- **Yellowtail** : accent manuscrit orange, un à trois mots maximum par page (« y sont passés »).
- **IBM Plex Mono** : codes pays, étiquettes de données.

## Textures
- `.grain` : grain de pellicule (bruit SVG en superposition) sur les photos, le bandeau sombre et la bande orange.
- `.dust` : poussière claire clairsemée sur les fonds sombres.
- Photos légèrement passées (saturation −10 %, sépia 8 %) pour un rendu argentique cohérent.

## Couleurs
| Jeton | Valeur | Usage |
|---|---|---|
| `--paper` | `#F6F5F1` | fond de page |
| `--card` | `#FFFFFF` | billets, champs, panneaux |
| `--ink` | `#16181C` | texte, boutons secondaires |
| `--ink-2` | `#565B63` | texte secondaire (≥ 6:1) |
| `--line` / `--line-2` | `#E3E1DA` / `#CFCCC3` | filets, perforations |
| `--signal` | `#FF5B22` | bouton principal (texte encre), repères |
| `--signal-ink` | `#C23D0B` | liens et accents en texte (4,8:1 sur papier) |
| `--night` | `#111417` | bandeau sombre, pied de page |
| Souche des billets | `--etu-soft` `#FFF4EE` étudiants · `--p3-soft` `#EAF0FD` 3e · `--p2-soft` `#E7F1EB` 2de | couleur presque blanche, seulement sur la partie détachable ; le niveau (« 3e », « 2de ») est toujours écrit dessus, en `--p3` `#2449B3` ou `--p2` `#1E5B42`. Le bleu et le vert ne servent qu'à la rubrique 3e et 2de : les boutons restent orange ou encre |
| Tampons et points forts | `#0E7A53` points forts (pastilles) · `#2449B3` tampon « N avis relus » | plus de couleur de verdict : la note n'est plus affichée |

Jamais de texte blanc sur l'orange (3,1:1) : le bouton principal est orange avec texte encre.


## Formes
- Rayons : 8 px (champs, puces), 14 px (billets, cartes), 22 px (photos).
- Espacements : 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 128.
- Conteneur : 1240 px, marges `clamp(20px, 4vw, 48px)`.

## Composants
- **Billet du dernier avis** (`.hticket`, accueil) : billet de train en papier crème, encoches en V aux bords, perforation pointillée, talon orange « Avis relu » écrit à la verticale et numéro tiré de l'adresse de l'avis. Champs encadrés (note, durée, gratification, destination, date), conseil sur deux lignes. Légère inclinaison qui se redresse au survol.
- **Fil de témoignages** (`.feed`, accueil, juste après la photo) : puces de filtre avec icône et nombre (Tous, En France, À l'étranger, Stage, Alternance, Job étudiant, Payés), menus Domaine et Trier (plus récents, les plus aimés, les moins aimés, les plus détaillés, mieux payés) ; mêmes puces sur /experiences, 6 cartes (4 sur téléphone) puis « Afficher N témoignages de plus ». Toutes les cartes sont dans la page pour Google ; le script `home.mjs` filtre et trie dans le navigateur. Même principe sur /experiences (lots de 10, 6 sur téléphone ; la carte montre toujours tous les avis trouvés).
- **Tableau des départs** (`.board`, accueil, après le fil) : « Par où tu continues ? », remplace les trois rubriques. Lignes « Je veux… / Tu y trouves » avec une icône au trait, le chiffre réel en orange (qui bascule au survol) et une flèche. Sur téléphone : l'intitulé et le chiffre seulement.
- **Guides par pays** (`.dminis`) : petites photos carrées au grain léger (code pays, nom, nombre de témoignages), 3 par ligne sur téléphone.
- **Icônes au trait** (`IC` dans `src/lib/html.mjs`) : 24 × 24, trait 1,7, couleur du texte. Une par thème de guide (`GUIDE_CATS.icon`), reprises dans le menu Guides, les filtres et les cartes.
- **Signature d'un guide** (`.byline`) : sous le titre, photo ronde de l'auteur, « Rédigé par {nom} » (lien vers son LinkedIn, petite icône « in » qui s'affirme au survol), puis rôle, date de mise à jour et temps de lecture. Auteurs déclarés dans `founders` de `src/config.mjs`, reliés aux guides par `author.name`.
- **Notre histoire** (`/a-propos`) : récit en quatre temps (le point de départ, Yohanin en Thaïlande, Iban en Irlande, pourquoi Stagavis), portraits des fondateurs au grain léger, conseil de chacun cité depuis son avis publié. Aucune école citée.
- **Carte de guide** (`.gcard`) : photo 16:10 au grain, thème avec son icône et temps de lecture, titre, deux lignes de résumé. La page /guides se filtre par thème et par mot, sans rechargement.
- **Cœur** (`.review-like`, `likes.mjs`) : dans la souche de la carte, sous la ville (sur téléphone, à droite de la bande du haut). Le nombre n'apparaît qu'à partir d'un cœur. Il change tout de suite au clic, avec un petit rebond. Pas connecté : petite fenêtre « Garde cet avis dans ton espace » avant d'aller à /compte. Tri « Les plus aimés » / « Les moins aimés ».
- **Menus déroulants** (`select.mjs`, `.csel` / `.cpop`) : jamais le menu natif du navigateur. Bouton dans le cadre du champ, panneau blanc arrondi comme le menu de l'en-tête, titre en capitales mono, ligne choisie en gras avec une coche orange, petite description possible (`data-desc` sur l'option). Sur téléphone, le panneau monte du bas de l'écran. Plus de 12 choix : un champ pour filtrer. Le `<select>` reste caché dans la page (formulaires et scripts inchangés) ; `data-native` pour garder le menu natif.
- **Connexion** (`/compte`, `.pass`) : une carte d'embarquement. À gauche, les étapes (e-mail, code, c'est fait), le titre avec un accent manuscrit, les champs ; à droite, une souche sombre au grain sur la photo « sac à dos », avec ce que contient l'espace et un code-barres. Sur téléphone, la souche passe dessous, sans photo.
- **Guides, en plus du texte** : encadré « Notre expérience » (`.gstory`, photo ronde du fondateur et récit à la première personne, seulement ce qu'il a raconté), citations d'étudiants (`.gquote`, conseil publié + lien vers l'entreprise), photo dans le corps (`.gfig`), frise des délais (`.gtime`), liste à cocher (`.gcheck` : cases orange, ligne barrée quand c'est fait, compteur en IBM Plex Mono), et en fin de guide « À lire ensuite » (`.gmore`) : cartes photo qui défilent, flèches sur ordinateur.
- **Simulateur de gratification** (`/simulateur-gratification-stage`, `.simu`, `.payslip`) : formulaire à gauche, résultat à droite présenté comme un bulletin (bord dentelé, lignes fines, total en grand, verdict vert « obligatoire », tableau mois par mois en chiffres alignés).
- **Test « Quel stage choisir ? »** (`/quel-stage-choisir`, `.oq`) : une question par écran, tout se clique. Quatre grandes photos pour commencer, puis la classe en billets à souche colorée, de grandes lignes quand il n'y a que deux à quatre réponses (jamais de grande case vide), des tuiles à icône, des pastilles par famille pour choisir un métier et des classements où l'ordre des clics donne le rang (1, 2, 3 en pastille orange). Un choix unique passe seul à la suite. Résultat : un billet (métier à gauche, code pays sur la souche orange ; souche bleue ou verte en 3e et 2de), les métiers, les destinations en photo, puis trois liens pour la suite.
- **Fiche entreprise** : sous les chiffres clés, « Postuler sur … » (page carrières en priorité) ou « Contacter via … », puis « Lire les N avis ».
- **Carte témoignage** (`.ticket`) : en-tête (logo, entreprise, poste), puis la ligne d'essentiel `.kf` (gratification, durée, « On lui a proposé de rester »), puis les points forts en pastilles vertes, le conseil en deux lignes, l'auteur. Souche de 96 px (code pays, ville, cœur, type) séparée par une perforation. Variante `--full` sur les fiches entreprise.
- **Tampon** (`.stamp`) : nombre d'avis relus en tête de fiche entreprise, et écrans de confirmation (« Merci »). Jamais de note.
- **Logo entreprise** : favicon haute résolution dans un carré blanc filé ; sinon monogramme.
- **Carte des témoignages** (`.carte`, `carte.mjs`) : dessin façon autocollant. Mer bleu pâle à vaguelettes, terres crème, pays avec au moins un avis en pêche, gros contour encre et ombre décalée, petits dessins (voilier, baleine, montagnes, planche de surf). Épingles orange avec un visage, bulles encre pour les groupes. Le bleu de la mer ne sert que là.
- **Carte destination** : photo 4:5 avec grain, dégradé bas, code pays orange, nom en Schibsted 750.
- **Téléphone** : menu en 4 rubriques à déplier, puis compte, « Partager mon stage » et trois petits liens ; pied de page replié ; guides en lignes (petite photo carrée, thème, titre) ; sommaire à déplier en haut de chaque guide (`.tocm`) ; offres 8 par 8, témoignages d'une école 8 puis « Voir les N autres » ; filtres et lettres sur une seule ligne qui défile. Texte de 11 px au moins.
- **Étiquette sur photo** (code pays, nombre de villes) : orange sur un petit fond sombre, jamais directement sur l'image.
- **Vidéo d'une destination** : un bouton orange au milieu, les commandes du navigateur seulement après le lancement.
- **Boutons** : principal orange/encre, secondaire filet encre, tertiaire lien souligné qui se dessine.
- **Petit personnage** (en-tête, à droite de « Partager mon stage », `.me`) : rond de 40 px à contour fin, comme le bouton Menu. Pas connecté : silhouette, lien vers /compte. Connecté : photo ou initiale sur fond encre, pastille orange des nouveautés, et menu (nouveautés, alertes, avis et photos, profil, partager, se déconnecter). Sur les grandes photos, contour blanc.

## Mouvement
- Entrée de la page d'accueil une fois au chargement : la photo s'installe (zoom 1,06 → 1 en 2,4 s), le texte monte légèrement.
- Survol : billet et cartes +2 px, photo 1,03 dans son cadre, soulignés qui se dessinent.
- Pas d'apparition au défilement. `prefers-reduced-motion` : tout est immobile et visible.

## Photographies
Unsplash (licence Unsplash), auto-hébergées en WebP 640/1200/1800. Une photo par destination, quatre scènes d'étudiants. Crédits en une ligne dans le pied de page et la liste complète dans les mentions légales. Ce sont des illustrations : aucune n'est présentée comme un contributeur.
