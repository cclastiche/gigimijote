# Les recettes de Maman : mode d'emploi

Livre de cuisine familial, site statique publié par GitHub Pages depuis `main`, à la racine. Ce dépôt est public et c'est le seul original : la version claude.ai est une archive.
Répondre en français simple, sans jargon. Le design et le rôle de chaque fichier sont décrits dans `DESIGN.md`, à lire avant toute modification.

## Quand on reçoit une nouvelle recette (photo, lien, texte)

1. Recopier fidèlement. Ne rien inventer : une information absente va dans `manque`, un doute dans `doute`, une annotation à la main dans `note`.
2. Vérifier que la recette n'existe pas déjà, puis l'ajouter à la fin de `RECETTES` dans `recettes.js`, sur le modèle des fiches voisines : `id`, `ajout` (date du jour), `index`, `titre`, `types`, `famille`, `source`, `cles`, `ingredients`, `etapes`. Les ingrédients d'`index` alimentent « Mon frigo » : reprendre les noms de `FAMILLES`.
3. Feuille d'origine : `img/<nom>-original.jpg`, droite, lisible, environ 1200 px de large, sans données cachées (EXIF, GPS). La déclarer dans `original`.
4. Image du plat : suivre `DESIGN.md` (détourée, ronde, ou illustration), puis ajouter la ligne dans `plats.js`.
5. Contrôler : `node outils/verifier.js` (Playwright). Regarder la nouvelle fiche en taille téléphone.
6. Publier directement sur `main`, un commit par recette. Attendre que la page en ligne soit à jour, puis donner le lien et la liste des doutes.

Demander avant de publier seulement si une quantité est illisible, ou si la feuille montre des coordonnées personnelles (téléphone, adresse, e-mail).
Pour revenir en arrière : `git revert`, jamais de réécriture de l'historique.

## Règles

- Personnes privées : prénom et initiale (« Muriel G. »), dans le texte et sur l'image de la feuille. Masquer le reste du nom avant le commit, car l'historique est public. Les auteurs publics restent cités en entier.
- Toutes les feuilles d'origine et toutes les photos sont gardées.
- Le titre est « Les recettes de Maman ». « Gigi mijote » n'est jamais visible sur les pages : seulement dans l'adresse et dans les données pour Google (`index.html`).
- Chemins relatifs et liens en `#`. Le site doit rester trouvable sur Google : pas de `noindex`. `robots.txt` écarte seulement les feuilles d'origine.
