# Internport — système de design

## Le monde visuel : « la carte d'embarquement »
Chaque témoignage est un voyage. Il prend la forme d'une carte d'embarquement : la souche porte le code pays et le tampon du verdict, le corps porte l'entreprise, le poste, la route (de l'école à la ville) et les champs utiles (type, durée, gratification, canal). Autour, une mise en page éditoriale sobre, des photos réelles de destinations et d'étudiants, et un seul orange signal.

L'ancien site (bordeaux + or, avion en papier, DM Sans) sert de contre-référence : on ne le reprend pas.

Ce qu'on évite : bleu « plateforme emploi », jaune-noir (Welcome to the Jungle), vert (Glassdoor), dégradés violets, emoji comme icônes, cartes génériques sans contenu.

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
| Tampons | `#0E7A53` Incroyable · `#2449B3` Bien · `#9C6410` Moyen · `#C22F1F` À éviter | verdicts uniquement |

Jamais de texte blanc sur l'orange (3,1:1) : le bouton principal est orange avec texte encre.

## Typographie (auto-hébergée, OFL)
- **Newsreader** (variable, romain + italique) : titres, citations d'étudiants.
- **Schibsted Grotesk** (variable) : interface et texte courant, 17 px.
- **IBM Plex Mono 500** : champs des billets, étiquettes, chiffres. Toujours en capitales espacées pour les étiquettes.

Échelle : display `clamp(2.6rem, 4.6vw + 1rem, 5.4rem)` · h2 `clamp(2rem, 2.4vw + 1.1rem, 3.25rem)` · h3 `1.375rem` · corps `1.0625rem/1.6` · petit `0.875rem` · étiquette mono `0.72rem`, interlettrage `0.08em`.

## Formes
- Rayons : 8 px (champs, puces), 14 px (billets, cartes), 22 px (photos).
- Espacements : 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 128.
- Conteneur : 1240 px, marges `clamp(20px, 4vw, 48px)`.

## Composants
- **Billet** (`.ticket`) : corps + souche de 92 px séparés par une perforation pointillée et deux encoches. Variante `--full` sur les fiches entreprise (missions, recrutement, conseil, vie sur place).
- **Tampon** (`.stamp`) : double filet, mono capitales, rotation déterministe (−8° à +6°) selon l'identifiant, texture d'encre par masque SVG.
- **Logo entreprise** : favicon haute résolution dans un carré blanc filé ; sinon monogramme.
- **Carte destination** : photo 4:5, dégradé bas, nom en Newsreader, nombre de témoignages en mono.
- **Boutons** : principal orange/encre, secondaire filet encre, tertiaire lien souligné qui se dessine.

## Mouvement
- Entrée du héros une fois au chargement : les billets glissent, le tampon « tombe » (échelle 1,35 → 1, 380 ms, `cubic-bezier(.2,.9,.25,1.2)`).
- Survol : billet et cartes +2 px, photo 1,03 dans son cadre, soulignés qui se dessinent.
- Pas d'apparition au défilement. `prefers-reduced-motion` : tout est immobile et visible.

## Photographies
Unsplash (licence Unsplash), auto-hébergées en WebP 640/1200/1800. Une photo par destination, quatre scènes d'étudiants. Crédits en une ligne dans le pied de page et la liste complète dans les mentions légales. Ce sont des illustrations : aucune n'est présentée comme un contributeur.
