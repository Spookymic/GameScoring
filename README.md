# GameScoring

Application pour suivre les scores de nos jeux de société, installable sur Android.

C'est une PWA (application web installable) : elle fonctionne hors ligne, garde toutes les données sur le téléphone et n'a aucune dépendance.

**Application en ligne :** <https://spookymic.github.io/GameScoring/> (une fois GitHub Pages activé, voir plus bas)

## Jeux pris en charge

| Jeu | Saisie | Extensions et variantes |
| --- | --- | --- |
| Harmonies | Tableau par catégorie, cubes animaux pour départager | Esprits de la nature, Pulse, Crescendo (faces C et D, Sanctuaires, Murmures) |
| Les œufs sont faits | Calculateur de tour : œufs au plat, œuf dur, poulets (piste 1-2-3-4-5-4-3-2-1), œufs pourris ; fin au-delà de 99 points | Aucune extension n'existe |
| Akropolis | Étoiles × quartiers pour chaque couleur, plus les pierres (qui départagent) | Athena (statue : 5 points par pierre), les 5 variantes officielles qui doublent des points |
| Qwixx | Feuille à cocher par joueur : rangées cochées de gauche à droite, cadenas (fermeture possible par plusieurs joueurs au même lancer), pénalités, fin de partie détectée | Big Points, Bonus (version B), Connected ; Mixx, X-Change et Characters ne changent pas le décompte |
| Magic: The Gathering | Points de vie, poison, dégâts de commandant ; en duel, la carte du haut est retournée | Classique (20), Commander (40), Brawl (25 / 30) |
| Lorcana | Compteur de lore, objectif modifiable pour chaque joueur | Format Coconut (25), effet « adversaires à 25 » |
| Star Wars: Unlimited | Dégâts sur la base de chaque joueur, PV de la base réglables, jeton d'initiative ; en duel, la carte du haut est retournée | Twin Suns (3-4 joueurs) : jeton blast, la base qui a le plus de PV restants gagne |
| Pixies | 3 manches : cartes validées, spirales, croix, plus grande zone × 2 / 3 / 4 | Flower Power (cartes face cachée à 5 points, jusqu'à 6 joueurs), Little Giants (grille agrandie, points de l'extension saisis) |
| Sea Salt & Paper | Calculateur de cartes par joueur, ou points saisis directement ; fin de manche STOP, Dernière chance ou pioche vide ; 4 sirènes | Extra Salt, Extra Pepper (événement de la manche) |
| Courtisans | Statut de chaque famille à la table de la reine, cartes de chaque famille dans le domaine, missions (+3) | Diplomates & Confidents (jusqu'à 6 joueurs, mode équipes) |
| Faraway | Points des 8 régions (comptées à rebours) et des sanctuaires, plus petite carte pour départager | Les Peuples du Dessous (7 joueurs), Sous un ciel d'étoiles, Au-delà du voile (cartes Esprit) |
| Pikomino | Pickominos de chaque joueur à toucher (un vol passe la tuile d'une pile à l'autre), vers comptés | Extrawurm (pickominos 11 et 13, vers grillés) |
| Encore ! | Colonnes (1er ou plus tard), couleurs (5 / 3), jokers, étoiles ; fin à 2 couleurs | Encore et encore ! (cœurs, lignes, dés spéciaux), blocs de feuilles I à VI |
| Skyjo | Score de manche, doublé pour celui qui finit sans avoir strictement le plus petit ; fin à 100, le plus bas gagne | Skyjo Action, Skyjo – Extension (rappels de règles) |
| Dix | Plus longue suite par couleur (une suite de 1 à 9 vaut 10), départage par la monnaie puis le nombre de cartes | Aucune extension n'existe |
| 421 | Jetons en charge (pris au pot) puis en décharge (donnés au perdant du tour) : on choisit la meilleure combinaison et les joueurs, l'appli déplace les jetons ; plusieurs parties, le score est le nombre de défaites | Règles locales paramétrables : nombre de jetons, valeur du 4-2-1, nénette |
| Flip 7 | Score de manche saisi directement, ou calculateur par joueur (nombres, bonus, x2, saut, Flip 7 +15) ; jusqu'à 200 points | Flip 7 Vengeance (malus, ÷2, Zéro, 13 porte-bonheur, mode sans pitié) |
| Uno | Le gagnant marque les cartes restées en main, comptées par type ou saisies en total ; ou chacun ses points, le plus bas gagne | Classique, Uno Flip (côtés clair et sombre), No Mercy (1000 points, +250 par élimination) |
| 6 qui prend ! | Numéros des cartes ramassées (têtes de bœuf calculées) ou têtes directement ; fin à 66, le plus bas gagne | 6 qui surprend ! (2 manches) ; variante pro sans changement de décompte |
| Draftosaurus | Calculateur du parc : zones (été ou hiver), rivière, T. rex ; départage au moins de T. rex | Marina (plésiosaures), Aerial Show (volière) |
| Agricola 2 joueurs | Les Fermiers de la Lande – Big Box : animaux et bonus par espèce calculés, extensions de ferme, stalles, étables, bâtiments ; départage par le premier joueur | Big Box (bâtiments des extensions : points saisis, aide pour les formules) |
| Carcassonne | Chaque évaluation saisie (route, ville, abbaye, pré…) avec calcul des points, égalités de majorité, piste de 50 et tours | Abbé et Rivière, Auberges et Cathédrales, Marchands et Bâtisseurs, Princesse et Dragon, La Tour |
| Cabanga! | Points de pénalité des cartes restées en main, comptées par valeur (1, 2 ou 3) ou saisies en total ; celui qui a vidé sa main marque 0 ; fin à 18, le plus bas gagne | — |
| 7 Wonders | Calculateur : victoires et défaites militaires par âge, pièces, merveille, bâtiments ; points de science calculés (jokers placés au mieux) ; départage par les pièces | Leaders, Cities (dettes, 8 joueurs), Armada, Edifice |
| 7 Wonders Duel | Décompte civil (zone du pion Conflit, bâtiments, merveilles, jetons Progrès, pièces) ou victoire immédiate ; départage par les bâtiments civils | Pantheon, Agora (suprématie politique) |
| Les Aventuriers du Rail | Trajets comptés par longueur, valeurs des billets réussis et ratés, plus long chemin ; départage par les billets réussis | Carte USA ou Europe (gares, trajet de 8), USA 1910 (Globe-trotter) |
| Kingdomino | Domaines saisis (cases × couronnes), Harmonie et Empire du milieu ; départage par le plus grand domaine puis les couronnes | Age of Giants (tuiles Défi, 5 joueurs), Les Trésors Perdus (gemmes, victoire immédiate à 5 types) |
| Splendor | Prestige des cartes + 3 par noble ; départage au moins de cartes achetées | — |
| Azul | Score de la piste + mur à toucher : lignes, colonnes et couleurs complètes calculées ; départage par les lignes | Mur coloré ou gris |
| Love Letter | Gagnant(s) de chaque manche et Espionne ; objectif selon l'édition et le nombre de joueurs | Édition 2019 (2 à 6) ou originale (2 à 4) |
| Yams / Yahtzee | Feuille complète à 13 cases (listes de valeurs possibles, case barrée), bonus de 35 à 63, prime Yams | Prime Yams facultative |
| **Feuille libre** | Feuille paramétrable : nom du jeu, saisie par manches ou par catégories, score le plus haut ou le plus bas, score de fin et nombre de manches facultatifs ; les feuilles déjà utilisées sont proposées comme modèles | — |

Les extensions se cochent au moment de créer la partie. Pour Flip 7, Sea Salt & Paper, Uno, Cabanga! et 6 qui prend !, l'option **Saisie** permet de taper directement le score de chaque joueur au lieu de détailler ses cartes. Les options qui dépendent d'une extension n'apparaissent que si elle est cochée.

Pour tous les jeux :

- **Accueil** : jeux joués récemment, recherche, catégories (cartes, dés, plateau, cartes à collectionner) et jeux favoris (★).
- **Joueurs** : renommer ou fusionner un joueur, lui donner un avatar et une couleur gardée d'une partie à l'autre.
- **Pendant la partie** :
  - sauvegarde continue ;
  - écran toujours allumé ;
  - boîte à outils 🧰 : dés (ceux du jeu quand il en a), tirage du premier joueur, minuteur avec alarme ;
  - courbe de l'évolution des scores pour les jeux en manches.
- **Après la partie** : classement et courbe des scores. On peut aussi :
  - lancer une revanche ;
  - **partager** le résultat (WhatsApp, SMS…) ;
  - **modifier** la partie pour corriger une erreur.
- **Statistiques** :
  - vue d'ensemble et classement général ;
  - séries de victoires et rang moyen ;
  - **face-à-face** entre deux joueurs ;
  - détail par jeu.
- **Sauvegarde** : envoi du fichier vers un autre téléphone, export et import JSON sans doublon.

Les sources des règles et les points encore à confirmer sont listés dans [docs/REGLES.md](docs/REGLES.md).

## Installer sur Android

La PWA doit être servie en **HTTPS** pour être installable et fonctionner hors ligne. Ce dépôt est prévu pour GitHub Pages :

1. Sur GitHub, ouvrir *Settings → Pages* et choisir la branche `main`, dossier `/ (root)`.
2. Ouvrir <https://spookymic.github.io/GameScoring/> dans Chrome sur le téléphone.
3. Menu ⋮ → **Installer l'application**.

## Développer

Il faut seulement Node.js, pour le serveur local et la génération des icônes. Il n'y a ni dépendance ni étape de build.

```bash
npm start            # serveur local sur http://127.0.0.1:8080 (cette machine seulement)
npm run icons        # régénère les icônes PNG dans icons/
```

Pour tester depuis un téléphone du même réseau : `node tools/serve.mjs 8080 0.0.0.0`. Le serveur ne sert jamais les fichiers et dossiers cachés, comme `.git`.

La page déclare une Content-Security-Policy (dans [index.html](index.html)) : seuls les scripts, styles et images du site sont autorisés. Les styles dynamiques doivent passer par `element.style`, jamais par un attribut `style` écrit en texte.

Pour publier une nouvelle version :

1. Incrémenter `CACHE` dans [sw.js](sw.js), par exemple `gamescoring-v6` → `gamescoring-v7`. Sinon, les téléphones qui ont déjà installé l'appli garderont l'ancienne version.
2. Mettre le nouveau numéro de version dans [js/version.js](js/version.js) (affiché en bas de l'accueil) et dans [package.json](package.json).
3. Ajouter une entrée au [CHANGELOG.md](CHANGELOG.md), puis créer le tag `vX.Y.Z`.

Pour aller plus loin :

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) : organisation du code, données, navigation, mode hors ligne.
- [docs/AJOUTER-UN-JEU.md](docs/AJOUTER-UN-JEU.md) : comment ajouter un jeu ou une extension.
- [CHANGELOG.md](CHANGELOG.md) : historique des versions.
