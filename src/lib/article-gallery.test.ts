import { describe, expect, it } from "vitest";
import {
  articleGalleryPhotoSchema,
  articleGallerySchema,
  GALLERY_PREVIEW_LIMIT,
  parseArticleGallery,
  splitArticleMarkdown,
} from "./article-gallery";

const photo = {
  src: "/img/articles/tmb/lac-combal.webp",
  alt: "Reflets des montagnes dans le lac de Combal",
  caption: "Le lac de Combal en automne",
};

const gallery = {
  id: "gallery-1",
  title: "Entre France et Italie",
  description: "Carnet photographique du Tour du Mont-Blanc",
  photos: [photo],
};

describe("Article gallery — validation des données", () => {
  it("limite l'aperçu à quatre photographies", () => {
    expect(GALLERY_PREVIEW_LIMIT).toBe(4);
  });

  it("accepte une galerie complète", () => {
    expect(articleGallerySchema.parse(gallery)).toEqual(gallery);
  });

  it("accepte une galerie sans description ni légende", () => {
    expect(
      articleGallerySchema.safeParse({
        id: "gallery-2",
        title: "Les Alpes",
        photos: [{ src: photo.src, alt: photo.alt }],
      }).success,
    ).toBe(true);
  });

  it("accepte une galerie de plus de quatre photographies", () => {
    expect(
      articleGallerySchema.safeParse({
        ...gallery,
        photos: Array.from({ length: 25 }, (_, index) => ({
          ...photo,
          src: "/img/articles/tmb/photo-" + index + ".webp",
        })),
      }).success,
    ).toBe(true);
  });

  it("refuse une galerie vide", () => {
    expect(
      articleGallerySchema.safeParse({
        ...gallery,
        photos: [],
      }).success,
    ).toBe(false);
  });

  it("refuse un titre vide", () => {
    expect(
      articleGallerySchema.safeParse({
        ...gallery,
        title: " ",
      }).success,
    ).toBe(false);
  });

  it("refuse un identifiant invalide", () => {
    expect(
      articleGallerySchema.safeParse({
        ...gallery,
        id: "gallery-0",
      }).success,
    ).toBe(false);
  });

  it("refuse un texte alternatif vide", () => {
    expect(
      articleGalleryPhotoSchema.safeParse({
        ...photo,
        alt: " ",
      }).success,
    ).toBe(false);
  });

  it.each(["webp", "jpg", "jpeg", "png", "avif"])(
    "accepte le format %s",
    (extension) => {
      expect(
        articleGalleryPhotoSchema.safeParse({
          ...photo,
          src: "/img/articles/tmb/photo." + extension,
        }).success,
      ).toBe(true);
    },
  );

  it.each([
    "https://example.com/photo.webp",
    "//example.com/photo.webp",
    "javascript:alert(1)",
    "/img/../private/photo.webp",
    "/img/articles/photo.svg",
    "/img/articles/photo avec espaces.webp",
    "/img/articles/photo.webp?size=large",
    "/img/articles/photo.webp#fragment",
  ])("refuse le chemin invalide %s", (src) => {
    expect(
      articleGalleryPhotoSchema.safeParse({
        ...photo,
        src,
      }).success,
    ).toBe(false);
  });
});

describe("Article gallery — interprétation Markdown", () => {
  const image =
    '![Lac de Combal](/img/articles/tmb/lac-combal.webp "Le lac en automne")';

  it("interprète une galerie complète", () => {
    const result = parseArticleGallery(
      [
        "title: Entre France et Italie",
        "description: Carnet photographique",
        "",
        image,
      ].join("\n"),
      1,
    );

    expect(result).toEqual({
      id: "gallery-1",
      title: "Entre France et Italie",
      description: "Carnet photographique",
      photos: [
        {
          src: "/img/articles/tmb/lac-combal.webp",
          alt: "Lac de Combal",
          caption: "Le lac en automne",
        },
      ],
    });
  });

  it("conserve l'ordre des photographies", () => {
    const result = parseArticleGallery(
      [
        "title: Les Alpes",
        "",
        image,
        "",
        "![Col de la Seigne](/img/articles/tmb/col-de-la-seigne.webp)",
      ].join("\n"),
      2,
    );

    expect(result.id).toBe("gallery-2");
    expect(result.photos.map((photo) => photo.alt)).toEqual([
      "Lac de Combal",
      "Col de la Seigne",
    ]);
  });

  it("accepte les métadonnées facultatives absentes", () => {
    const result = parseArticleGallery(
      "title: Les Alpes\n\n![Montagne](/img/montagne.webp)",
      1,
    );

    expect(result.description).toBeUndefined();
    expect(result.photos[0].caption).toBeUndefined();
  });

  it("accepte les retours à la ligne Windows", () => {
    const result = parseArticleGallery("title: Les Alpes\r\n\r\n" + image, 1);

    expect(result.photos).toHaveLength(1);
  });

  it("refuse un titre manquant", () => {
    expect(() => parseArticleGallery(image, 1)).toThrow();
  });

  it("refuse une galerie sans photographie", () => {
    expect(() => parseArticleGallery("title: Les Alpes", 1)).toThrow();
  });

  it("refuse un titre déclaré plusieurs fois", () => {
    expect(() =>
      parseArticleGallery("title: Les Alpes\ntitle: Mont-Blanc\n\n" + image, 1),
    ).toThrow("titre déclaré plusieurs fois");
  });

  it("refuse une description déclarée plusieurs fois", () => {
    expect(() =>
      parseArticleGallery(
        "title: Les Alpes\ndescription: A\ndescription: B\n\n" + image,
        1,
      ),
    ).toThrow("description déclarée plusieurs fois");
  });

  it("refuse un paragraphe de texte dans la galerie", () => {
    expect(() =>
      parseArticleGallery(
        "title: Les Alpes\n\nUn paragraphe de texte.\n\n" + image,
        1,
      ),
    ).toThrow();
  });

  it("refuse une photographie externe", () => {
    expect(() =>
      parseArticleGallery(
        "title: Les Alpes\n\n![Montagne](https://example.com/photo.webp)",
        1,
      ),
    ).toThrow();
  });

  it("refuse une photographie sans texte alternatif", () => {
    expect(() =>
      parseArticleGallery("title: Les Alpes\n\n![](/img/montagne.webp)", 1),
    ).toThrow();
  });

  it("refuse le HTML brut dans une galerie", () => {
    expect(() =>
      parseArticleGallery(
        'title: Les Alpes\n\n<img src="/img/montagne.webp">',
        1,
      ),
    ).toThrow();
  });
});

