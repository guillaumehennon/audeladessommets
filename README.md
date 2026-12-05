# Au-delà des sommets

Au-delà des sommets est un carnet de bords en français dédié à la photos et à la randos. Guillaume partage ses aventures sauvages depuis son crafter II aménagé pour l'occasion : présentation, films, galerie, matériel, fichiers GPX et contact. La vitrine utilise React, TanStack Start et Vite. Netlify redimensionne les images et recueille les messages via Netlify Forms.

## Démarrage local

Utiliser Node.js 24 et pnpm :

```sh
pnpm install
netlify dev --port 8889
```

Le site est alors accessible sur `http://localhost:8889`. Pour les messages de contact, l’enregistrement et la réception se vérifient sur un déploiement Netlify avec Forms activé, pas avec Vite seul.

## Personnaliser le carnet

- Modifier le nom et la description dans `src/lib/site.ts`, et les contenus de l’accueil dans `src/routes/index.tsx` et `src/lib/roadbook.ts`.
- Remplacer les illustrations et mini-films de démonstration dans `public/img/` et `public/video/` par vos médias, et mettre à jour leurs légendes.
- Remplacer les traces fictives de `public/gpx/` par des GPX vérifiés avant de les présenter comme des itinéraires réels.
- Les messages du formulaire apparaissent dans la rubrique Forms du projet Netlify. Le carnet accepte aussi des articles Markdown dans `content/posts/`.
