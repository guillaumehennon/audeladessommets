/* ==================================================
   AU-DELÀ DES SOMMETS
   Fonctions centralisées de référencement SEO
   ================================================== */

import { siteUrl, siteSocialImage } from "./site";

// Génération d'une URL absolue
export function absoluteUrl(path = "/") {
  return new URL(path, `${siteUrl}/`).href;
}

// Génération d'une URL canonique
export function canonicalUrl(path = "/") {
  const url = new URL(absoluteUrl(path));

  // Suppression des paramètres et des ancres
  url.search = "";
  url.hash = "";

  // Normalisation des URL sans slash final
  if (url.pathname !== "/") {
    url.pathname = url.pathname.replace(/\/+$/, "");
  }

  return url.href;
}

// URL canonique d'un article
export function postUrl(slug: string) {
  return canonicalUrl(`/posts/${encodeURIComponent(slug)}`);
}

// Génération des balises associées à une URL
export function canonicalLink(path = "/") {
  return {
    rel: "canonical",
    href: canonicalUrl(path),
  };
}

// Génération des métadonnées sociales
type SocialMetadataOptions = {
  title: string;
  description: string;
  url: string;
  type?: "website" | "article";
  image?: {
    src: string;
    alt: string;
    width?: number;
    height?: number;
    type?: string;
  };
};

export function socialMetadata({
  title,
  description,
  url,
  type = "website",
  image = siteSocialImage,
}: SocialMetadataOptions) {
  const imageUrl = absoluteUrl(image.src);

  return [
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:type", content: type },
    { property: "og:url", content: url },
    { property: "og:image", content: imageUrl },
    { property: "og:image:alt", content: image.alt },

    ...(image.width
      ? [{ property: "og:image:width", content: String(image.width) }]
      : []),

    ...(image.height
      ? [{ property: "og:image:height", content: String(image.height) }]
      : []),

    ...(image.type ? [{ property: "og:image:type", content: image.type }] : []),

    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: imageUrl },
    { name: "twitter:image:alt", content: image.alt },
  ];
}
