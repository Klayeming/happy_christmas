# Le fil d'or

Un cadeau numérique pour Noël et le Nouvel An : dix scènes reliées par un seul fil d'or.
HTML, CSS et JavaScript natifs. Aucune bibliothèque, aucune connexion externe, aucun suivi.

**Avant d'envoyer le lien, fais ces cinq choses :**

1. Mets son prénom et son nom dans `js/contenu.js`.
2. Ajoute ses photos et les vôtres (voir plus bas).
3. Passe `afficherEmplacementsVides` à `false` dans `js/contenu.js`.
4. Écoute la musique, ou remplace-la.
5. Parcours le site en entier sur un téléphone.

---

## Tout se personnalise dans un seul fichier

Ouvre `js/contenu.js` avec n'importe quel éditeur de texte.

| Je veux... | Où |
|---|---|
| 1. Remplacer son nom | Partie 1 : `prenom`, `nom`, `surnom` |
| 2. Modifier les textes | Parties 4 à 9, une par scène |
| 3. Ajouter ses photographies | Dossier `assets/images/her/`, puis partie 7 (`toi`) |
| 4. Ajouter nos photographies | Dossiers `assets/images/us/` et `memories/`, puis partie 8 (`nous`) |
| 5. Remplacer la musique | Fichier `assets/audio/christmas-music.mp3` |
| 6. Modifier les couleurs | `css/style.css`, partie 1, tout en haut |
| 7. Modifier la dernière scène | Partie 9 (`finale`) |
| 8. Ajouter ou supprimer une photo | Copier ou supprimer un bloc `{ ... }` dans la partie 7 ou 8 |

Quatre règles d'écriture :

- le texte reste entre guillemets doubles : `"comme ceci"` ;
- chaque ligne se termine par une virgule ;
- des étoiles mettent un mot en valeur : `"ton *sourire*"` ;
- `{prenom}`, `{nom}` et `{surnom}` se remplacent tout seuls.

Si un guillemet ou une virgule manque, le site l'indique à l'écran. Corrige la dernière ligne modifiée.

**À propos du surnom.** L'animation où le fil écrit le mot est dessinée pour « Momie ». Avec un autre surnom, le site utilise automatiquement une police manuscrite.

---

## Les photographies

### Remplacer

Donne à ta photo le même nom que l'emplacement prévu et dépose-la dans le dossier :

```
assets/images/her/photo-01.jpg        ses portraits (photo-01 à photo-05)
assets/images/us/photo-01.jpg         vous deux (photo-01 à photo-03)
assets/images/memories/souvenir-01.jpg   un moment partagé
```

Le nom doit être identique, minuscules et extension comprises : `Photo-01.JPG` ne sera pas trouvé une fois en ligne.

### Ajouter

Dans `js/contenu.js`, copie un bloc et change le nom du fichier :

```js
{ fichier: "assets/images/her/photo-06.jpg", format: "paysage", cadrage: "50% 30%", legende: "Ton sourire", description: "Portrait de {prenom}" },
```

| Champ | Rôle |
|---|---|
| `format` | `"portrait"` (4:5), `"paysage"` (3:2) ou `"carre"` (1:1) |
| `cadrage` | La zone à garder dans le cadre. `"50% 20%"` montre plutôt le haut, `"50% 80%"` le bas |
| `legende` | Une phrase manuscrite sous le cadre, ou `""` |
| `description` | Lue par les lecteurs d'écran |

Les visages ne sont jamais étirés : l'image est recadrée, pas déformée. Un toucher sur le cadre ouvre la photo entière.

### Préparer

