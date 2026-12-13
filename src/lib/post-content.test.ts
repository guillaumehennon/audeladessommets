import { describe, expect, it } from "vitest";
import {
  assertUniqueSlugs,
  postSchema,
  prepareArticleMarkdown,
  renderArticleMarkdown,
  renderMarkdown,
  resolvePostSlug,
  restoreArticleBlocks,
} from "./post-content";
import { findPost, formatDate, getCategories, newestPosts } from "./blog";
import { isNotFound } from "@tanstack/react-router";

const post = {
  title: "Example post",
  summary: "An example summary.",
  date: "2025-03-01",
  content: "# Hello",
};

describe("blog content", () => {
  it("preserves explicit slugs regardless of title or filename", () => {
    expect(resolvePostSlug("My_custom-url", "renamed-file")).toBe(
      "My_custom-url",
    );
  });
  it("uses the relative filename for stable fallback URLs", () => {
    expect(resolvePostSlug(undefined, "notes/A Long Walk")).toBe(
      "notes-a-long-walk",
    );
    expect(resolvePostSlug(undefined, "café")).toBe("cafe");
  });
  it.each(["", "../escape", "a/b", "spaces here", "javascript:alert(1)"])(
    "rejects invalid slug %j",
    (slug) => {
      expect(() => resolvePostSlug(slug, "file")).toThrow();
    },
  );
  it("rejects duplicate explicit or derived slugs and names both files", () => {
    expect(() =>
      assertUniqueSlugs([
        { slug: resolvePostSlug("a-b", "one"), _meta: { filePath: "one.md" } },
        {
          slug: resolvePostSlug(undefined, "a b"),
          _meta: { filePath: "a b.md" },
        },
      ]),
    ).toThrow('Duplicate post slug "a-b" in one.md and a b.md');
  });
  it("accepts omitted categories and images", () => {
    expect(postSchema.parse(post)).toMatchObject({ categories: [] });
  });
  it.each(["2025-02-30", "03/01/2025", "invalid"])(
    "rejects invalid date %j",
    (date) => {
      expect(postSchema.safeParse({ ...post, date }).success).toBe(false);
    },
  );
  it("accepts leap days and formats dates without timezone shifts", () => {
    expect(postSchema.safeParse({ ...post, date: "2024-02-29" }).success).toBe(
      true,
    );
    expect(formatDate("2025-03-01")).toBe("1 mars 2025");
  });
  it("renders Markdown headings, lists, quotes, code, links, and images", () => {
    const html = renderMarkdown(
      "## Heading\n\n- One\n- Two\n\n> Quote\n\n```ts\nconst x = 1\n```\n\n[Home](/)\n\n![Example](/placeholder.png)",
    );
    for (const tag of [
      "<h2>",
      "<ul>",
      "<blockquote>",
      "<pre>",
      '<code class="language-ts">',
      'href="/"',
      'src="/placeholder.png"',
    ])
      expect(html).toContain(tag);
  });
  it("removes scripts, event handlers, and unsafe URL schemes", () => {
    const html = renderMarkdown(
      '<script>alert(1)</script><img src="x" onerror="alert(1)"><a href="javascript:alert(1)">bad</a>',
    );
    expect(html).not.toMatch(/script|onerror|javascript:/);
    expect(html).toContain("bad</a>");
  });
  it("sorts newest first without mutating source data and gives ties a stable order", () => {
    const posts = [
      { slug: "old", date: "2024-01-01", categories: ["Notes"] },
      { slug: "z", date: "2025-01-01", categories: ["Travel", "Notes"] },
      { slug: "a", date: "2025-01-01", categories: [] },
    ];
    expect(newestPosts(posts).map((post) => post.slug)).toEqual([
      "a",
      "z",
      "old",
    ]);
    expect(posts[0]?.slug).toBe("old");
    expect(getCategories(posts)).toEqual(["Notes", "Travel"]);
    expect(newestPosts([])).toEqual([]);
  });
  it("returns an existing post and throws a router not-found result for a missing one", () => {
    const posts = [{ slug: "exists", date: "2025-01-01", categories: [] }];
    expect(findPost(posts, "exists")).toBe(posts[0]);
    try {
      findPost(posts, "missing");
      expect.fail("Expected a not-found result");
    } catch (error) {
      expect(isNotFound(error)).toBe(true);
    }
  });
});

