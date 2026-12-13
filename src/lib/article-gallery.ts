import { z } from "zod";
import { marked } from "marked";

// ======================================================
// AU-DELÀ DES SOMMETS
// EDITORIAL 04 — Galeries photographiques
// ======================================================

export { GALLERY_PREVIEW_LIMIT } from "./article-gallery-config";

// Chemins des photographies locales
const galleryImagePathSchema = z
  .string()
  .trim()
  .regex(
    /^\/img\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.(?:webp|jpg|jpeg|png|avif)$/i,
    "Utiliser un chemin de photographie locale valide dans /img/",
  );

// Validation d'une photographie
export const articleGalleryPhotoSchema = z.object({
  src: galleryImagePathSchema,
  alt: z.string().trim().min(1),
  caption: z.string().trim().min(1).optional(),
});

// Validation d'une galerie
export const articleGallerySchema = z.object({
  id: z.string().regex(/^gallery-[1-9][0-9]*$/),
  title: z.string().trim().min(1),
  description: z.string().trim().min(1).optional(),
  photos: z.array(articleGalleryPhotoSchema).min(1),
});

// Types utilisés par le moteur éditorial et React
export type ArticleGalleryPhoto = z.infer<typeof articleGalleryPhotoSchema>;

export type ArticleGalleryData = z.infer<typeof articleGallerySchema>;

// ======================================================
// Interprétation du contenu Markdown d'une galerie
// ======================================================

export function parseArticleGallery(
  content: string,
  index: number,
): ArticleGalleryData {
  const id = "gallery-" + index;
  const lines = content.trim().split(/\r?\n/);

  let title: string | undefined;
  let description: string | undefined;
  let cursor = 0;

  // Lecture des métadonnées de la galerie
  while (cursor < lines.length) {
    const line = lines[cursor].trim();

    if (!line) {
      cursor++;
      continue;
    }

    if (line.startsWith("title:")) {
      if (title !== undefined) {
        throw new Error(id + " : titre déclaré plusieurs fois.");
      }

      title = line.slice("title:".length).trim();
      cursor++;
      continue;
    }

    if (line.startsWith("description:")) {
      if (description !== undefined) {
        throw new Error(id + " : description déclarée plusieurs fois.");
      }

      description = line.slice("description:".length).trim();
      cursor++;
      continue;
    }

    break;
  }

  // Lecture des photographies avec le moteur Markdown existant
  const markdown = lines.slice(cursor).join("\n");
  const tokens = marked.lexer(markdown);
  const photos: ArticleGalleryPhoto[] = [];

  for (const token of tokens) {
    if (token.type === "space") continue;

    if (token.type !== "paragraph" || !token.tokens) {
      throw new Error(id + " : contenu photographique invalide.");
    }

    for (const item of token.tokens) {
      if (item.type === "text" && !item.text.trim()) continue;

      if (item.type !== "image") {
        throw new Error(id + " : seules les photographies sont autorisées.");
      }

      photos.push({
        src: item.href,
        alt: item.text,
        caption: item.title?.trim() || undefined,
      });
    }
  }

  return articleGallerySchema.parse({
    id,
    title,
    description,
    photos,
  });
}

// ======================================================
// Détection des blocs de galerie dans un article Markdown
// ======================================================

export type ArticleGpxData = {
  id: string;
  title: string;
  file: string;
  duration?: string;
};

export function parseArticleGpx(content: string, index: number): ArticleGpxData {
  const values: Record<string, string> = {};
  for (const line of content.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const match = /^(title|file|duration):[ \t]*(.+)$/.exec(line);
    if (!match) throw new Error("Bloc GPX : paramètre invalide.");
    const [, key, value] = match;
    if (values[key] !== undefined || !value.trim()) {
      throw new Error("Bloc GPX : paramètre vide ou dupliqué.");
    }
    values[key] = value.trim();
  }
  if (!values.title || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(values.file ?? "")) {
    throw new Error("Bloc GPX : titre ou fichier invalide.");
  }
  return { id: "gpx-" + index, title: values.title, file: values.file,
    ...(values.duration ? { duration: values.duration } : {}) };
}

export type ArticleMarkdownBlock =
  | { type: "markdown"; content: string }
  | { type: "gallery"; gallery: ArticleGalleryData }
  | { type: "gpx"; gpx: ArticleGpxData };

export function splitArticleMarkdown(content: string): ArticleMarkdownBlock[] {
  const blocks: ArticleMarkdownBlock[] = [];
  const lines = content.split(/\r?\n/);

  let markdownLines: string[] = [];
  let galleryLines: string[] | null = null;
  let galleryIndex = 0;
  let gpxIndex = 0;
  let gpxLines: string[] | null = null;

  let fence: { marker: string; length: number } | null = null;

  function flushMarkdown() {
    const markdown = markdownLines.join("\n");

    if (markdown.trim()) {
      blocks.push({
        type: "markdown",
        content: markdown,
      });
    }

    markdownLines = [];
  }

  for (const line of lines) {
    // Lecture du contenu intérieur d'une galerie
    if (gpxLines !== null) {
      if (/^:::[ \t]*$/.test(line)) {
        blocks.push({ type: "gpx", gpx: parseArticleGpx(gpxLines.join("\n"), ++gpxIndex) });
        gpxLines = null;
      } else {
        gpxLines.push(line);
      }
      continue;
    }

    if (galleryLines !== null) {
      if (/^:::gallery[ \t]*$/.test(line)) {
        throw new Error("Les galeries imbriquées sont interdites.");
      }

      if (/^:::[ \t]*$/.test(line)) {
        galleryIndex++;

        blocks.push({
          type: "gallery",
          gallery: parseArticleGallery(galleryLines.join("\n"), galleryIndex),
        });

        galleryLines = null;
        continue;
      }

      galleryLines.push(line);
      continue;
    }

    // Protection des blocs de code Markdown
    if (fence !== null) {
      markdownLines.push(line);

      const closing = line.match(/^ {0,3}(`{3,}|~{3,})[ \t]*$/);

      if (
        closing &&
        closing[1][0] === fence.marker &&
        closing[1].length >= fence.length
      ) {
        fence = null;
      }

      continue;
    }

    const opening = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);

    if (opening && (opening[1][0] === "~" || !opening[2].includes("`"))) {
      fence = {
        marker: opening[1][0],
        length: opening[1].length,
      };

      markdownLines.push(line);
      continue;
    }

    if (/^:::gpx[ \t]*$/.test(line)) {
      flushMarkdown();
      gpxLines = [];
      continue;
    }

    // Ouverture d'une nouvelle galerie
    if (/^:::gallery[ \t]*$/.test(line)) {
      flushMarkdown();
      galleryLines = [];
      continue;
    }

    markdownLines.push(line);
  }

  if (galleryLines !== null) {
    throw new Error(
      "Galerie photographique non fermée : délimiteur ::: manquant.",
    );
  }

  if (gpxLines !== null) throw new Error("Bloc GPX non fermé.");

  flushMarkdown();

  return blocks;
}
