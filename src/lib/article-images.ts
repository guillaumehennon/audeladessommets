import { getImageDimensions, getImageUrl, getImageSrcSet } from "./images";

// ======================================================
// EDITORIAL 04 — Photographies responsives des articles
// ======================================================

const ARTICLE_IMAGE_MAX_WIDTH = 1920;
const ARTICLE_IMAGE_QUALITY = 88;

const ARTICLE_IMAGE_SIZES =
  "(max-width: 640px) 90vw, (max-width: 900px) 85vw, 760px";

function escapeAttribute(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// Cette fonction doit uniquement recevoir du HTML
// préalablement sécurisé par renderArticleMarkdown.

export function optimizeArticleImages(html: string): string {
  return html.replace(/<img\b(?:[^"'<>]|"[^"]*"|'[^']*')*>/gi, (tag) => {
    const attributes = new Map<string, string>();

    const pattern = /([a-zA-Z][\w:-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;

    for (const match of tag.slice(4).matchAll(pattern)) {
      attributes.set(match[1].toLowerCase(), match[2] ?? match[3] ?? "");
    }

    const src = attributes.get("src");

    if (!src) return tag;

    const dimensions = getImageDimensions(src);

    // Les images absentes du registre restent inchangées.
    if (!dimensions) return tag;

    const maxWidth = Math.min(ARTICLE_IMAGE_MAX_WIDTH, dimensions.width);

    const imageUrl = getImageUrl(
      src,
      Math.min(960, maxWidth),
      ARTICLE_IMAGE_QUALITY,
    );

    const srcSet = getImageSrcSet(src, maxWidth, ARTICLE_IMAGE_QUALITY);

    const optimized = [
      `src="${escapeAttribute(imageUrl)}"`,
      `alt="${attributes.get("alt") ?? ""}"`,
      `width="${dimensions.width}"`,
      `height="${dimensions.height}"`,
      `style="aspect-ratio: ${dimensions.width} / ${dimensions.height}"`,
      'loading="lazy"',
      'decoding="async"',
    ];

    const title = attributes.get("title");

    if (title !== undefined) {
      optimized.push(`title="${title}"`);
    }

    if (srcSet) {
      optimized.push(
        `srcset="${escapeAttribute(srcSet)}"`,
        `sizes="${ARTICLE_IMAGE_SIZES}"`,
      );
    }

    return `<img ${optimized.join(" ")} />`;
  });
}