describe("editorial metadata", () => {
  it("publishes existing articles by default", () => {
    const result = postSchema.parse(post);

    expect(result.draft).toBe(false);
    expect(result.featured).toBe(false);
    expect(result.updated).toBeUndefined();
  });

  it("accepts draft articles", () => {
    const result = postSchema.parse({
      ...post,
      draft: true,
    });

    expect(result.draft).toBe(true);
  });

  it("accepts featured articles", () => {
    const result = postSchema.parse({
      ...post,
      featured: true,
    });

    expect(result.featured).toBe(true);
  });

  it("accepts a valid modification date", () => {
    expect(
      postSchema.safeParse({
        ...post,
        updated: "2025-03-02",
      }).success,
    ).toBe(true);
  });

  it("accepts an update on the publication date", () => {
    expect(
      postSchema.safeParse({
        ...post,
        updated: post.date,
      }).success,
    ).toBe(true);
  });

  it("rejects invalid modification dates", () => {
    expect(
      postSchema.safeParse({
        ...post,
        updated: "2025-02-30",
      }).success,
    ).toBe(false);
  });

  it("rejects updates before publication", () => {
    expect(
      postSchema.safeParse({
        ...post,
        updated: "2025-02-28",
      }).success,
    ).toBe(false);
  });
});

// ======================================================
// EDITORIAL 04 — Préparation des galeries photographiques
// ======================================================

const galleryMarkdown = [
  ":::gallery",
  "title: Paysages alpins",
  "description: Une immersion en montagne.",
  "",
  '![Montagne](/img/test/montagne.webp "Lever du soleil")',
  ":::",
].join("\n");

describe("Préparation des galeries Markdown", () => {
  it("conserve exactement le Markdown sans galerie", () => {
    const content = "\n## Montagne\r\n\r\nUn récit.\n";

    expect(prepareArticleMarkdown(content)).toEqual({
      markdown: content,
      galleries: [],
    });
  });

  it("extrait les données photographiques", () => {
    const result = prepareArticleMarkdown(galleryMarkdown);

    expect(result.galleries).toHaveLength(1);

    expect(result.galleries[0]?.gallery).toMatchObject({
      id: "gallery-1",
      title: "Paysages alpins",
      description: "Une immersion en montagne.",
      photos: [
        {
          src: "/img/test/montagne.webp",
          alt: "Montagne",
          caption: "Lever du soleil",
        },
      ],
    });
  });

  it("préserve la position de la galerie dans le récit", () => {
    const result = prepareArticleMarkdown(
      ["Introduction", galleryMarkdown, "Conclusion"].join("\n\n"),
    );

    const marker = result.galleries[0]!.marker;

    expect(result.markdown.split(/\n{2,}/)).toEqual([
      "Introduction",
      marker,
      "Conclusion",
    ]);

    expect(result.markdown).not.toContain(":::gallery");
  });

  it("génère des repères uniques pour plusieurs galeries", () => {
    const result = prepareArticleMarkdown(
      [galleryMarkdown, galleryMarkdown].join("\n\n"),
    );

    expect(result.galleries).toHaveLength(2);

    expect(result.galleries[0]?.marker).not.toBe(result.galleries[1]?.marker);

    expect(result.galleries.map(({ gallery }) => gallery?.id)).toEqual([
      "gallery-1",
      "gallery-2",
    ]);
  });

  it("évite les collisions avec le contenu original", () => {
    const original = "ARTICLEGALLERYPLACEHOLDER0END";

    const result = prepareArticleMarkdown(
      [original, galleryMarkdown].join("\n\n"),
    );

    const marker = result.galleries[0]!.marker;

    expect(marker).not.toBe(original);
    expect(result.markdown).toContain(original);
    expect(result.markdown.split(marker)).toHaveLength(2);
  });
});

// ======================================================
// EDITORIAL 04 — Reconstruction des blocs HTML
// ======================================================

