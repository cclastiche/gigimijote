# Le livre et son design system

Site statique, sans étape de construction : ouvrir `index.html` depuis n'importe quel hébergement suffit.

| Fichier | Rôle |
|---|---|
| `index.html` | Le squelette : haut de page, menu, zone de la page. |
| `design.css` | Les variables (couleurs, polices, tailles par écran) et leurs valeurs par défaut. |
| `livre.css` | Les composants : boutons, cartes, fiche, frigo. N'utilise que les variables. |
| `livre.js` | Les pages, la recherche, le frigo, la navigation. |
| `recettes.js` | Les recettes. |
| `plats.js` | L'image et le nom court de chaque recette. |
| `dessins.js` | L'ancienne palette (`P`) et les anciens dessins, utilisés en secours. |
| `design.js` | La logique du design : palette, rôles, ambiances, polices. Même fichier dans l'atelier. |
| `design-livre.js` | Lit le design enregistré et reçoit les essais de l'atelier. |
| `outils/verifier.js` | Contrôle de toutes les pages et de toutes les fiches avant publication. |
| `outils/photo.py` | Prépare la photo ronde d'un plat et la feuille d'origine. |
| `img/` | Photos et feuilles d'origine. |
| `img/plats/` | Plats découpés, photos rondes, illustrations. |
| `img/ingredients/` | Dessins des ingrédients. |

## Règles

- Ne jamais écrire une couleur, une police ou une taille de titre en dur : passer par une variable.
- Les variables portent le nom de leur rôle (`--bandeau`), jamais celui de leur teinte.
- Un texte posé sur une couleur prend la variable `--sur-…` de cette couleur, calculée pour rester lisible.
- Le texte passe devant les images. Le nom d'une catégorie est juste au-dessus de son image.
- Une photo est découpée. Trop difficile à découper : elle reste ronde. Découpe laide ou photo floue : illustration.
- Une illustration montre un seul plat simple, sous son meilleur angle, sans ombre au sol ni ingrédients autour.
- L'illustration est dessinée en grand et l'ingrédient principal se reconnaît tout de suite. Pas d'empilement en tour, pas de kaki partout.
  Angle : gâteaux et volailles de trois quarts, cannelés et mille-feuilles de côté, le rond vu du dessus seulement quand il s'y prête.
  Modèles à suivre : `saintjacques`, `canneles`, `millefeuille`.
- Pas de bordure blanche autour des photos. Pas de compteur de recettes ni d'ingrédients.
- Dans les listes, un plat montre son image et son nom, sans le temps de cuisson. Les temps sont sur la fiche.
- Les vraies photos passent d'abord, surtout sur l'accueil.
- Boutons d'au moins 52 px de haut sur téléphone, 56 px ailleurs. Texte des recettes d'au moins 17 px.
- Une recette peut être à deux endroits : un cake végétarien est dans Cakes salés et dans Végétarien.

## Variables

| Variable | Usage |
|---|---|
| `--fond`, `--encre`, `--encre-douce`, `--trait` | Page, texte, texte secondaire, filets |
| `--bandeau`, `--sur-bandeau` | Bandeaux, menu du téléphone |
| `--accent`, `--sur-accent` | Bouton principal, choix en cours |
| `--carte`, `--sur-carte`, `--sur-carte-douce`, `--trait-carte` | Pages à lire, champ de recherche, tuiles |
| `--lien`, `--lien-sur-carte`, `--note`, `--sur-note` | Liens, annotations de maman |
| `--police-titre`, `--police-texte` | Polices |
| `--t-…` | Tailles de texte, pour les trois largeurs d'écran : moins de 600, moins de 1024, au-delà |
| `--gouttiere`, `--section`, `--entre-lignes`, `--entre-colonnes`, `--colonnes` | Espaces et grille |
| `--rayon`, `--rayon-petit`, `--pilule`, `--filet`, `--ombre` | Formes |
| `--echelle`, `--z` | Taille du texte : choix du design, choix du lecteur (A− et A+) |

## Ajouter une recette

1. L'ajouter dans `recettes.js`. Elle s'affiche aussitôt, avec sa photo en rond.
2. Pour une plus belle carte, ajouter une ligne dans `plats.js` : nom court, et photo découpée (`p:"c"`), ronde (`p:"r"`) ou illustration (`d`).
   Une photo a deux tailles : `img/plats/<recette>.webp` (880 px) et `img/plats/<recette>-s.webp` (440 px).

## Un design

Un objet JSON. Les rôles pointent vers une couleur de la palette, par son nom.

```json
{"v":2,"fond":"jaune","encre":"bleu","bandeau":"bleu","accent":"bleu","carte":"creme","lien":"bleu","note":"jaune",
 "pal":{"jaune":"#FFE9A6","bleu":"#1B2A66","creme":"#FFFAEC"},
 "police":"Caprasimo","texte":"Figtree","r":24,"z":1,"grain":false,"image":"photos"}
```

`DS.valide(design)` complète ce qui manque et ignore ce qui est inconnu, ou un design d'une version plus ancienne (`v`).

## Changer le design hors de claude.ai

Dans l'atelier, onglet Code : copier les variables dans `design.css` et le JSON dans `DEF` de `design.js`. Le site n'a besoin d'aucune base.
