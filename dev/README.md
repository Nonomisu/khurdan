# Développement d'Iloh Khurdan

L'appli publiée (`index.html` + `app.js` à la racine) est **générée** à partir de l'aperçu :

| Fichier | Rôle |
|---|---|
| `dev/apercu.html` | Source de l'interface et de toute la logique (version « aperçu » autonome, sans Firebase). C'est **ce fichier** qu'on modifie. |
| `dev/persist.js` | Ajouté à la fin d'`app.js` : sérialisation des données et API `window.RP_APP` utilisée par `sync.js`. |
| `dev/discord-part.js` | Ajouté à la fin d'`app.js` : envoi des journées validées sur Discord (embed + image du récap), lien direct `?fiche=…&jour=…`. |
| `dev/jeu-mj-part.js`, `dev/jeu-mj.css` | Ajoutés par `build.py` : fiche de jeu temporaire du MJ (`shared/partie`). |
| `dev/build.py` | Transforme l'aperçu en appli : retire ce qui est propre à l'aperçu, branche Discord et la connexion. Chaque remplacement est vérifié. |
| `sync.js` | Écrit à la main : connexion Google, lecture/écriture Firestore, mises à jour en direct. |
| `firebase-config.js` | Configuration publique du projet Firebase `khurdans-afc03`. |

## Modifier l'appli

1. Modifier `dev/apercu.html` (et au besoin `dev/persist.js`, `dev/discord-part.js`, `sync.js`).
2. `python3 dev/build.py` — régénère `index.html` et `app.js`.
3. `node --check app.js`, puis tests ci-dessous.
4. `git commit` puis `git push` : GitHub Pages publie en 1 à 2 minutes.

## Copie de test

`python3 dev/build.py test` régénère `test/` (même base Firebase, mais rien n'y est enregistré ni envoyé sur Discord).
En ligne : `https://nonomisu.github.io/khurdan/test/` ; l'admin y choisit, dans le bandeau, le joueur dont il veut voir l'appli
(`?voir=eden`). Les nouvelles d'un autre joueur n'y sont pas visibles (les règles ne les montrent qu'à leur destinataire).
À relancer après chaque `python3 dev/build.py` pour que la copie de test suive l'appli.

## Tests

`dev/tests/` contient un test de bout en bout (Playwright) avec un Firestore simulé (`dev/tests/mockfb/`,
stockage dans localStorage, partagé entre onglets) : admin, deux joueuses, un compte non invité.

```
python3 -m http.server 8765        # à la racine du dépôt, dans un autre terminal
node dev/tests/groupe.js           # largeur téléphone (420 px)
node dev/tests/groupe.js 1280      # largeur PC
node dev/tests/fiche.js            # fiches de personnage (onglet « Fiche »)
node dev/tests/fiche-rp.js         # icônes des fiches et reprise depuis le site Fiches RP
node dev/tests/reprises.js         # coupures de réseau : historique, potions, nouvelles, registre de chasse
node dev/tests/fiches-gardees.js   # les fiches déjà remplies restent intactes après une mise à jour
node dev/tests/saisies-gardees.js  # rien de tapé ne se perd : réseau coupé, refus, texte pas publié, 5 h, image Discord
node dev/tests/lectures.js         # nombre de lectures Firestore, captures à la demande, saisie regroupée
node dev/tests/inventaire.js       # inventaire des personnages, stock de Cheyenne, usage par le MJ
node dev/tests/listes.js           # listes déroulantes (doigt à 420, souris à 1280)
node dev/tests/listes-partout.js   # ouvre chaque liste et chaque champ à suggestions de l'appli
node dev/tests/cases.js            # cases et puces à cocher, page par page
node dev/tests/ordre.js            # ordre alphabétique avec chaque filtre, Sheyen parmi les invités
node dev/tests/menu-fixe.js 420    # puis 1280 : la liste des noms ne bouge pas quand on change de page
node dev/tests/meteo.js            # animation météo de l'accueil
node dev/tests/anniversaires.js    # anniversaires au calendrier, sur les fiches et en nouvelle
```

## Données Firestore

- `access/{adresse}` : `player`, `role` (`admin` ou `joueur`) — créé par l'admin, décide qui entre
- `players/{id}` : nom, couleur, rôle (page d'admin, à venir)
- `characters/{id}` : `player`, `addedActs`, `removedActs`, `addedRegions`, `customPlaces`, catégories — créé par l'admin
- `days/{id}/months/{AAAA-MM}` : un champ par jour (`"30"`), journée encodée (Sets → `{$set:[…]}`)
- `days/{id}/months/fiche` et `days/{id}/months/fiche~{clé}` : fiche de personnage (textes) et ses images, une par document
- `couples/{couple}` : `chars`, `players` ; dessous, tout ce qui est intime (nuits chaudes, protection) — à brancher
- `shared/global` : alertes, événements, arcs, jalons, contrats, jours de travail
- `shared/day-AAAA-MM-JJ` : ce qui lie des personnages ce jour-là (nuits calmes, journées jouées en RP, météo)
- `shared/inventaires` : inventaire de chaque personnage (`items`, `last` : dernier usage noté par le MJ)
- `shared/cornes` : messages de la corne archivés, par joueur (`{ joueur: { clé de la nouvelle: date } }`, sans texte)
- `shared/discord` : `webhook` du salon commun (lu par les joueurs, réglé par l'admin)
- `news/{clé}` : `from`, `to`, `text`, `charId`, `key`, `read`, `createdAt`, `pushedAt`
- `pushSubs/{joueur}/subs/{id}` : abonnements aux notifications
- `today/{id}` : encart public des fiches (`mood`, `activities`, `place`, `updatedAt`)

Les règles de sécurité ne sont pas dans le dépôt : elles sont dans la console Firebase, onglet Règles de Firestore.