describe("Reconstruction des blocs HTML", () => {
  it("conserve le HTML sans galerie", () => {
    const html = "<p>Un récit de montagne.</p>";

    expect(restoreArticleBlocks(html, [])).toEqual([{ type: "html", html }]);
  });

  it("ne génère aucun bloc pour un contenu vide", () => {
    expect(restoreArticleBlocks("", [])).toEqual([]);
  });

  it("reconstruit une galerie entre deux blocs HTML", () => {
    const { galleries } = prepareArticleMarkdown(galleryMarkdown);
    const { marker, gallery } = galleries[0]!;

    const html =
      "<p>Introduction</p>" + "<p>" + marker + "</p>" + "<p>Conclusion</p>";

    expect(restoreArticleBlocks(html, galleries)).toEqual([
      { type: "html", html: "<p>Introduction</p>" },
      { type: "gallery", gallery },
      { type: "html", html: "<p>Conclusion</p>" },
    ]);
  });

  it("reconstruit une galerie seule", () => {
    const { galleries } = prepareArticleMarkdown(galleryMarkdown);
    const { marker, gallery } = galleries[0]!;

    expect(restoreArticleBlocks("<p>" + marker + "</p>", galleries)).toEqual([
      { type: "gallery", gallery },
    ]);
  });

  it("refuse un repère absent", () => {
    const { galleries } = prepareArticleMarkdown(galleryMarkdown);

    expect(() =>
      restoreArticleBlocks("<p>Introduction</p>", galleries),
    ).toThrow(/repère de galerie absent ou ambigu/);
  });

  it("refuse un repère dupliqué", () => {
    const { galleries } = prepareArticleMarkdown(galleryMarkdown);
    const marker = galleries[0]!.marker;
    const placeholder = "<p>" + marker + "</p>";

    expect(() =>
      restoreArticleBlocks(placeholder + placeholder, galleries),
    ).toThrow(/repère de galerie absent ou ambigu/);
  });

  it("refuse un repère dupliqué dans un bloc HTML déjà traité", () => {
    const { galleries } = prepareArticleMarkdown(
      galleryMarkdown + "\n\n" + galleryMarkdown,
    );

    const first = galleries[0]!.marker;
    const second = galleries[1]!.marker;

    const html =
      "<p>Introduction " +
      second +
      "</p>" +
      "<p>" +
      first +
      "</p>" +
      "<p>" +
      second +
      "</p>";

    expect(() => restoreArticleBlocks(html, galleries)).toThrow(
      /repère de galerie absent ou ambigu/,
    );
  });

  it("refuse des repères de galeries dans un ordre incorrect", () => {
    const { galleries } = prepareArticleMarkdown(
      galleryMarkdown + "\n\n" + galleryMarkdown,
    );

    const first = galleries[0]!.marker;
    const second = galleries[1]!.marker;

    const html = "<p>" + second + "</p>" + "<p>" + first + "</p>";

    expect(() => restoreArticleBlocks(html, galleries)).toThrow(
      /repère de galerie absent ou ambigu/,
    );
  });

  it("refuse une galerie imbriquée dans un conteneur HTML", () => {
    const { galleries } = prepareArticleMarkdown(galleryMarkdown);
    const marker = galleries[0]!.marker;

    expect(() =>
      restoreArticleBlocks("<div><p>" + marker + "</p></div>", galleries),
    ).toThrow(/premier niveau du HTML/);
  });
  it("accepte une galerie après des balises sans contenu", () => {
    const { galleries } = prepareArticleMarkdown(galleryMarkdown);
    const { marker, gallery } = galleries[0]!;
    const before = '<img src="/img/test.webp" /><br />';

    expect(
      restoreArticleBlocks(before + "<p>" + marker + "</p>", galleries),
    ).toEqual([
      { type: "html", html: before },
      { type: "gallery", gallery },
    ]);
  });
});

// ======================================================
// EDITORIAL 04 — Rendu complet des galeries
// ======================================================

