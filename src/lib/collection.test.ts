import { afterEach, expect, it } from "vitest";
import {
  cp,
  mkdir,
  mkdtemp,
  readFile,
  rm,
  symlink,
  writeFile,
} from "node:fs/promises";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { createBuilder } from "@content-collections/core";

const workspaces: string[] = [];
afterEach(async () => {
  await Promise.all(
    workspaces
      .splice(0)
      .map((path) => rm(path, { recursive: true, force: true })),
  );
});

async function fixture(files: Record<string, string>) {
  const folder = await mkdtemp(join(tmpdir(), "blog-content-test-"));
  workspaces.push(folder);
  await mkdir(join(folder, "src/lib"), { recursive: true });
  await mkdir(join(folder, "content/posts"), { recursive: true });
  await cp(
    resolve("content-collections.ts"),
    join(folder, "content-collections.ts"),
  );
  await cp(
    resolve("src/lib/post-content.ts"),
    join(folder, "src/lib/post-content.ts"),
  );
  await cp(
    resolve("src/lib/article-gallery.ts"),
    join(folder, "src/lib/article-gallery.ts"),
  );
  await cp(
    resolve("src/lib/article-gallery-config.ts"),
    join(folder, "src/lib/article-gallery-config.ts"),
  );
  await writeFile(join(folder, "package.json"), '{"type":"module"}');
  await symlink(resolve("node_modules"), join(folder, "node_modules"));
  for (const [name, content] of Object.entries(files))
    await writeFile(join(folder, "content/posts", name), content);
  const builder = await createBuilder(join(folder, "content-collections.ts"), {
    configName: "content-collections",
    outputDir: join(folder, ".content-collections/generated"),
  });
  return { builder, folder };
}

const article = (slug = "") =>
  `---\ntitle: Example post\nsummary: Example summary\ndate: "2025-03-01"\n${slug ? `slug: ${slug}\n` : ""}---\n\n## Markdown heading\n`;

it("generates explicit and filename slugs, sanitized HTML, and optional fields from the real collection config", async () => {
  const { builder, folder } = await fixture({
    "one.md": article("custom-url"),
    "another-file.md": article(),
  });
  await builder.build();
  const generated = await readFile(
    join(folder, ".content-collections/generated/allPosts.js"),
    "utf8",
  );
  expect(generated).toContain('"slug": "custom-url"');
  expect(generated).toContain('"slug": "another-file"');
  expect(generated).toContain("section-markdown-heading");

  expect(generated).toContain("Markdown heading</h2>");

  expect(generated).toContain('"showToc": false');
});

it("fails collection generation for duplicate URLs", async () => {
  const { builder } = await fixture({
    "one.md": article("same"),
    "same.md": article(),
  });
  await expect(builder.build()).rejects.toThrow('Duplicate post slug "same"');
});
it("excludes draft articles from the generated collection", async () => {
  const { builder, folder } = await fixture({
    "published-article.md": article("published-article"),

    "draft-article.md": `---
title: Draft article
summary: Unpublished content
date: "2025-03-01"
slug: draft-article
draft: true
featured: true
---

## Draft content

DRAFT_CONTENT_MUST_NOT_BE_PUBLIC
`,
  });

  await builder.build();

  const generated = await readFile(
    join(folder, ".content-collections/generated/allPosts.js"),
    "utf8",
  );

  expect(generated).toContain('"slug": "published-article"');

  expect(generated).not.toContain("draft-article");

  expect(generated).not.toContain("DRAFT_CONTENT_MUST_NOT_BE_PUBLIC");
});

// ======================================================
// EDITORIAL 04 — Intégration des galeries photographiques
// ======================================================

const galleryMarkdown = [
  ":::gallery",
  "title: Paysages alpins",
  "description: Une belle aventure",
  '![Sommet alpin](/img/test/sommet.webp "Lever du soleil")',
  ":::",
].join("\n");

it("conserve les blocs HTML des articles classiques", async () => {
  const { builder, folder } = await fixture({
    "classic.md": article("classic"),
  });

  await builder.build();

  const generated = await readFile(
    join(folder, ".content-collections/generated/allPosts.js"),
    "utf8",
  );

  expect(generated).toContain('"blocks":');
  expect(generated).toContain('"type": "html"');
  expect(generated).not.toContain('"type": "gallery"');
});

it("transmet les données photographiques aux collections", async () => {
  const { builder, folder } = await fixture({
    "gallery.md": article("gallery") + "\n" + galleryMarkdown,
  });

  await builder.build();

  const generated = await readFile(
    join(folder, ".content-collections/generated/allPosts.js"),
    "utf8",
  );

  expect(generated).toContain('"type": "gallery"');
  expect(generated).toContain('"id": "gallery-1"');
  expect(generated).toContain('"title": "Paysages alpins"');
  expect(generated).toContain('"description": "Une belle aventure"');
  expect(generated).toContain('"src": "/img/test/sommet.webp"');
  expect(generated).toContain('"alt": "Sommet alpin"');
  expect(generated).toContain('"caption": "Lever du soleil"');
});

it("préserve l'ordre des blocs éditoriaux générés", async () => {
  const { builder, folder } = await fixture({
    "ordered.md": [
      article("ordered"),
      galleryMarkdown,
      "Conclusion",
      galleryMarkdown,
    ].join("\n\n"),
  });

  await builder.build();

  const generated = await readFile(
    join(folder, ".content-collections/generated/allPosts.js"),
    "utf8",
  );

  const types = Array.from(
    generated.matchAll(/"type":\s*"(html|gallery)"/g),
    (match) => match[1],
  );

  expect(types).toEqual(["html", "gallery", "html", "gallery"]);

  expect(generated).toContain('"id": "gallery-1"');
  expect(generated).toContain('"id": "gallery-2"');
  expect(generated).not.toContain("ARTICLEGALLERYPLACEHOLDER");
});

it("intègre les textes des galeries au temps de lecture", async () => {
  const { builder, folder } = await fixture({
    "reading.md": article("reading") + "\n" + galleryMarkdown,
  });

  await builder.build();

  const generated = await readFile(
    join(folder, ".content-collections/generated/allPosts.js"),
    "utf8",
  );

  expect(generated).toContain('"words": 10');
  expect(generated).toContain('"minutes": 1');
  expect(generated).toContain('"exceedsTarget": false');
});

it("exclut les galeries des articles en brouillon", async () => {
  const { builder, folder } = await fixture({
    "published.md": article("published"),
    "draft-gallery.md": [
      "---",
      "title: Galerie confidentielle",
      "summary: Article en préparation",
      'date: "2025-03-01"',
      "slug: draft-gallery",
      "draft: true",
      "---",
      "",
      galleryMarkdown,
    ].join("\n"),
  });

  await builder.build();

  const generated = await readFile(
    join(folder, ".content-collections/generated/allPosts.js"),
    "utf8",
  );

  expect(generated).toContain('"slug": "published"');
  expect(generated).not.toContain("draft-gallery");
  expect(generated).not.toContain("Paysages alpins");
  expect(generated).not.toContain("/img/test/sommet.webp");
  expect(generated).not.toContain('"type": "gallery"');
});
