# Les recettes de Maman : mode d'emploi

Livre de cuisine familial, site statique publié par GitHub Pages depuis `main`, à la racine. Ce dépôt est public et c'est le seul original : la version claude.ai est une archive.
Répondre en français simple, sans jargon. Le design et le rôle de chaque fichier sont décrits dans `DESIGN.md`, à lire avant toute modification.

## Quand on reçoit une recette

Une recette envoyée, même sans un mot, est une demande de l'ajouter : tout faire, jusqu'à la mise en ligne. Demander avant de publier seulement si une quantité est illisible, ou si la feuille montre des coordonnées personnelles (téléphone, adresse, e-mail).

### 1. Tout lire, selon le format

| Reçu | Que faire |
|---|---|
| Photo de feuille, page de livre, écriture à la main | Lire en entier et agrandir les passages difficiles. C'est la feuille d'origine. |
| Capture d'écran (Instagram, message, site) | Pareil. Un texte coupé en haut ou en bas va dans `manque`. Enlever la barre du téléphone et les noms de personnes privées. |
| Texte écrit ou dicté, fichier | Reprendre tel quel. Pas de feuille d'origine : ne pas mettre `original`. |
| Lien (site, Instagram, TikTok) | Ouvrir la page : légende, puis images, puis voix de la vidéo, à relire. Page bloquée : le dire et demander une capture ou le texte, ne jamais reconstituer de mémoire. |
| Plusieurs images | Souvent une seule recette en plusieurs pages. Parfois plusieurs recettes sur une page : une fiche chacune, avec la même feuille. |
| Photo du plat seule | Ce n'est pas une recette : c'est l'image d'une recette déjà là. Demander laquelle si ce n'est pas clair. |

Le message qui accompagne l'envoi fait partie de la recette : titre, auteur, catégorie, « ajouter un peu de marsala », « sans pépites ». Il l'emporte sur la feuille.

### 2. Recopier fidèlement

- Vérifier d'abord que la recette n'est pas déjà dans le livre (titre et ingrédients). La même : compléter la fiche. Une autre version : deux fiches.
- Ne rien inventer, ne rien corriger en silence. Information absente : `manque`. Doute ou incohérence : `doute`, sur la ligne concernée. Annotation à la main : `note`. Une correction à la main l'emporte sur le texte imprimé.
- Une recette incomplète est gardée, avec ce qui manque.
- Quantités en toutes lettres (« 2 cuillères à soupe »), étapes à l'infinitif, une action par étape.
- Quand la famille répond à un doute, corriger la fiche et enlever le `doute` ou le `manque`.

### 3. Écrire la fiche

À la fin de `RECETTES` dans `recettes.js`, sur le modèle des fiches voisines :

- Toujours : `id` (minuscules et tirets), `ajout` (date du jour, AAAA-MM-JJ), `index`, `titre`, `types`, `cles`, `ingredients`, `etapes`.
- S'ils sont connus : `pour`, `prepa`, `cuisson`, `repos`, `four`, `source`, `lien`, `original`, `manque`.
- `index` : les ingrédients principaux, avec les noms exacts de `FAMILLES`. Ils servent à « Mon frigo ». `cles` : les autres mots utiles pour la recherche.
- `types` : `entree`, `plat`, `dessert`, `apero` ou `sauce`, plusieurs si besoin. Un plat a une `famille` : `viande`, `poisson` ou `vegetarien`. Un cake salé a un `id` qui commence par `cake-`.
- Ne pas créer de nouvelle catégorie sans demande.

Puis une ligne dans `plats.js` : nom court `n` (une trentaine de lettres au plus), image, et rayon `g` pour un dessert (`tartes`, `gateaux`, `cuillere`, `petits`).

### 4. Source et lien

- `source` : la personne, le livre ou le compte, comme écrit sur la feuille. « LAC » reste tel quel. Une recette de Clara : « Recette de Clara ».
- Chercher la recette en ligne et comparer les quantités. `lien.type` : `source` (la même recette), `compte` (l'auteur seulement), `proche` (une version voisine). Pas de lien plutôt qu'un lien douteux.
- Compléter une partie manquante depuis la page exacte de la recette est permis, en le disant dans la fiche.

### 5. Images

- Feuille d'origine : droite, lisible, environ 1200 px de large. `python3 outils/photo.py feuille <recette> <image> [page 2…]` donne `img/<recette>-original.jpg`, à déclarer dans `original`.
- Image du plat, dans cet ordre :
  1. la photo envoyée ou celle de la feuille, si elle est nette. Facile à découper : découpée (`p:"c"`). Sinon ronde (`p:"r"`), cadrée sur le plat, sans texte ni visage : `python3 outils/photo.py plat <recette> <image> x y côté` ;
  2. sinon une illustration (`d`), selon `DESIGN.md`. Photo floue, sombre, en noir et blanc ou minuscule : illustration.
- Ne pas aller chercher de photo sur internet : la famille en donnera une. Une photo envoyée plus tard remplace l'illustration.
- Une photo qui porte une mention de droits (©, nom d'un site) n'est pas utilisée comme image du plat, et la mention n'est jamais effacée : mettre une illustration et le dire. Si l'origine d'une photo n'est pas claire, le signaler.
- Une photo qui existe doit s'afficher : ne pas laisser `d` seul quand la photo est bonne.

### 6. Contrôler, publier, rendre compte

1. `node outils/verifier.js` doit finir sans erreur. Regarder la fiche et sa carte dans la liste, en taille téléphone, et relire la fiche face à l'original.
2. Publier directement sur `main`, un commit par recette. Attendre que la page en ligne soit à jour et le vérifier.
3. Répondre court : le lien `https://gigimijote.fr/#<recette>`, l'image choisie, puis la liste des doutes et de ce qui manque, à confirmer.

Pour revenir en arrière : `git revert`, jamais de réécriture de l'historique.

## Règles

- Personnes privées : prénom et initiale (« Muriel G. »), dans le texte et sur l'image de la feuille. Masquer le reste du nom avant le commit, car l'historique est public. Les auteurs publics restent cités en entier.
- Toutes les feuilles d'origine et toutes les photos sont gardées, pages de livres comprises.
- Le titre est « Les recettes de Maman ». « Gigi mijote » n'est jamais visible sur les pages : seulement dans l'adresse et dans les données pour Google (`index.html`). Pas de slogan, pas de mot de passe.
- Le livre s'adresse à une cuisinière expérimentée : ton simple, jamais de « vous ne savez pas quoi faire ».
- Penser d'abord au téléphone et à la tablette.
- Chemins relatifs et liens en `#`. Le site doit rester trouvable sur Google : pas de `noindex`. `robots.txt` écarte seulement les feuilles d'origine.
- Les corrections du site, autres que les recettes, passent par une PR. Elle est fusionnée quand on le demande.
- Le bœuf en croûte d'Annick a été retiré à la demande de la famille : ne pas le remettre.