describe("Rendu complet des galeries", () => {
  it("conserve un article sans galerie", () => {
    const result = renderArticleMarkdown("Un récit de montagne.");

    expect(result.html.trim()).toBe("<p>Un récit de montagne.</p>");

    expect(result.blocks).toEqual([{ type: "html", html: result.html }]);
  });

  it("rend un article constitué uniquement d'une galerie", () => {
    const result = renderArticleMarkdown(galleryMarkdown);

    expect(result.html).toBe("");
    expect(result.blocks).toHaveLength(1);
    expect(result.blocks[0]).toMatchObject({
      type: "gallery",
      gallery: {
        id: "gallery-1",
        title: "Paysages alpins",
      },
    });
  });

  it("préserve une galerie entre deux paragraphes", () => {
    const result = renderArticleMarkdown(
      ["Introduction", galleryMarkdown, "Conclusion"].join("\n\n"),
    );

    expect(result.blocks.map((block) => block.type)).toEqual([
      "html",
      "gallery",
      "html",
    ]);

    expect(result.blocks[0]).toMatchObject({
      type: "html",
      html: expect.stringContaining("<p>Introduction</p>"),
    });

    expect(result.blocks[2]).toMatchObject({
      type: "html",
      html: expect.stringContaining("<p>Conclusion</p>"),
    });
  });

  it("rend plusieurs galeries dans le bon ordre", () => {
    const result = renderArticleMarkdown(
      [
        "Introduction",
        galleryMarkdown,
        "Transition",
        galleryMarkdown,
        "Conclusion",
      ].join("\n\n"),
    );

    expect(result.blocks.map((block) => block.type)).toEqual([
      "html",
      "gallery",
      "html",
      "gallery",
      "html",
    ]);

    expect(result.blocks[1]).toMatchObject({
      gallery: { id: "gallery-1" },
    });

    expect(result.blocks[3]).toMatchObject({
      gallery: { id: "gallery-2" },
    });
  });

  it("accepte deux galeries consécutives", () => {
    const result = renderArticleMarkdown(
      [galleryMarkdown, galleryMarkdown].join("\n\n"),
    );

    expect(result.blocks.map((block) => block.type)).toEqual([
      "gallery",
      "gallery",
    ]);

    expect(result.html).toBe("");
  });

  it("ne laisse aucun repère temporaire dans le HTML", () => {
    const result = renderArticleMarkdown(
      ["Introduction", galleryMarkdown, "Conclusion"].join("\n\n"),
    );

    expect(result.html).toContain("<p>Introduction</p>");
    expect(result.html).toContain("<p>Conclusion</p>");
    expect(result.html).not.toContain("ARTICLEGALLERYPLACEHOLDER");
    expect(result.html).not.toContain(":::gallery");
    expect(result.html).not.toContain("data-gallery-boundary");
    expect(JSON.stringify(result.blocks)).not.toContain(
      "ARTICLEGALLERYPLACEHOLDER",
    );
  });
});

// ======================================================
// EDITORIAL 04 — Continuité éditoriale des articles
// ======================================================

describe("Continuité du sommaire et des liens Markdown", () => {
  it("conserve les titres H2 et H3 autour des galeries", () => {
    const result = renderArticleMarkdown(
      ["## Montagne", galleryMarkdown, "### Bivouac", "## Retour"].join("\n\n"),
    );

    expect(result.headings).toEqual([
      { id: "section-montagne", title: "Montagne", level: 2 },
      { id: "section-bivouac", title: "Bivouac", level: 3 },
      { id: "section-retour", title: "Retour", level: 2 },
    ]);

    expect(result.html).toContain('id="section-montagne"');
    expect(result.html).toContain('id="section-bivouac"');
    expect(result.html).toContain('id="section-retour"');
  });

  it("conserve des identifiants uniques entre les galeries", () => {
    const result = renderArticleMarkdown(
      [
        "## Montagne",
        galleryMarkdown,
        "## Montagne",
        galleryMarkdown,
        "## Montagne",
      ].join("\n\n"),
    );

    expect(result.headings.map((heading) => heading.id)).toEqual([
      "section-montagne",
      "section-montagne-2",
      "section-montagne-3",
    ]);
  });

  it("active le sommaire à partir de trois titres H2", () => {
    const result = renderArticleMarkdown(
      [
        "## Introduction",
        galleryMarkdown,
        "## Itinérance",
        galleryMarkdown,
        "## Conclusion",
      ].join("\n\n"),
    );

    expect(result.showToc).toBe(true);
  });

  it("exclut les titres des galeries du sommaire", () => {
    const result = renderArticleMarkdown(
      ["## Introduction", galleryMarkdown, "## Conclusion"].join("\n\n"),
    );

    expect(result.headings).toHaveLength(2);
    expect(result.showToc).toBe(false);

    expect(
      result.headings.some((heading) => heading.title === "Paysages alpins"),
    ).toBe(false);
  });

  it("résout les références Markdown au-delà des galeries", () => {
    const result = renderArticleMarkdown(
      [
        "[Découvrir le site][site]",
        galleryMarkdown,
        "[site]: https://example.com/",
      ].join("\n\n"),
    );

    expect(result.html).toContain(
      '<a href="https://example.com/">Découvrir le site</a>',
    );

    expect(result.blocks.map((block) => block.type)).toEqual([
      "html",
      "gallery",
    ]);
  });

  it("préserve les photographies individuelles avec légende", () => {
    const result = renderArticleMarkdown(
      [
        '![Sommet](/img/test/sommet.webp "Un sommet alpin")',
        galleryMarkdown,
      ].join("\n\n"),
    );

    expect(result.html).toContain('<figure class="article-figure">');

    expect(result.html).toContain("<figcaption>Un sommet alpin</figcaption>");

    expect(result.blocks.map((block) => block.type)).toEqual([
      "html",
      "gallery",
    ]);
  });
});