describe("Article gallery — détection des blocs", () => {
  const galleryMarkdown = [
    ":::gallery",
    "title: Les Alpes",
    "",
    "![Montagne](/img/articles/tmb/montagne.webp)",
    ":::",
  ].join("\n");

  it("conserve un article Markdown sans galerie", () => {
    const content = "## Introduction\n\nUn récit de montagne.";

    expect(splitArticleMarkdown(content)).toEqual([
      { type: "markdown", content },
    ]);
  });

  it("accepte un article vide", () => {
    expect(splitArticleMarkdown("")).toEqual([]);
  });

  it("détecte une galerie seule", () => {
    const blocks = splitArticleMarkdown(galleryMarkdown);

    expect(blocks).toHaveLength(1);
    expect(blocks[0]).toMatchObject({
      type: "gallery",
      gallery: {
        id: "gallery-1",
        title: "Les Alpes",
      },
    });
  });

  it("conserve l'ordre du texte et des galeries", () => {
    const blocks = splitArticleMarkdown(
      [
        "## Introduction",
        galleryMarkdown,
        "## Suite du récit",
        galleryMarkdown,
        "## Conclusion",
      ].join("\n\n"),
    );

    expect(blocks.map((block) => block.type)).toEqual([
      "markdown",
      "gallery",
      "markdown",
      "gallery",
      "markdown",
    ]);
  });

  it("attribue un identifiant unique à chaque galerie", () => {
    const blocks = splitArticleMarkdown(
      galleryMarkdown + "\n\n" + galleryMarkdown,
    );

    expect(blocks).toHaveLength(2);
    expect(blocks[0]).toMatchObject({
      gallery: { id: "gallery-1" },
    });
    expect(blocks[1]).toMatchObject({
      gallery: { id: "gallery-2" },
    });
  });

  it("accepte les retours à la ligne Windows", () => {
    const blocks = splitArticleMarkdown(galleryMarkdown.replace(/\n/g, "\r\n"));

    expect(blocks).toHaveLength(1);
    expect(blocks[0].type).toBe("gallery");
  });

  it("refuse une galerie non fermée", () => {
    expect(() => splitArticleMarkdown(":::gallery\ntitle: Les Alpes")).toThrow(
      "Galerie photographique non fermée",
    );
  });

  it("refuse les galeries imbriquées", () => {
    expect(() =>
      splitArticleMarkdown(":::gallery\n" + galleryMarkdown + "\n:::"),
    ).toThrow("Les galeries imbriquées sont interdites");
  });

  it("refuse une galerie vide", () => {
    expect(() => splitArticleMarkdown(":::gallery\n:::")).toThrow();
  });

  it.each(["```", "~~~", "````"])(
    "ignore les galeries dans un bloc de code %s",
    (fence) => {
      const content = [fence + "markdown", galleryMarkdown, fence].join("\n");

      expect(splitArticleMarkdown(content)).toEqual([
        { type: "markdown", content },
      ]);
    },
  );

  it("détecte une galerie après un bloc de code", () => {
    const content = [
      "```markdown",
      galleryMarkdown,
      "```",
      "",
      galleryMarkdown,
    ].join("\n");

    const blocks = splitArticleMarkdown(content);

    expect(blocks.map((block) => block.type)).toEqual(["markdown", "gallery"]);

    expect(blocks[1]).toMatchObject({
      gallery: { id: "gallery-1" },
    });
  });

  it("ignore les délimiteurs indentés", () => {
    const content = galleryMarkdown
      .split("\n")
      .map((line) => "    " + line)
      .join("\n");

    expect(splitArticleMarkdown(content)).toEqual([
      { type: "markdown", content },
    ]);
  });

  it("protège un bloc de code avec une clôture trop courte", () => {
    const content = ["````markdown", "```", galleryMarkdown, "````"].join("\n");

    expect(splitArticleMarkdown(content)).toEqual([
      { type: "markdown", content },
    ]);
  });
});
