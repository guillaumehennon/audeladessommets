import { marked, Marked, Renderer } from "marked";
import sanitizeHtml from "sanitize-html";
import { z } from "zod";
import {
  splitArticleMarkdown,
  type ArticleGalleryData,
  type ArticleGpxData,
} from "./article-gallery";

// ======================================================
// EDITORIAL 04 — Blocs de rendu des articles
// ======================================================

export type ArticleRenderBlock =
  | { type: "html"; html: string }
  | { type: "gallery"; gallery: ArticleGalleryData }
  | { type: "gpx"; gpx: ArticleGpxData };

export function prepareArticleMarkdown(content: string) {
  const blocks = splitArticleMarkdown(content);
  const galleries: (
    | { marker: string; gallery: ArticleGalleryData; gpx?: never }
    | { marker: string; gpx: ArticleGpxData; gallery?: never }
  )[] = [];

  let prefix = "ARTICLEGALLERYPLACEHOLDER";

  while (content.toUpperCase().includes(prefix)) {
    prefix += "X";
  }

  const markdown = blocks.some((block) => block.type !== "markdown")
    ? blocks
        .map((block) => {
          if (block.type === "markdown") {
            return block.content;
          }

          const marker = prefix + galleries.length + "END";

          if (block.type === "gpx") {
            galleries.push({ marker, gpx: block.gpx });
          } else {
            galleries.push({ marker, gallery: block.gallery });
          }

          return marker;
        })
        .join("\n\n")
    : content;

  return {
    markdown,
    galleries,
  };
}

export function restoreArticleBlocks(
  html: string,
  galleries: ReturnType<typeof prepareArticleMarkdown>["galleries"],
): ArticleRenderBlock[] {
  const blocks: ArticleRenderBlock[] = [];
  let remainingHtml = html;

  for (const { marker, gallery, gpx } of galleries) {
    const id = (gallery ?? gpx)!.id;
    const placeholder = "<p>" + marker + "</p>";
    const position = remainingHtml.indexOf(placeholder);

    if (position === -1 || html.split(marker).length !== 2) {
      throw new Error(id + (gpx ? " : repère GPX absent ou ambigu." : " : repère de galerie absent ou ambigu."));
    }
    let depth = 0;
    let boundaryDepth: number | undefined;

    sanitizeHtml(
      remainingHtml.slice(0, position) +
        '<p data-gallery-boundary="' +
        marker +
        '">' +
        marker +
        "</p>" +
        remainingHtml.slice(position + placeholder.length),
      {
        onOpenTag(name, attributes) {
          if (name === "p" && attributes["data-gallery-boundary"] === marker) {
            boundaryDepth = depth;
          }

          depth++;
        },
        onCloseTag() {
          depth--;
        },
      },
    );

    if (boundaryDepth !== 0) {
      throw new Error(
        id + (gpx ? " : le bloc GPX doit être au premier niveau du HTML." : " : la galerie doit être au premier niveau du HTML."),
      );
    }

    const before = remainingHtml.slice(0, position);

    if (before.trim()) {
      blocks.push({
        type: "html",
        html: before,
      });
    }

    if (gpx) blocks.push({ type: "gpx", gpx });
    else if (gallery) blocks.push({ type: "gallery", gallery });

    remainingHtml = remainingHtml.slice(position + placeholder.length);
  }

  if (remainingHtml.trim()) {
    blocks.push({
      type: "html",
      html: remainingHtml,
    });
  }

  return blocks;
}

const slugSchema = z
  .string()
  .regex(
    /^[a-zA-Z0-9]+(?:[-_][a-zA-Z0-9]+)*$/,
    "Use a URL segment containing letters, numbers, hyphens, or underscores",
  );

const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD")
  .refine((value) => {
    const date = new Date(`${value}T00:00:00Z`);
    return (
      !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
    );
  }, "Use a valid calendar date");

export const postSchema = z
  .object({
    title: z.string().trim().min(1),
    summary: z.string().trim().min(1),
    categories: z.array(z.string().trim().min(1)).default([]),
    slug: slugSchema.optional(),
    image: z
      .string()
      .trim()
      .min(1)
      .refine(
        (value) =>
          /^https:\/\//.test(value) ||
          (!value.includes(":") && !value.startsWith("//")),
        "Use a public image path or HTTPS URL",
      )
      .optional(),
    imageAlt: z.string().optional(),
    date: dateSchema,
    updated: dateSchema.optional(),
    draft: z.boolean().default(false),
    featured: z.boolean().default(false),
    content: z.string(),
  })
  .refine((post) => !post.updated || post.updated >= post.date, {
    message:
      "La date de modification doit etre posterieure ou egale a la date de publication",
    path: ["updated"],
  });