// ======================================================
// EDITORIAL 04 — Sécurité et situations complexes
// ======================================================

describe("Sécurité et situations complexes des galeries", () => {
  it("neutralise les scripts autour des galeries", () => {
    const result = renderArticleMarkdown(
      [
        "<script>alert(1)</script>",
        galleryMarkdown,
        "<script>alert(2)</script>",
      ].join("\n\n"),
    );

    expect(result.html).not.toContain("<script");
    expect(result.html).not.toContain("alert(");

    expect(result.blocks.map((block) => block.type)).toEqual(["gallery"]);
  });

  it("supprime les attributs HTML dangereux", () => {
    const result = renderArticleMarkdown(
      ['<img src="/img/test.webp" onerror="alert(1)">', galleryMarkdown].join(
        "\n\n",
      ),
    );

    expect(result.html).toContain("<img");
    expect(result.html).not.toContain("onerror");
    expect(result.html).not.toContain("alert(");
  });

  it("neutralise les liens JavaScript autour des galeries", () => {
    const result = renderArticleMarkdown(
      [
        '<a href="javascript:alert(1)">Lien dangereux</a>',
        galleryMarkdown,
      ].join("\n\n"),
    );

    expect(result.html).not.toContain("javascript:");
    expect(result.html).toContain("Lien dangereux");
  });

  it("refuse une galerie non fermée", () => {
    const content = [
      ":::gallery",
      "title: Montagne",
      "![Sommet](/img/test/sommet.webp)",
    ].join("\n");

    expect(() => renderArticleMarkdown(content)).toThrow(/non fermée/);
  });

  it("refuse les galeries imbriquées", () => {
    const content = [
      ":::gallery",
      "title: Montagne",
      galleryMarkdown,
      ":::",
    ].join("\n");

    expect(() => renderArticleMarkdown(content)).toThrow(/imbriquées/);
  });

  it("conserve les exemples de galeries dans les blocs de code", () => {
    const content = ["```markdown", galleryMarkdown, "```"].join("\n");

    const result = renderArticleMarkdown(content);

    expect(result.html).toContain("<pre>");
    expect(result.html).toContain(":::gallery");

    expect(result.blocks.map((block) => block.type)).toEqual(["html"]);
  });

  it("refuse une galerie intégrée dans un conteneur HTML", () => {
    const content = ["<div>", galleryMarkdown, "</div>"].join("\n\n");

    expect(() => renderArticleMarkdown(content)).toThrow(
      /bloc autonome|premier niveau du HTML/,
    );
  });

  it("préserve les caractères spéciaux des données photographiques", () => {
    const content = [
      ":::gallery",
      "title: L'été au cœur des Alpes",
      "description: Montagnes & vallées",
      '![Lac alpin](/img/test/lac.webp "Lumière & reflets")',
      ":::",
    ].join("\n");

    const result = renderArticleMarkdown(content);

    expect(result.blocks[0]).toMatchObject({
      type: "gallery",
      gallery: {
        title: "L'été au cœur des Alpes",
        description: "Montagnes & vallées",
        photos: [
          {
            alt: "Lac alpin",
            caption: "Lumière & reflets",
          },
        ],
      },
    });
  });
});

