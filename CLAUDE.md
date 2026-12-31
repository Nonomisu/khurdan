# Notes de travail : Iloh Khurdan

À lire au début de chaque conversation sur ce dépôt. Le `README.md` et `dev/README.md` présentent l'appli et ses données.

## Cette appli
- Appli de groupe de la tribu Khurdan, thème `t-khurdan` (bleu nuit, ocre `#b9785a`, beige doré `#c9ae8f`, police Alegreya SC, glyphe ▼).
- Personnages : en tête de `dev/apercu.html` (`C`, groupe « Khurdans », invités). Recopiés depuis Journée RP : `c.mirror` (lecture seule ici).
- **Ordre alphabétique partout** (demande de Nono) : `C` est trié par nom juste après sa déclaration ; ne pas compter sur l'ordre d'écriture. Le menu garde ses deux rubriques, Khurdans puis Invités.
  Sheyen est une invitée depuis le 30 décembre 2026 (à ne pas confondre avec Cheyenne, Khurdan). Le wrap 2026 garde la tribu d'alors (`TRIBE_OF`).
- **Liste des noms fixe** (demande de Nono) : `renderNav` ne la fait jamais défiler, même en changeant de page ; seul le joueur la déplace. Test : `node dev/tests/menu-fixe.js`.
- Retirer un joueur : l'enlever de `PLAYERS` (`dev/apercu.html`) et de `PLAYERS`/`PLAYER_NAME` (`vps/miroir/pont.js`). Son adresse encore invitée apparaît alors sous « Anciens joueurs » dans « Administration · joueurs », où Nono retire l'accès. Test : `node dev/tests/anciens-joueurs.js`.
- Documents partagés `shared/*` (écrits par tous les joueurs) : `events`, `inventaires`, `projects`, `potions`, `steppe`, `chasse`, `chasse-AAAA-MM`,
  `countdown`, `discord` (un seul webhook commun), `almanach-AAAA`, `selle-AAAA-MM`, `wrapjrp-AAAA`.
- **Écritures** (`sync.js`, « écritures suivies », depuis le 30 décembre 2026) : toute écriture d'un joueur passe par `putD`/`updD`/`delD`, jamais directement par `setDoc`…
  Elle est notée sur l'appareil (`localStorage`, `iloh-attente:{joueur}:{onglet}`) jusqu'à la réponse de la base, renvoyée si elle est refusée, et reprise à l'ouverture suivante (`replay`) ;
  si la case a changé entre-temps ailleurs, rien n'est remplacé, un bandeau demande. « Enregistré » ne s'affiche que quand plus rien n'attend. Les images ne sont pas notées (trop lourdes).
  Page ouverte après 5 h : `newDay` recharge au repos, sinon bandeau (`RP_APP.busy`). Texte pas encore publié : gardé au réaffichage par `keepDrafts` (`dev/persist.js`), rien à prévoir par page.
  Image Discord dessinée hors écran (`recapAside`). Test : `node dev/tests/saisies-gardees.js`.
  Un mois de l'historique n'est noté chargé qu'une fois lu (`loadMonth`) ; raté : message et « Réessayer ». `potTake` rend `null` si la base n'a pas répondu, `false` si le stock est vide.
  Côté VPS, `iloh-miroir` refait un envoi raté (5 s, 30 s, 2 min, 10 min). Test : `node dev/tests/reprises.js`.
- **Lectures Firestore** (quota gratuit : 50 000 par jour, et les règles comptent environ une lecture de plus par demande) : un document suivi en direct
  ne se lit jamais aussi avec `getDoc` ; il passe par `live()` dans `sync.js` (`first` au chargement, `on` dans `listen()`). Captures du jour : à la demande (`watchShot`).
  Fiches : saisie regroupée (`FP_WAIT` 3 s, `FP_MAX` 12 s), envoyée aussitôt en changeant de page ou en quittant l'appli.
  **Aucune copie des journées sur les appareils des joueurs** (choix de Nono) ; seule une saisie pas encore envoyée y attend. Test : `node dev/tests/lectures.js`.
  Nouvelles : à l'ouverture, seulement les non lues et celles du jour (`openNews`) ; toutes, une seule fois, à l'ouverture du tableau pour la corne (`loadAllNews`).
  Index composé à créer par Nono dans la console Firebase : collection `news`, `to` croissant, `createdAt` croissant ; tant qu'il manque, l'appli lit tout comme avant.
