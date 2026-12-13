import { defineCollection, defineConfig } from "@content-collections/core";

import {
  assertUniqueSlugs,
  calculateReadingTime,
  postSchema,
  renderArticleMarkdown,
  resolvePostSlug,
} from "./src/lib/post-content";

const posts = defineCollection({
  name: "posts",
  directory: "content/posts",
  include: "**/*.md",
  schema: postSchema,

  transform: async (doc, context) => {
    // Exclusion des articles en brouillon
    if (doc.draft) {
      return context.skip("Article en brouillon");
    }

    const { html, headings, showToc, blocks } = renderArticleMarkdown(
      doc.content,
    );

    const readingTime = calculateReadingTime(html, blocks);

    if (readingTime.exceedsTarget) {
      console.warn(
        `[Les carnets] "${doc.title}" : ` +
          `${readingTime.words} mots, ` +
          `${readingTime.minutes} min de lecture. ` +
          `Objectif editorial : 5 min maximum.`,
      );
    }

    return {
      ...doc,

      slug: resolvePostSlug(doc.slug, doc._meta.path),

      categories: [...new Set(doc.categories)],

      image:
        doc.image &&
        !doc.image.startsWith("/") &&
        !doc.image.startsWith("https://")
          ? `/${doc.image}`
          : doc.image,

      html,
      blocks,
      readingTime,
      headings,
      showToc,
    };
  },

  onSuccess: (documents) => assertUniqueSlugs(documents),
});

export default defineConfig({
  content: [posts],
});
