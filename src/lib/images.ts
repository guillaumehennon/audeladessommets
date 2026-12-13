import imageManifest from "./generated/image-manifest.json";

// ======================================================
// AU-DELÀ DES SOMMETS
// Gestion centralisée des photographies
// ======================================================

export type ImageDimensions = {
  width: number;
  height: number;
};

const manifest: Record<string, ImageDimensions> = imageManifest;

export const IMAGE_WIDTHS = [320, 480, 640, 720, 960, 1280, 1920, 2560];

// Identification des images locales
export function isLocalImage(src: string): boolean {
  return src.startsWith("/") && !src.startsWith("//");
}

// Récupération des dimensions réelles
export function getImageDimensions(src: string): ImageDimensions | undefined {
  if (!isLocalImage(src)) return undefined;

  return Object.prototype.hasOwnProperty.call(manifest, src)
    ? manifest[src]
    : undefined;
}
// Identification du type MIME des images locales
export function getImageMimeType(src: string): string | undefined {
  if (!isLocalImage(src)) return undefined;

  const extension = src.split(".").pop()?.toLowerCase();

  switch (extension) {
    case "webp":
      return "image/webp";
    case "jpg":
    case "jpeg":
      return "image/jpeg";
    case "png":
      return "image/png";
    case "avif":
      return "image/avif";
    case "gif":
      return "image/gif";
    default:
      return undefined;
  }
}

// Génération des URL Netlify Image CDN
export function getImageUrl(src: string, width: number, quality = 85): string {
  if (import.meta.env.DEV) return src;

  if (!isLocalImage(src)) return src;

  const params = new URLSearchParams({
    url: src,
    w: String(width),
    q: String(quality),
    fm: "webp",
  });

  return `/.netlify/images?${params.toString()}`;
}

// Résolutions disponibles sans dépasser
// la largeur maximale demandée
export function getImageWidths(maxWidth: number): number[] {
  return Array.from(
    new Set([...IMAGE_WIDTHS.filter((width) => width <= maxWidth), maxWidth]),
  ).sort((a, b) => a - b);
}

// Génération du srcset responsive
export function getImageSrcSet(
  src: string,
  maxWidth: number,
  quality = 85,
): string | undefined {
  if (import.meta.env.DEV || !isLocalImage(src)) {
    return undefined;
  }

  return getImageWidths(maxWidth)
    .map((width) => `${getImageUrl(src, width, quality)} ${width}w`)
    .join(", ");
}