- **Format** : JPG. Les photos d'iPhone en `.heic` doivent être converties.
- **Taille** : environ 1600 pixels sur le grand côté, moins de 300 Ko. Un outil comme [squoosh.app](https://squoosh.app) le fait dans le navigateur.
- **Position GPS** : une photo de téléphone peut contenir le lieu où elle a été prise. La recompresser avec Squoosh retire cette information.

### Photos manquantes

- `afficherEmplacementsVides: true` : un cadre provisoire indique le nom du fichier attendu. C'est pratique pendant la préparation.
- `afficherEmplacementsVides: false` : les photos absentes disparaissent. Si aucune photo d'elle n'existe, la scène « Toi » est sautée. Sans photo de vous deux, la scène « Nous » garde seulement ton texte.

---

## La scène « Nous » : quatre mises en scène

Dans la partie 8 de `js/contenu.js`, change la valeur de `miseEnScene` :

| Valeur | Résultat | Photos conseillées |
|---|---|---|
| `"affiche"` | Une affiche de film, choix par défaut | 4 : une grande verticale et trois petites |
| `"collage"` | Un collage éditorial | 3 à 6 |
| `"grande-photo"` | Une seule photo avec ton texte | 1, très belle |
| `"galerie"` | Des cadres à faire glisser | 2 ou plus |

---

## La musique

Le fichier fourni est « Douce nuit » (Franz Xaver Gruber, 1818, domaine public), en version boîte à musique créée pour ce site. Tu peux l'utiliser librement.

- **La remplacer** : dépose ton fichier sous le même nom, `assets/audio/christmas-music.mp3`.
- **Volume** : `musique.volume`, de `0` à `1`. Sur iPhone, seules les touches du téléphone règlent le volume.
- **Démarrage** : la musique attend qu'elle touche le bouton « Musique ». Avec `demarrerAvecLaSurprise: true`, elle commence quand elle touche l'étiquette.
- **Sans fichier** : le bouton disparaît et tout le reste fonctionne.

---

## Tester sur ton ordinateur

Le plus simple : double-clique sur `index.html`.

Pour tester aussi sur ton téléphone, connecté au même Wi-Fi, ouvre un terminal dans le dossier du projet :

```bash
python3 -m http.server 8000
```

Sur l'ordinateur, ouvre `http://localhost:8000`. Sur le téléphone, ouvre `http://ADRESSE-IP-DE-L-ORDINATEUR:8000`.

Après une modification, recharge la page. Le site propose de reprendre là où tu t'étais arrêté ; pour tout revoir depuis le début, touche simplement l'étiquette.

---

## Publier gratuitement

### Netlify Drop, le plus simple

1. Crée un compte gratuit sur [netlify.com](https://www.netlify.com). Sans compte, le site est supprimé au bout d'une heure.
2. Ouvre [app.netlify.com/drop](https://app.netlify.com/drop) et dépose le dossier `christmas-experience`.
3. Dans les réglages du projet, change le nom pour obtenir une adresse plus jolie.
4. Pour une mise à jour, dépose à nouveau le dossier dans l'onglet des déploiements du même projet.

### Cloudflare Drop, en alternative

Ouvre [cloudflare.com/drop](https://cloudflare.com/drop), dépose le dossier, puis rattache le site à un compte gratuit pour le conserver.

### Vie privée

- Toute personne qui a le lien peut voir le site et les photos. Choisis un nom d'adresse difficile à deviner et envoie le lien seulement à elle.
- Le site demande aux moteurs de recherche de ne pas le référencer.
- Évite GitHub Pages avec un compte gratuit : le dépôt doit être public, donc les photos aussi.

### Aperçu du lien (WhatsApp, etc.)

Une image d'aperçu est fournie : `assets/images/decorations/apercu.jpg`. Pour qu'elle s'affiche, remplace dans `index.html` la valeur de `og:image` par l'adresse complète, puis publie à nouveau :

```html
<meta property="og:image" content="https://ton-site.netlify.app/assets/images/decorations/apercu.jpg">
```

---

## Ce qu'elle peut faire

| Geste | Effet |
|---|---|
| Toucher l'écran | Affiche tout de suite le texte en cours |
| Bouton Retour du téléphone | Revient à la scène précédente |
| Sommaire | Retourne à une scène déjà découverte |
| Revenir plus tard | Propose de reprendre là où elle s'était arrêtée |
| Clavier : `→` `←` `Espace` | Avancer, reculer, accélérer |

Une scène déjà vue s'affiche directement en entier. « Revivre la surprise », à la fin, rejoue toutes les animations.

---

## Organisation du projet

```
christmas-experience/
├── index.html              structure des dix scènes
├── css/
│   └── style.css           couleurs (en haut), puis une partie par scène
├── js/
│   ├── contenu.js          TOUT CE QUI SE PERSONNALISE
│   └── script.js           le moteur du site
├── assets/
│   ├── images/
│   │   ├── her/            ses photographies
│   │   ├── us/             vos photographies à deux
│   │   ├── memories/       vos souvenirs
│   │   └── decorations/    forêt, sapin et image d'aperçu
│   ├── audio/              la musique
│   ├── fonts/              polices et leurs licences
│   └── icons/              icônes de l'onglet et du téléphone
└── README.md
```

`contenu.js` est séparé de `script.js` pour que changer une phrase ne demande jamais de toucher au code.

### Dans `script.js`

| Partie | Rôle |
|---|---|
| `Rythme` | Attentes, accélération au toucher, arrêt propre d'une scène |
| `Textes` | Découpage en mots, délais, révélation |
| `Suivi` | Défilement qui accompagne la lecture |
| `Fil` | Tracé du fil d'or aux dimensions de l'écran |
| `Ambiance` | Neige, étoiles et lueurs, sur un seul canvas |
| `Musique` | Lecture, fondus, pause quand l'onglet est masqué |
| `Photos`, `Galerie`, `Visionneuse` | Chargement, cadres, photo entière |
| `Scenes` | Une entrée par scène : `preparer()` puis `jouer()` |
| `Navigation` | Transitions, sommaire, bouton Retour, reprise |

### Accessibilité et performance

- Le réglage « Réduire les animations » du téléphone est respecté : les textes apparaissent sans déplacement.
- Tout est utilisable au clavier.
- Les animations portent surtout sur `transform` et `opacity`.
- La neige s'arrête quand la page n'est pas visible.
- Les photos se chargent seulement après l'ouverture de la surprise.
- La seule donnée enregistrée est le numéro de la dernière scène vue, dans le navigateur de la personne.

Le site demande un navigateur récent : Chrome ou Edge 108, Safari 16, Firefox 121, ou plus récent.