export function resolvePostSlug(slug: string | undefined, path: string) {
  if (slug !== undefined) return slugSchema.parse(slug);
  return slugSchema.parse(
    path
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, ""),
  );
}

export function assertUniqueSlugs(
  posts: { slug: string; _meta: { filePath: string } }[],
) {
  const paths = new Map<string, string>();
  for (const post of posts) {
    const previous = paths.get(post.slug);
    if (previous)
      throw new Error(
        `Duplicate post slug "${post.slug}" in ${previous} and ${post._meta.filePath}. Set a unique frontmatter slug.`,
      );
    paths.set(post.slug, post._meta.filePath);
  }
}

export function renderMarkdown(content: string) {
  return sanitizeHtml(marked.parse(content, { async: false }), {
    allowedTags: [...sanitizeHtml.defaults.allowedTags, "img"],
    allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,
      img: ["src", "alt", "title", "width", "height"],
      code: ["class"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    allowProtocolRelative: false,
  });
}
// ======================================================
// EDITORIAL 01 — Temps de lecture automatique
// ======================================================

export const WORDS_PER_MINUTE = 200;
export const TARGET_READING_MINUTES = 5;

export function calculateReadingTime(
  html: string,
  blocks: readonly ArticleRenderBlock[] = [],
) {
  const text = sanitizeHtml(html, {
    allowedTags: [],
    allowedAttributes: {},
    textFilter: (text) => ` ${text} `,
  });

  const decodedText = text
    .replace(/&(?:nbsp|#160|#xA0);/gi, " ")
    .replace(/&(?:apos|#39|#x27);/gi, "'")
    .replace(/&(?:[a-z]+|#\d+|#x[0-9a-f]+);/gi, " ");

  const galleryTexts = blocks.flatMap((block) => {
    if (block.type !== "gallery") return [];

    const { gallery } = block;

    return [
      gallery.title,
      gallery.description ?? "",
      ...gallery.photos.map((photo) => photo.caption ?? ""),
    ];
  });

  const editorialText = [decodedText, ...galleryTexts].join(" ");

  const words = Array.from(
    new Intl.Segmenter("fr", {
      granularity: "word",
    }).segment(editorialText),
  ).filter((segment) => segment.isWordLike).length;

  const minutes = Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));

  return {
    words,
    minutes,
    exceedsTarget: minutes > TARGET_READING_MINUTES,
  };
}
// ======================================================
// EDITORIAL 02 — Sommaire automatique
// ======================================================

export type TocHeading = {
  id: string;
  title: string;
  level: 2 | 3;
};

export function createHeadingId(title: string) {
  const id = title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return `section-${id || "titre"}`;
}

export function createHeadingIdGenerator() {
  const used = new Set<string>();

  return (title: string) => {
    const base = createHeadingId(title);
    let id = base;
    let index = 2;

    while (used.has(id)) {
      id = `${base}-${index}`;
      index++;
    }

    used.add(id);

    return id;
  };
}

export function shouldShowToc(headings: readonly TocHeading[]) {
  return headings.filter((heading) => heading.level === 2).length >= 3;
}
// ======================================================
// EDITORIAL 03 — Rendu Markdown avec sommaire
// ======================================================

export function renderArticleMarkdown(content: string) {
  const headings: TocHeading[] = [];
  const generateId = createHeadingIdGenerator();

  const parser = new Marked({
    renderer: {
                     // Identification automatique des tableaux éditoriaux
      table(token) {
        const headers = token.header.map((cell) =>
          cell.text.trim().toLowerCase(),
        );

        let tableClass = "article-table";

        if (headers.join("|") === "jour|étape|distance|d+") {
          tableClass += " article-table-itinerary";
        } else if (
          [
            "matériel|modèle",
            "produit|quantité",
            "caractéristique|mon tour du mont-blanc",
            "contenance|utilisation",
          ].includes(headers.join("|"))
        ) {
          tableClass += " article-table-equipment";
        }

        let html = Renderer.prototype.table.call(this, token).replace(
          "<table>",
          `<table class="${tableClass}">`,
        );

                  // Identification des lignes de synthèse dans tous les tableaux Markdown
        html = html.replace(
          /<tr>(\s*<td\b[^>]*>\s*(?:total(?: général)?|sous[- ]total|(?:distance|durée) totale|(?:dénivelé|poids|budget|coût|prix|montant) total)\s*<\/td>)/gi,
          '<tr class="article-table-total">$1',
        );
                const caption = tableCaptions.get(token);

        if (caption) {
          const safeCaption = caption
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;");

          html = html.replace(
            /(<table[^>]*>)/,
                        (_: string, openingTag: string) =>
              openingTag + `<caption>${safeCaption}</caption>`,
          );
        }

        return html;
      },
      paragraph(token) {
        const tokens = token.tokens;

        // Une photographie seule dans un paragraphe
        if (tokens.length !== 1) {
          return false;
        }

        const image = tokens[0];

        if (image.type !== "image" || !image.title?.trim()) {
          return false;
        }

        const imageHtml = this.parser.parseInline(tokens);

        const caption = image.title
          .trim()
          .replace(/&(?!(?:#[0-9]+|#x[0-9a-f]+|[a-z][a-z0-9]*);)/gi, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;");

        return (
          `<figure class="article-figure">\n` +
          `${imageHtml}\n` +
          `<figcaption>${caption}</figcaption>\n` +
          `</figure>\n`
        );
      },

      heading(token) {
        const level = token.depth;

        if (level !== 2 && level !== 3) {
          return false;
        }

        const inlineHtml = this.parser.parseInline(token.tokens);

        const title = sanitizeHtml(inlineHtml, {
          allowedTags: [],
          allowedAttributes: {},
        })
          .replace(/&amp;/g, "&")
          .replace(/&lt;/g, "<")
          .replace(/&gt;/g, ">")
          .replace(/&quot;/g, '"')
          .replace(/&#(?:39|x27);/gi, "'")
          .replace(/&nbsp;/g, " ")
          .replace(/\s+/g, " ")
          .trim();

        const id = generateId(title);

        headings.push({
          id,
          title,
          level,
        });

        return `<h${level} id="${id}">${inlineHtml}</h${level}>\n`;
      },
    },
  });

  const prepared = prepareArticleMarkdown(content);
  const tokens = parser.lexer(prepared.markdown);

  // Association des légendes aux tableaux Markdown
  const tableCaptions = new Map<object, string>();

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];

    if (token.type !== "table") {
      continue;
    }

    let nextIndex = i + 1;

    while (tokens[nextIndex]?.type === "space") {
      nextIndex++;
    }

    const next = tokens[nextIndex];

    if (next?.type !== "paragraph") {
      continue;
    }

    const match = /^Table:[ \t]+([^\r\n]+)$/.exec(next.text.trim());
    const caption = match?.[1]?.trim();

    if (!caption) {
      continue;
    }

    tableCaptions.set(token, caption);
    tokens.splice(i + 1, nextIndex - i);
  }

  for (const { marker, gallery, gpx } of prepared.galleries) {
    const matches = tokens.filter(
      (token) => token.type === "paragraph" && token.text === marker,
    );

    if (matches.length !== 1) {
      throw new Error(
        (gallery ?? gpx)!.id + (gpx ? " : le bloc GPX doit former un bloc autonome." : " : la galerie doit former un bloc autonome."),
      );
    }
  }

  const html = sanitizeHtml(parser.parser(tokens), {
    allowedTags: [
      ...sanitizeHtml.defaults.allowedTags,
      "img",
      "figure",
      "figcaption",
    ],
            allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,
      a: [...(sanitizeHtml.defaults.allowedAttributes.a ?? []), "download"],
      img: ["src", "alt", "title", "width", "height"],
      figure: ["class"],
      div: ["class"],
      table: ["class"],
      tr: ["class"],
      code: ["class"],
      h2: ["id"],
      h3: ["id"],
    },
    allowedClasses: {
      figure: ["article-figure"],
      div: [
        "article-gear-card",
        "article-gear-media",
        "article-gear-copy",
        "article-download-card",
      ],
      table: [
        "article-table",
        "article-table-itinerary",
        "article-table-equipment",
      ],
      tr: ["article-table-total"],
    },

    allowedSchemes: ["http", "https", "mailto"],
    allowProtocolRelative: false,

    transformTags: {
      h2: (tagName, attribs) => {
        const attributes: Record<string, string> = {};

        if (
          attribs.id &&
          headings.some(
            (heading) => heading.level === 2 && heading.id === attribs.id,
          )
        ) {
          attributes.id = attribs.id;
        }

        return {
          tagName,
          attribs: attributes,
        };
      },

      h3: (tagName, attribs) => {
        const attributes: Record<string, string> = {};

        if (
          attribs.id &&
          headings.some(
            (heading) => heading.level === 3 && heading.id === attribs.id,
          )
        ) {
          attributes.id = attribs.id;
        }

        return {
          tagName,
          attribs: attributes,
        };
      },
    },
  });

  const blocks = restoreArticleBlocks(html, prepared.galleries);

  const articleHtml =
    prepared.galleries.length === 0
      ? html
      : blocks
          .map((block) => (block.type === "html" ? block.html : ""))
          .join("");

  return {
    html: articleHtml,
    headings,
    showToc: shouldShowToc(headings),
    blocks,
  };
}