// ======================================================
// EDITORIAL 05 — Tableaux et lignes de synthèse
// ======================================================

describe("Tableaux Markdown et lignes de synthèse", () => {
  it.each([
    ["| Poste | Valeur |", "| --- | --- |", "| Exemple | 10 |", "article-table"],
    ["| Jour | Étape | Distance | D+ |", "| --- | --- | --- | --- |", "| J1 | Étape alpine | 10 km | 500 m |", "article-table article-table-itinerary"],
    ["| Matériel | Modèle |", "| --- | --- |", "| Tente | Exemple |", "article-table article-table-equipment"],
  ])("identifie le type de tableau : %s", (header, separator, row, expectedClass) => {
    const result = renderArticleMarkdown([header, separator, row].join("\n"));
    expect(result.html).toContain(`<table class="${expectedClass}">`);
  });

  it.each([
    "Total",
    "Sous-total",
    "Sous total",
    "Total général",
    "Distance totale",
    "Dénivelé total",
    "Durée totale",
    "Poids total",
    "Budget total",
    "Coût total",
    "Prix total",
    "Montant total",
    "TOTAL",
    "total",
    "SOUS-TOTAL",
  ])("reconnaît la ligne de synthèse : %s", (label) => {
    const result = renderArticleMarkdown([
      "| Poste | Valeur |",
      "| --- | --- |",
      `| ${label} | 100 |`,
    ].join("\n"));
    expect(result.html).toMatch(/<tr class="article-table-total">\s*<td[^>]*>/);
  });

  it("reconnaît les lignes de synthèse dans un tableau de matériel", () => {
    const result = renderArticleMarkdown([
      "| Matériel | Modèle |",
      "| --- | --- |",
      "| Poids total | 15 kg |",
    ].join("\n"));
    expect(result.html).toContain('<table class="article-table article-table-equipment">');
    expect(result.html).toContain('<tr class="article-table-total">');
  });

  it("reconnaît les lignes de synthèse dans un tableau d’itinéraire", () => {
    const result = renderArticleMarkdown([
      "| Jour | Étape | Distance | D+ |",
      "| --- | --- | --- | --- |",
      "| Total | 7 jours | 166,6 km | 8 724 m |",
    ].join("\n"));
    expect(result.html).toContain('<table class="article-table article-table-itinerary">');
    expect(result.html).toContain('<tr class="article-table-total">');
  });

  it("reconnaît une cellule de synthèse avec alignement", () => {
    const result = renderArticleMarkdown([
      "| Poste | Valeur |",
      "| :---: | ---: |",
      "| Total | 100 |",
    ].join("\n"));
    expect(result.html).toContain('<tr class="article-table-total">');
  });

  it.each(["Total estimé", "Distance", "Totalement équipé", "Budget prévisionnel", "**Total**"])(
    "ne classe pas une formulation hors convention : %s",
    (label) => {
      const result = renderArticleMarkdown([
        "| Poste | Valeur |",
        "| --- | --- |",
        `| ${label} | 100 |`,
      ].join("\n"));
      expect(result.html).not.toContain("article-table-total");
    },
  );

  it("ignore le mot Total dans une autre colonne", () => {
    const result = renderArticleMarkdown([
      "| Poste | Valeur |",
      "| --- | --- |",
      "| Exemple | Total |",
    ].join("\n"));
    expect(result.html).not.toContain("article-table-total");
  });

  it("ignore le mot Total dans un en-tête", () => {
    const result = renderArticleMarkdown([
      "| Total | Valeur |",
      "| --- | --- |",
      "| Exemple | 100 |",
    ].join("\n"));
    expect(result.html).not.toContain("article-table-total");
  });

  it("reconnaît plusieurs lignes de synthèse dans un même tableau", () => {
    const result = renderArticleMarkdown([
      "| Poste | Valeur |",
      "| --- | --- |",
      "| Équipement | 50 |",
      "| Sous-total | 50 |",
      "| Accessoires | 20 |",
      "| Total général | 70 |",
    ].join("\n"));
    expect(result.html.match(/<tr class="article-table-total">/g)).toHaveLength(2);
  });
});

// ======================================================
// EDITORIAL 06 — Légendes des tableaux Markdown
// ======================================================

