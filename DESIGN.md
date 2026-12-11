# Stagavis — système de design (v3, « carnet d'expédition »)

## L'idée en une phrase
Une affiche de voyage au grain de pellicule pour donner envie de partir, et une interface sobre qui montre l'essentiel de chaque stage en un coup d'œil.

Inspiration : la collection Envato « Authentic Dusty Textures » (photo d'aventurier plein cadre, grain et poussière, accent manuscrit, petites étiquettes en capitales aux coins). Adaptée aux couleurs du site : l'orange remplace le jaune, et les textures sont recréées en SVG (aucune ressource Envato n'est utilisée dans le site).

## Règles d'expérience (l'essentiel d'abord)
1. **Comprendre en 5 secondes** : en haut de l'accueil, ce qu'est Stagavis, la preuve (chiffres réels) et une seule action, la recherche.
2. **Les infos clés toujours au même endroit**, comme le temps de livraison sur Uber Eats : sur chaque carte de témoignage, une ligne fixe « verdict · gratification/mois · durée », en format court (« 600–1 000 € », « 5–6 mois »), avec icônes.
3. **Chiffres avant le texte** : sur une fiche entreprise, la ligne de chiffres clés passe avant le résumé.
4. **Un seul orange** pour l'action et les repères ; le reste en noir, blanc cassé et gris.
5. **Mouvement discret** : la photo du haut s'installe une fois (léger zoom arrière), survols de 2 px ; rien ne bouge au défilement ; tout s'arrête si l'utilisateur demande moins d'animations.
6. **Détails à la demande** : la carte résume, la fiche entreprise détaille (missions, recrutement, vie sur place).

## Notation
Note sur 5 avec une mention, comme « 8,7 Superbe » sur Booking : le chiffre se compare et se moyenne, le mot se comprend tout de suite.
5 Incroyable · 4 Bien · 3 Correct · 2 Décevant · 1 À éviter. Les anciens avis (4 mentions) sont convertis : Incroyable = 5, Bien = 4, Moyen = 2 (affiché « Décevant »), À éviter = 1.
Fiches entreprise : moyenne à une décimale (« 3,5/5 ») et nombre d'avis.

## Page d'un avis (/avis/…)
1. En haut, en un coup d'œil : poste, entreprise, lieu, la note en grand, puis des tuiles (durée, gratification, type, lieu, canal, année, embauche).
2. « En bref » : une phrase générée à partir des réponses.
3. Sections ancrées : le stage (missions, répartition de la journée, journée type, notes détaillées, recrutement), l'entreprise (ce qu'elle fait, d'après son site), la ville (repères et notes des étudiants), la vie sur place, le conseil.
4. Les autres avis sur l'entreprise et dans le même pays.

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
| Tampons | `#0E7A53` Incroyable · `#2449B3` Bien · `#9C6410` Décevant · `#C22F1F` À éviter | verdicts uniquement |

Jamais de texte blanc sur l'orange (3,1:1) : le bouton principal est orange avec texte encre.


## Formes
- Rayons : 8 px (champs, puces), 14 px (billets, cartes), 22 px (photos).
- Espacements : 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 128.
- Conteneur : 1240 px, marges `clamp(20px, 4vw, 48px)`.

## Composants
- **Carte témoignage** (`.ticket`) : en-tête (logo, entreprise, poste), puis la ligne d'essentiel `.kf` (pastille de verdict colorée, gratification, durée), le conseil en deux lignes, l'auteur. Souche de 96 px (code pays, ville, type) séparée par une perforation. Variante `--full` sur les fiches entreprise.
- **Tampon** (`.stamp`) : réservé au verdict d'ensemble en tête de fiche entreprise et aux écrans de confirmation.
- **Logo entreprise** : favicon haute résolution dans un carré blanc filé ; sinon monogramme.
- **Carte destination** : photo 4:5 avec grain, dégradé bas, code pays orange, nom en Schibsted 750.
- **Boutons** : principal orange/encre, secondaire filet encre, tertiaire lien souligné qui se dessine.

## Mouvement
- Entrée de la page d'accueil une fois au chargement : la photo s'installe (zoom 1,06 → 1 en 2,4 s), le texte monte légèrement.
- Survol : billet et cartes +2 px, photo 1,03 dans son cadre, soulignés qui se dessinent.
- Pas d'apparition au défilement. `prefers-reduced-motion` : tout est immobile et visible.

## Photographies
Unsplash (licence Unsplash), auto-hébergées en WebP 640/1200/1800. Une photo par destination, quatre scènes d'étudiants. Crédits en une ligne dans le pied de page et la liste complète dans les mentions légales. Ce sont des illustrations : aucune n'est présentée comme un contributeur.
