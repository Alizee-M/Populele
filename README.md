# Populele – mes chansons

Petite application web pour le **Populele 1** (ukulélé connecté à 72 LEDs), qui remplace l'app PopuMusic.
Elle permet de jouer **n'importe quelle chanson** : on colle les accords et paroles copiés depuis un site, et les
doigtés s'allument sur le manche au fil de la chanson.

👉 **Adresse de l'app : https://alizee-m.github.io/Populele/**

## Utilisation sur iPhone

L'app affiche elle-même ce tuto quand on l'ouvre dans Safari, avec un bouton « Ouvrir dans Bluefy » (lien
`bluefy://open?url=…`). Tuto complet, sur n'importe quel appareil : https://alizee-m.github.io/Populele/#tuto

Safari et Chrome sur iPhone ne donnent pas accès au Bluetooth aux sites web. Il faut passer par **Bluefy**
(navigateur gratuit sur l'App Store, qui ajoute le Web Bluetooth).

1. Installer **Bluefy – Web BLE Browser** depuis l'App Store.
2. Fermer complètement l'app PopuMusic (sinon elle garde la connexion).
3. Allumer le Populele (appui long 4–5 s sur le bouton).
4. Dans Bluefy, ouvrir l'adresse ci-dessus, puis toucher **Connecter** et choisir le ukulélé.
   Si la liste est vide : Réglages › **Voir tous les appareils**.
5. À la première connexion, une seule lumière s'allume : toucher la même case à l'écran, et l'app règle le sens des
   cordes et des cases toute seule. À refaire si besoin dans Réglages › **Vérifier les lumières pas à pas**.
6. Pour revenir facilement à l'app, l'ajouter aux favoris de Bluefy.

Autre possibilité, pas encore essayée avec ce projet : l'extension gratuite [beacio](https://beacio.com/) ajoute le
Bluetooth à Safari (iOS 18 ou plus récent). La page doit rester dans un onglet Safari normal.

Tout marche aussi sans micro : un bouton permet toujours d'avancer à la main.

Sur Android, l'app marche directement dans Chrome.

## Fonctions

- **Chansons** : ajout par copier-coller, deux formats reconnus :
  - accords au-dessus des paroles (format des sites d'accords) ;
  - ChordPro : `[C]Au clair de la [G]lune`.
  - Les accords en notation française (Do, Ré, Lam, Sib7…) sont reconnus.
- **Lecture** : l'accord en cours s'allume sur le manche, avec le schéma à l'écran et l'accord suivant.
  Bouton « Suivant », ou défilement **Auto** au tempo choisi (avec bip de métronome en option).
  Changement de tonalité (transposition) et toucher un accord dans les paroles pour y sauter.
- **M'attendre** (dans une chanson) : le micro écoute, et la chanson avance quand le bon accord est joué.
- **Rythme** (dans une chanson) : flèches bas/haut pendant le défilement Auto, avec accompagnement joué par l'app.
- **Apprendre** : 10 leçons (toutes ouvertes, dans l'ordre qu'on veut), 7 mélodies note par note, 5 rythmes,
  deux jeux (*Une minute chrono*, *Trouve la note*), et les **Lumières** (animations, dessin, message défilant,
  réaction au son).
- **Accordeur** : au micro, ou à l'oreille avec les notes de référence.
- **Accords** : bibliothèque des 12 notes × 12 types d'accords, allumés sur le manche.
- **Réglages** : connexion, assistant de vérification des lumières, tests des LEDs, calibrage, sauvegarde/restauration des chansons, journal Bluetooth.

Sans compte, les chansons sont enregistrées dans le navigateur du téléphone (pensez à faire « Sauvegarder » de temps en temps).

## Mettre l'app en ligne

L'adresse doit être en **https** avec un certificat valide, sinon le navigateur refuse le Bluetooth et le micro.

**GitHub Pages** (gratuit, https inclus) : Settings › Pages › Source « Deploy from a branch » › branche `main`,
dossier `/ (root)` › Save.

Ici il n'y a pas de compte : tout reste sur le téléphone.

**Chez soi, avec comptes** (Portainer) : chacun se connecte, et ses chansons et progrès sont enregistrés sur le serveur.
1. Stacks › Add stack, nom `populele`, méthode **Repository**.
2. Repository URL : `https://github.com/Alizee-M/Populele`, référence `refs/heads/main`, fichier `docker-compose.yml`.
3. Environment variables : ajouter `CODE`, un code secret d'au moins 8 caractères. Il sert à créer un compte ou à changer un mot de passe oublié.
4. Deploy. L'app répond en http sur le port 8095 (variable `PORT` pour en changer).
5. Dans Nginx Proxy Manager : Proxy Hosts › Add, un nom de domaine à soi, schéma `http`, adresse du serveur, port `8095`,
   puis onglet SSL : demander un certificat et cocher « Force SSL ».

Ne pas ouvrir le port 8095 sur Internet : seul le proxy https doit être joignable de l'extérieur.
L'app marche aussi dans un sous-dossier, si le proxy retire le nom du dossier.
Les données sont dans le volume Docker `donnees`, un fichier par personne. Mise à jour : « Pull and redeploy », les données restent.

## Sources et crédits

| Élément | Source | Utilisation |
|---|---|---|
| Protocole Bluetooth des LEDs (trame `F1` + 4×3 octets + 6 octets, caractéristique `0000dc86-…`, ordre des cordes G C E A, puce Dialog DA14580 / service `fef5`) | [serdrad0x/Hackulele](https://github.com/serdrad0x/Hackulele) — fichiers `ABOUT.md` (section *Bluetooth data*) et `bluez.py`, commit `880859c` (avril 2019), licence **Apache 2.0** | Protocole réimplémenté en JavaScript dans `js/ble.js` ; aucun code copié |
| Service Bluetooth `ffa0` et nom `populele` | [sbeh/populele-gui](https://github.com/sbeh/populele-gui.github.io), [JokerCatz/openfret](https://github.com/JokerCatz/openfret) (`notes/PROTOCOL-NOTES.md`) | Informations seulement ; aucun code copié |
| Format ChordPro | [Spécification ChordPro](https://www.chordpro.org/chordpro/) (format ouvert) | Lecture des directives `{title:}`, `{artist:}`, `{comment:}` et des accords `[C]` dans `js/parser.js` |
| Web Bluetooth | [Spécification W3C Web Bluetooth](https://webbluetoothcg.github.io/web-bluetooth/) | API utilisée dans `js/ble.js` |
| Bluefy | [Bluefy – Web BLE Browser](https://apps.apple.com/app/bluefy-web-ble-browser/id1492822055) (App Store) | Navigateur conseillé sur iPhone (non inclus) |
| Doigtés d'accords | Positions usuelles du ukulélé + algorithme de recherche écrit pour ce projet | `js/chords.js`, vérifiés par `tests/run.mjs` |
| Écoute au micro et sons | Méthode de McLeod (hauteur), chroma par transformée de Fourier (accords), Karplus-Strong (cordes pincées) : algorithmes publics, réimplémentés | `js/audio.js`, vérifiés sur des sons de synthèse par `tests/run.mjs` |
| Leçons, rythmes, mélodies | Textes écrits pour ce projet ; airs du domaine public | `js/lessons.js` |
| Catalogue de chansons | Airs et paroles du domaine public ; accords simplifiés écrits pour ce projet | `js/catalog.js` |
| Grilles d'accords Springsteen et Winehouse | Suites d'accords relevées sur ukutabs.com et ukulele-tabs.com, simplifiées et transposées, **sans paroles** (elles sont protégées, et ce dépôt est public) | `js/catalog.js` |

Tout le reste du code (interface, parseur, métronome) a été écrit pour ce projet.

## Développement

Aucune dépendance, aucun build : ce sont des fichiers statiques.

```bash
python3 -m http.server 8000   # puis ouvrir http://localhost:8000
node tests/run.mjs            # tests : doigtés, trames Bluetooth, parseur
```

Fichiers :
- `js/ble.js` – connexion Bluetooth et construction des trames LED
- `js/chords.js` – reconnaissance des noms d'accords et doigtés
- `js/parser.js` – lecture des chansons collées
- `js/audio.js` – micro, accordeur, reconnaissance des accords, sons
- `js/lessons.js` – leçons, rythmes, mélodies, lettres lumineuses
- `js/learn.js` – écrans Apprendre, Accordeur, Lumières, assistant de réglage
- `js/catalog.js` – chansons fournies
- `js/share.js` – envoi de chansons par lien
- `js/app.js` – chansons, accords, réglages, navigation
- `sw.js` – cache hors-ligne

## Limites connues

- Micro testé seulement avec des sons de synthèse : sur un vrai ukulélé, surtout dans le bruit, il peut se tromper.
- Testé uniquement avec un faux appareil Bluetooth : le premier essai sur le vrai Populele peut demander un
  ajustement du calibrage. En cas de souci de connexion, copier le **journal Bluetooth** (Réglages) et l'ouvrir en issue.
- Les LEDs ne gèrent que allumé/éteint (pas de luminosité) via Bluetooth.
- Populele 2 (14 cases, à choisir dans Réglages › Modèle) : non essayé. On suppose qu'il parle comme le 1, car l'app officielle n'a qu'une seule catégorie « populele »
  (même nom, même service, d'après openfret). Personne ne l'a encore confirmé sur un vrai Populele 2.
