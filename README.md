# L’Écusson 36

[Ouvrir la boutique](https://escale-digitale-solutions.github.io/ecusson-36/)

Boutique humoristique consacrée à l’écusson Secours Nautiques du SDIS 36. Les commandes sont simulées, sans coordonnées, paiement ni envoi. Le panier et la réduction sont mémorisés dans le navigateur.

## Publication

Le site statique est prêt pour GitHub Pages à la racine du dépôt. Les chemins relatifs permettent de le publier dans un sous-dossier. Le fichier `.nojekyll` conserve les fichiers statiques tels quels.

## Développement

La version publiée comprend `index.html`, `boutique.js`, `style.css`, `favicon.svg`, les médias et les polices. Les composants React, le gabarit HTML et les règles de prix se trouvent dans `src/`. Le fichier `style.css` se modifie directement.

Pour régénérer le HTML et le JavaScript avec Node.js 20 ou plus récent, lancer ces commandes depuis la racine du projet.

```sh
npm install
npm run build
```

Publier aussi les fichiers générés `index.html` et `boutique.js` après chaque modification des sources. Les mentions de licence des bibliothèques sont reprises dans `LICENSES.txt`. Celles des polices figurent dans `fonts/`.
