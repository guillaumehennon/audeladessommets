# Hors Bitume

Vitrine éditoriale francophone sur la vie en van, construite avec React et TanStack Start, déployée sur Netlify.

- `src/routes/index.tsx` contient les rubriques de la page d’accueil et les petites interactions (menu, visionneuse et formulaire). Préférer les contrôles HTML natifs pour la navigation au clavier, les médias et les listes repliables.
- `src/lib/roadbook.ts` regroupe les légendes, les vidéos, le matériel et les GPX. `src/lib/site.ts` alimente le nom du site et ses métadonnées.
- `src/styles.css` contient les polices locales, les variables graphiques et les styles responsifs. Les sources sont dans `public/img/`, `public/video/` et `public/gpx/`. Les photos sont redimensionnées via le CDN Netlify.
- `public/__forms.html` enregistre statiquement le formulaire. Les champs doivent correspondre exactement à ceux de la page React ; les envois sont adressés à ce fichier statique, et non au rendu SSR de l’accueil.
- `content/posts/` contient les articles Markdown servis par les routes `posts` et `category`. Les dates du frontmatter utilisent le format `YYYY-MM-DD`. Conserver la validation des slugs et l’assainissement du HTML.

Les illustrations et films de départ ont été créés pour le site ; ils ne documentent pas un voyage réel. Les GPX de démonstration ne sont pas des itinéraires navigables. Remplacer ces contenus et leurs légendes ensemble lors de la publication de contenus personnels. Ne pas modifier les fichiers générés par TanStack Router ou Content Collections à la main.