describe("Légendes des tableaux Markdown", () => {
  const table = [
    "| Poste | Valeur |",
    "| --- | --- |",
    "| Exemple | 100 |",
  ].join("\n");

  it("génère une légende dans le tableau", () => {
    const result = renderArticleMarkdown(
      [table, "Table: Données de référence."].join("\n\n"),
    );
    expect(result.html).toContain(
      '<table class="article-table"><caption>Données de référence.</caption>',
    );
    expect(result.html).not.toContain("Table:");
  });

  it("conserve un tableau sans légende", () => {
    const result = renderArticleMarkdown(table);
    expect(result.html).toContain('<table class="article-table">');
    expect(result.html).not.toContain("<caption>");
  });

  it("préserve le paragraphe suivant la légende", () => {
    const result = renderArticleMarkdown([
      table,
      "Table: Données de référence.",
      "Un paragraphe indépendant.",
    ].join("\n\n"));
    expect(result.html).toContain("<caption>Données de référence.</caption>");
    expect(result.html).toContain("<p>Un paragraphe indépendant.</p>");
  });

  it("associe chaque légende au bon tableau", () => {
    const result = renderArticleMarkdown([
      table,
      "Table: Première légende.",
      table,
      "Table: Seconde légende.",
    ].join("\n\n"));
    const tables = result.html.match(/<table\b[^>]*>[\s\S]*?<\/table>/g) ?? [];
    expect(tables).toHaveLength(2);
    expect(tables[0]).toContain("<caption>Première légende.</caption>");
    expect(tables[1]).toContain("<caption>Seconde légende.</caption>");
  });

  it("ne capture pas une légende éloignée du tableau", () => {
    const result = renderArticleMarkdown([
      table,
      "Un paragraphe intermédiaire.",
      "Table: Texte indépendant.",
    ].join("\n\n"));
    expect(result.html).not.toContain("<caption>");
    expect(result.html).toContain("<p>Table: Texte indépendant.</p>");
  });

  it("préserve un préfixe Table sans tableau", () => {
    const result = renderArticleMarkdown("Table: Texte indépendant.");
    expect(result.html).toContain("<p>Table: Texte indépendant.</p>");
    expect(result.html).not.toContain("<caption>");
  });

  it("ne génère pas de légende vide", () => {
    const result = renderArticleMarkdown([table, "Table:"].join("\n\n"));
    expect(result.html).not.toContain("<caption>");
  });

  it("préserve les caractères spéciaux des légendes", () => {
    const result = renderArticleMarkdown([
      table,
      "Table: Montagnes & vallées, altitude < 2 000 m.",
    ].join("\n\n"));
    expect(result.html).toContain(
      "<caption>Montagnes &amp; vallées, altitude &lt; 2 000 m.</caption>",
    );
  });

  it("neutralise le HTML présent dans une légende", () => {
    const result = renderArticleMarkdown([
      table,
      "Table: <script>alert(1)</script>",
    ].join("\n\n"));
    expect(result.html).not.toContain("<script>");
    expect(result.html).toContain(
      "<caption>&lt;script&gt;alert(1)&lt;/script&gt;</caption>",
    );
  });

  it.each([
    ["| Jour | Étape | Distance | D+ |", "| --- | --- | --- | --- |", "| Total | 7 jours | 166,6 km | 8 724 m |", "article-table article-table-itinerary"],
    ["| Matériel | Modèle |", "| --- | --- |", "| Poids total | 15 kg |", "article-table article-table-equipment"],
  ])("associe légende et synthèse au tableau : %s", (header, separator, row, expectedClass) => {
    const result = renderArticleMarkdown([
      [header, separator, row].join("\n"),
      "Table: Données de référence.",
    ].join("\n\n"));
    expect(result.html).toContain(`<table class="${expectedClass}">`);
    expect(result.html).toContain("<caption>Données de référence.</caption>");
    expect(result.html).toContain('<tr class="article-table-total">');
  });

  it("préserve la légende en présence d’une galerie", () => {
    const result = renderArticleMarkdown([
      table,
      "Table: Données de référence.",
      galleryMarkdown,
    ].join("\n\n"));
    expect(result.html).toContain("<caption>Données de référence.</caption>");
    expect(result.blocks.map((block) => block.type)).toEqual([
      "html",
      "gallery",
    ]);
  });
});