- Nouvelles : `RP_SYNC.newsOnce(clé, {to, text, charId})`. Rafraîchissement sans saut de page : `fullH`/`holdHeight`/`holdPlace`.
- Services du VPS (dossier `vps/`) : `iloh-miroir` (recopie + `pont.js`), `iloh-notifs`, `iloh-sauvegarde`, `iloh-chronique`.

## Mécaniques
- **Fiche de personnage** (onglet « Fiche », depuis fin décembre 2026) : même modèle que les Fiches RP de Nono (classes `fp-`). Données dans `days/{perso}/months/fiche`
  et une image par document `fiche~{clé}`, à côté des journées : lues par tous, écrites seulement par le joueur du personnage, y compris
  pour les recopiés (`canFiche`, jamais touchées par `iloh-miroir`). Chargées à la première ouverture (`RP_SYNC.watchFiche`).
  Mise en page resserrée choisie par Nono (portrait à côté de l'identité, deux colonnes, rubriques vides masquées à la lecture).
  `ficheJeu(id)` donne la partie « Fiche de jeu » en valeurs simples, `data-mj-slot` est l'emplacement du bouton « MJ ».
  Naissance : jour, mois et âge, jamais d'année à l'écran (choix de Nono). `born` garde « AAAA-MM-JJ », année déduite de l'âge pour qu'il avance à chaque anniversaire ;
  morceau inconnu laissé vide (« -06-12 » ; sans jour, l'âge avance le 1er du mois ; né un 29 février, le 28 les années non bissextiles) ; `age` : texte libre (« Environ 55 ans »), lu seulement sans année dans `born`.
  Titres acquis : rubrique pliable « Titres » (clé `titres` : titre, description, icône au choix), juste au-dessus de « Fiche de jeu », masquée tant qu'elle est vide ; sur le site Fiches RP, seulement pour les cinq personnages de `FP_RP`, et reprise par « Reprendre ma fiche RP ».
  Relations tendues : rubrique « En froid » (clé `froid`). Bouton « ? » (« Tuto » au survol) à côté de « Fiche de jeu », en lecture et en saisie :
  ouvre le tuto de Nono (Google Docs), lien dans `FP_TUTO` (`dev/apercu.html`) ; vide, le bouton est affiché mais n'ouvre rien.
  Icônes au choix (`FP_ICONS`, dessins dans `FP_SVG`) : celles du site Fiches RP, sur les listes d'activités, de goûts (« Aime », « N'aime pas »), de relations, de compétences, d'armes et de malus ; clé enregistrée dans `ic` (ne jamais renommer une clé). Elles seront reprises telles quelles dans la 4e appli.
  Bouton « Reprendre ma fiche RP » (personnages de `FP_RP`, visible de Nono seul) : lit https://nonomisu.github.io/fiches-rp/ au moment de l'appui et ne remplit que les rubriques vides ;
  dans une liste déjà remplie, seulement les icônes manquantes. Images de couple écartées (`FP_RP_NOIMG`). Nouvelle icône ou nouveau titre de rubrique dans Fiches RP : les ajouter aussi ici.
  Bouton « Mettre à jour ma fiche de jeu » (`fpMaj`, mêmes personnages) : remplace aptitudes, compétences, armes, résistances, bonus et malus (`FP_MAJ`) par ceux de la Fiche RP, après une fenêtre qui montre chaque changement.
  PV, points de destin, équipement, inventaire et reste de la fiche ne bougent pas ; ce qui est « À compléter » sur la Fiche RP laisse la valeur d'Iloh telle quelle.
  Tests : `node dev/tests/fiche.js` et `node dev/tests/fiche-rp.js` (dépôt fiches-rp à côté de celui-ci, ou `FICHES_RP=dossier`).
  Le site Fiches RP a les mêmes rubriques que les fiches d'Iloh ; `FP_RP_LISTS` dit lesquelles sont reprises. Ne modifier le site que si Nono le demande. Depuis fin décembre 2026, Nono modifie ses fiches depuis le site (`modifier.js`) : `git pull` avant d'y toucher ; une image marquée `data-iloh="non"` n'est pas reprise. Avant de publier un changement des fiches : `node dev/tests/fiches-gardees.js` (rien de déjà saisi ne doit bouger).
- **Règles des fiches de jeu** (`REGLE` dans `dev/apercu.html`, depuis le 29 décembre 2026) : code commun recopié à l'identique dans `modifier.js` (Fiches RP) et dans Chasse aux Yokais ; toute modification se fait partout.
  Aptitude +50 par point ; compétence et arme : apprenti +100 (1 pt), amateur +200 (2 pts), spécialiste +300 (3 pts) ; résistance (+) +100, (++) +300, sur les dés de défense ; malus −300.
  Le joueur saisit les points ou choisit le niveau, jamais le bonus : il est recalculé à l'affichage et pour le MJ (`ficheJeu`, `res` pour les résistances). Fiches d'avant : arme sans niveau, lue avec l'ancien barème (+500 spécialiste, +300 amateur, +100 apprenti).
  « Érudisme » s'appelle « Magie » (clé `eru` gardée). Rubrique « Résistances » : clé `resist`. Bonus de race et d'expérience : au choix du joueur, à placer lui-même dans ses points.
- **Inventaire** (petit sac à droite de « Fiche de jeu », fenêtre à part `inv-`, `invOpen` dans `dev/apercu.html`) : rempli par le joueur du personnage, lu par tous.
  Données dans `shared/inventaires` (et non dans la fiche : le MJ doit pouvoir y noter un usage). L'ancienne liste `inv` de la fiche sert de départ et n'est jamais effacée (`invSeed`) ; la reprise des Fiches RP passe toujours par elle.
  Clé d'un objet tirée de son nom (`invKey`) ; une préparation de Cheyenne a la clé `p_{potion}`. Toute potion prise dans le stock (inventaire ou page des potions, `potTake`) arrive dans l'inventaire, dans la même écriture que le décompte.
  Objet consommé (`u`, noté par le MJ) : barré dans le volet MJ et dans l'inventaire, y compris après l'événement, jusqu'à ce que le joueur choisisse « Remettre » ou « Retirer » (choix de Nono).
  S'il en reste, rien n'est barré : pastilles pleines et creuses et « 1/2 consommé ». Une potion remise ou ajoutée avec « + » est toujours prise dans le stock de Cheyenne (`potTake`, `back`).
  Stock de Cheyenne : une ligne d'icônes, ni grande ni déroulante (demande de Nono). Test : `node dev/tests/inventaire.js`.
- **Fiche de jeu du MJ** (`dev/jeu-mj-part.js`, `dev/jeu-mj.css`, module `MJ`, classes `mj-`) : version temporaire de la fiche de jeu pendant un événement.
  Bouton « MJ » en haut à droite de l'onglet « Fiche » de chaque personnage (`data-mj-slot`, choix de Nono) ; « + Personnage » dans la fenêtre pour en ouvrir d'autres. Données dans `shared/partie` (une entrée par personnage, supprimée par
  « Fin d'utilisation ») ; valeurs de départ lues par `ficheJeu(id)`, jamais modifiées. Exception, l'inventaire : celui du personnage, en direct ; « Utiliser » le décompte pour de bon (`invUse`), « Annuler » rend l'objet ; un objet ajouté par le MJ ne dure que l'événement. MJ par défaut : Nono et Jynette (`mj` dans `PLAYERS`) ; Nono en ajoute ou en retire dans « Administration · joueurs » (`players/{id}.mj`, écrit par l'admin seulement). Seul celui qui a ouvert la fiche la modifie,
  le joueur du personnage la voit en direct ; reprise possible par un autre MJ après 12 h sans geste. Le bouclier encaisse avant les PDV.
  Dé de 0 à 999 en haut de la fenêtre du MJ (bouton en forme de dé de JDR à vingt faces, sans texte : demande de Nono) : un appui lance, un autre relance ; le résultat remplace le titre, reste sur l'appareil du MJ et n'est jamais enregistré.
  Module autonome, prévu pour être repris dans la 4e appli. Test : `node dev/tests/jeu-mj.js`.
- **Listes déroulantes** (`LST`, `#lst` dans `dev/apercu.html`, depuis fin décembre 2026) : tout `<select>` est habillé d'office, et sa liste ouverte est dessinée par l'appli
  (celle du navigateur ne prend pas nos couleurs). Écrire un `<select>` normal et écouter `change` : rien d'autre à faire. Ne pas donner le focus à un `<select>`
  au doigt (l'iPhone ouvrirait aussi son menu). Une liste ouverte compte comme une saisie (`isTyping`). 
  Champ de texte à suggestions : `<input data-list="id">` avec un `<datalist id>`, jamais `list=` (menu gris du navigateur). Tests : `node dev/tests/listes.js` et `listes-partout.js` (ouvre chaque liste de l'appli).
- **Cases et puces à cocher** : tout `<input type="checkbox">` ou `radio` est habillé d'office (`dev/apercu.html`), rien à ajouter. Test : `node dev/tests/cases.js`.
- **Chasse** : rangs (« pas de rang, pas de chasse »), Shiruun « Maître de chasse » (seul son joueur valide), oiseaux, gibier petit/grand/exceptionnel,
  tirage commun du groupe. Code commun avec Journée RP.
- **Chasses de groupe** (depuis le 28 décembre 2026) : trois par semaine (matin 8 h, après-midi 14 h, nuit 22 h, trois jours différents),
  tirées par `battueWeek` (code commun avec Journée RP et `pont.js`), annoncées le dimanche. Inscriptions dans l'onglet « Chasses de groupe » de l'accueil (`renderBattues`, `shared/battues`),
  sans limite de personnages, désinscription jusqu'au début ; « Chasse en groupe » ne se coche plus à la main : elle est ajoutée sur la fiche
  du jour de la chasse (`s.battue`, moment, autres inscrits). Prises : chasseur au rang le plus élevé ; un inscrit seul chasse quand même.
  Une fois les inscriptions closes, l'onglet montre les prises du groupe et des oiseaux (`battueCatch`, même tirage que les fiches) ;
  les chasses passées y restent jusqu'à la fin de la semaine (demande de Nono).
  Nouvelles : nouvel inscrit (appli ou pont), chasses de la semaine le dimanche et rappel du jour (pont). Test : `node dev/tests/battues.js`.
- **Projets** : étapes, actions par étape, étapes réservées à certains personnages (`steps[i].who`), aussi faisables depuis Journée RP via le pont.
- **Tableau de Javkhaanhun** : « Messages reçus à la corne » et « Tes messages déposés » se plient (`mailFoldHtml`, choix gardé sur l'appareil). Chacun archive les messages reçus à sa corne : dates dans `shared/cornes`, jamais le texte (`shared` est lu par tous) ;
  le message reste dans `news`, dont un joueur ne peut changer que `read`. Test : `node dev/tests/tableau.js`.
- **Liens** (onglet « Liens » de chaque personnage, à la place du bouton de l'accueil : demande de Nono) : le personnage au centre, ses compagnons autour, d'après les activités communes notées sur sa fiche ou sur la leur (`linksOf`, `withActs`).
  Un seul jour compté par date et par duo ; dix compagnons au plus sur le dessin, tous dans la liste « Détail par personnage », qui se plie (`mailFoldHtml`, choix gardé sur l'appareil, demande de Nono). Version test en Artefact : `python3 dev/version-test/fabriquer.py dossier` (journées inventées de `exemples.js`). Test : `node dev/tests/liens.js`.
- **Potions de Cheyenne** (seule Cheyenne remplit le stock), **Nouvelles de la steppe** (titre, description, anonymat, archivées après 3 jours),
  **carte** (`YURTS`, `occupantsOf`, `iloh-carte.webp`), **compte à rebours** (Tsagaan Sar, 7 février 2027).

## Wrap de l'Iloh (`dev/wrap-iloh-part.js`, `dev/wrap-iloh.css`, module `IW`)
- Ajoutés par `build.py` (absent de l'aperçu seul). Classes et animations préfixées `iw-` pour ne jamais se mélanger aux styles de l'appli.
- Visible du **27 décembre à 14 h** au **10 janvier à 5 h** ; aperçu secret `#apercu-wrap` (Nono y écrit l'almanach ; la mention « ajouté par Nono » n'est visible que de lui).
- Parcours : cadeau sur l'accueil → année de la tribu (chiffres, carte de yourte en yourte, almanach, prise de l'année, inséparables,
  Naadam avec la course « en selle » et le prix d'honneur de Tsewang, quiz « Qui a fait ça ? », mot de Nono) → choix du personnage → son wrap.
- Course « plus rapide en selle » : heure de la première saisie de la journée (`shared/selle-AAAA-MM`), notée par l'appli et, pour les recopiés, par `iloh-miroir`.
- **Pas d'envoi Discord** (supprimé en décembre 2026 à la demande de Nono, code d'envoi retiré). Le code des images (`IW.shot`) reste, sans quiz ni rien d'intime.
- Test complet : `node dev/tests/wrap-iloh.js 420` et `1280`.

## Les applis RP de Nono : vue d'ensemble (bloc identique dans les trois dépôts)

| Appli | Dépôt | Site | Projet Firebase | Rôle |
|---|---|---|---|---|
| Journée RP | `Nonomisu/journee-rp` | https://nonomisu.github.io/journee-rp/ | `journal-rp` | Appli du couple : joueurs `corentin` (Nono) et `elle` (Jynette). **Source** des personnages partagés. |
| Iloh Khurdan | `Nonomisu/khurdan` | https://nonomisu.github.io/khurdan/ | `khurdans-afc03` | Appli de groupe de la tribu Khurdan (plusieurs joueurs). |
| S9 Interact' | `Nonomisu/s9-interact` | https://nonomisu.github.io/s9-interact/ | `s9-interact` | Appli de groupe de Solution 9, construite sur le modèle d'Iloh. |

Liens entre les applis (tous passent par le VPS, jamais d'appli à appli) :
- **Recopie** (`*-miroir`) : les personnages tenus dans Journée RP sont recopiés, en lecture seule, dans l'appli de groupe
  (Iloh : `ILOH_MIRROR`, S9 : `S9_MIRROR`). Un personnage n'est recopié que dans **une** appli de groupe (`DESTS` dans Journée RP).
  Le contenu intime et les activités privées sont filtrés (`transform.js`, `publicEntry`, `isPrivateAct`).
- **Retour** : activités communes acceptées dans l'appli de groupe → `iloh/{id}/months` ou `s9/{id}/months` dans Journée RP.
- **Pont** (Iloh seulement, `vps/miroir/pont.js` du dépôt khurdan) : résumé de l'Iloh du jour → `iloh/_live/months/{AAAA-MM-JJ}`
  dans Journée RP ; gestes faits depuis Journée RP (champ `ilohOps`, jamais recopié) → exécutés dans l'Iloh.
  Wrap : `shared/wrapjrp-AAAA` (Iloh) → `iloh/_live/months/wrap-AAAA` (Journée RP).
- **Code commun** recopié à l'identique entre applis, entre deux balises de commentaire (`// ==== … code commun …` / `// ==== Fin du code commun …`) :
  humeurs (familles d'humeur), chasse, chasses de groupe (aussi dans `pont.js`). Toute modification se fait partout à la fois.

## Règles qui valent toujours
- Nono n'est pas développeur : expliquer simplement, donner des commandes prêtes à coller (PowerShell sur son PC Windows,
  bash sur le VPS), une étape à la fois. Il teste sur iPhone et sur PC.
- Sauvegarder avant toute modification sensible (données, services, règles Firestore).
- **Rien d'intime ne quitte Journée RP** : ni nuits chaudes, ni activités privées, ni contenu « vie intime ». Les applis de groupe
  et Discord commun n'en reçoivent jamais.
- Accorder les textes au genre de chaque personnage (`isFem`).
- **Jamais de secrets dans les dépôts** (publics) : clés de service Firebase, clés VAPID privées, webhooks, adresses e-mail.
  L'adresse de test de Nono ne s'utilise qu'en variable d'environnement (`NONO_EMAIL`), jamais écrite dans un fichier.
- Pas de `npm audit fix` automatique.
- Plusieurs conversations travaillent sur les mêmes dépôts : toujours `git pull --rebase` avant de modifier et avant de pousser,
  ne jamais écraser le travail d'une autre conversation. Ne pas toucher au dépôt `le-grand-bazar`.
- Commits : `git -c user.name=Claude -c user.email=noreply@anthropic.com commit`, puis `git pull --rebase -q && git push -q`,
  puis vérifier que `git ls-remote origin HEAD` = `git rev-parse HEAD`.

## Méthode de travail
1. Modifier la source (`dev/apercu.html` et les `dev/*-part.js`, `dev/persist.js`, `sync.js`), **jamais** `app.js`/`index.html` directement.
2. `python3 dev/build.py` (et `python3 dev/build.py test` dans les applis de groupe, pour la copie `test/`).
3. Tests Playwright avec le Firestore simulé (`dev/tests/mockfb`) : `python3 -m http.server 8765` à la racine,
   puis `node dev/tests/<test>.js` à **420** et à **1280** px. Vérifier : aucune erreur, pas de débordement horizontal,
   pas de saut de page au rafraîchissement. Dates fixées avec `ctx.clock.setFixedTime(...)`.
4. Commit + push : GitHub Pages publie en 1 à 2 minutes.

## Pièges connus
- **La journée RP commence à 5 h** (`rpDay = maintenant − 5 h`, calculé au chargement de la page). Pour un événement à heure fixe,
  comparer avec `Date.now()` (comme `wrapOpenNow`), pour qu'une page restée ouverte bascule sans rechargement.
- `dev/build.py` remplace des lignes précises de l'aperçu et **vérifie** chaque remplacement : si on modifie une de ces lignes
  dans l'aperçu, adapter aussi `build.py`.
- Les règles Firestore sont dans la console Firebase, pas dans les dépôts. Un nouveau document hors des chemins déjà ouverts
  peut demander une modification des règles (à faire par Nono, pas à pas).
- Les services du VPS ont des tests (`node test-*.js`) qui doivent finir par « Tout est bon. » avant tout redémarrage.

## VPS (OVH) : `ssh -p 2222 ubuntu@51.91.122.199`
- Services pm2 : `quiz-bot`, `journee-rp`, `iloh-miroir`, `iloh-notifs`, `iloh-sauvegarde`, `iloh-chronique`, `s9-miroir`, `s9-notifs`,
  `s9-pixel`, `s9-sauvegarde`, `s9-chronique`. **Ne jamais arrêter ni casser `quiz-bot` et `journee-rp`** ; ne redémarrer que le service concerné.
- Copies des dépôts : `~/khurdan-depot`, `~/s9-interact-depot`. Clés dans `~/secrets` (jamais dans un dépôt).
- Mettre à jour un service : `cd ~/<depot> && git pull`, copier `vps/<service>/*` vers `~/<préfixe>-<service>/`, lancer ses tests,
  puis `pm2 restart <préfixe>-<service>`.

## Créer une nouvelle appli de groupe tirée de Journée RP (sur le modèle d'Iloh Khurdan et de S9 Interact')
1. Cahier de lancement avec Nono : joueurs, personnages, lesquels sont tenus dans Journée RP (recopiés), thème, mécaniques propres.
2. Nouveau projet Firebase (connexion Google, Firestore, clé API restreinte au domaine github.io) ; règles écrites avec Nono.
3. Nouveau dépôt : copie d'Iloh Khurdan (ou de S9 si plus proche), mécaniques khurdanes retirées, `firebase-config.js`
   du nouveau projet, `PLAYERS`/`GROUP_DEFS`/`C` en tête de `dev/apercu.html`, sans adresse e-mail.
4. Côté Journée RP : nouvelle entrée dans `DESTS` (liste des recopiés, `coll`, `hideKey`), collection de retour, choix du groupe.
5. Services du VPS avec un préfixe propre (`<app>-miroir`, `-notifs`, `-sauvegarde`, `-chronique`), clé de service et clés VAPID
   propres au projet ; chaque service vérifie au démarrage que sa clé est la bonne. Recopie de l'historique une fois (`--tout`).
6. Webhook Discord, invitations (`access/{adresse}`), test de bout en bout avec deux joueurs.
7. Mettre à jour le tableau « vue d'ensemble » ci-dessus **dans les quatre dépôts**.
