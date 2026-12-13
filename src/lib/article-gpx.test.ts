import { describe, expect, it } from "vitest";
import { splitArticleMarkdown } from "./article-gallery";
import { renderArticleMarkdown } from "./post-content";

const gpx = [
  ":::gpx",
  "title: De Champex-Lac à Trient",
  "file: tour-du-mont-blanc-etape-06",
  ":::",
].join("\n");

describe("Blocs GPX dans les articles Markdown", () => {
  it("reconnait un bloc GPX valide", () => {
    expect(splitArticleMarkdown(gpx)).toEqual([
      {
        type: "gpx",
        gpx: {
          id: "gpx-1",
          title: "De Champex-Lac à Trient",
          file: "tour-du-mont-blanc-etape-06",
        },
      },
    ]);
  });

  it("accepte une duree facultative", () => {
    const source = gpx.replace(
      "\n:::",
      "\nduration: 6 h\n:::",
    );

    expect(splitArticleMarkdown(source)[0]).toMatchObject({
      type: "gpx",
      gpx: { duration: "6 h" },
    });
  });

  it("refuse un titre manquant", () => {
    expect(() =>
      splitArticleMarkdown(
        gpx.replace("title: De Champex-Lac à Trient\n", ""),
      ),
    ).toThrow();
  });

  it("refuse un fichier manquant", () => {
    expect(() =>
      splitArticleMarkdown(
        gpx.replace("file: tour-du-mont-blanc-etape-06\n", ""),
      ),
    ).toThrow();
  });

  it("refuse un chemin de fichier dangereux", () => {
    expect(() =>
      splitArticleMarkdown(
        gpx.replace("tour-du-mont-blanc-etape-06", "../secret"),
      ),
    ).toThrow();
  });

  it("refuse une extension de fichier", () => {
    expect(() =>
      splitArticleMarkdown(
        gpx.replace(
          "tour-du-mont-blanc-etape-06",
          "tour-du-mont-blanc-etape-06.gpx",
        ),
      ),
    ).toThrow();
  });

  it("refuse un bloc non ferme", () => {
    expect(() =>
      splitArticleMarkdown(gpx.slice(0, -3)),
    ).toThrow();
  });

  it("refuse les parametres dupliques", () => {
    expect(() =>
      splitArticleMarkdown(
        gpx.replace(
          "file:",
          "title: Autre titre\nfile:",
        ),
      ),
    ).toThrow();
  });

  it("protege les blocs de code Markdown", () => {
    const source = ["```markdown", gpx, "```"].join("\n");

    expect(splitArticleMarkdown(source)).toEqual([
      { type: "markdown", content: source },
    ]);
  });

  it("attribue des identifiants uniques", () => {
    const blocks = splitArticleMarkdown(gpx + "\n\n" + gpx);

    expect(blocks).toMatchObject([
      { type: "gpx", gpx: { id: "gpx-1" } },
      { type: "gpx", gpx: { id: "gpx-2" } },
    ]);
  });

  it("preserve le texte et les titres autour du bloc", () => {
    const source = [
      "## Introduction",
      "Premier paragraphe.",
      gpx,
      "## Conclusion",
      "Dernier paragraphe.",
    ].join("\n\n");

    const result = renderArticleMarkdown(source);

    expect(result.blocks.map((block) => block.type)).toEqual([
      "html",
      "gpx",
      "html",
    ]);

    expect(result.headings.map((heading) => heading.title)).toEqual([
      "Introduction",
      "Conclusion",
    ]);

    expect(result.html).toContain("Premier paragraphe.");
    expect(result.html).toContain("Dernier paragraphe.");
    expect(result.html).not.toContain("ARTICLEGALLERYPLACEHOLDER");
  });

  it("permet de combiner une galerie et un itineraire", () => {
    const gallery = [
      ":::gallery",
      "title: Paysages alpins",
      "",
      "![Montagne](/img/articles/montagne.webp)",
      ":::",
    ].join("\n");

    const result = renderArticleMarkdown(
      gallery + "\n\n" + gpx,
    );

    expect(result.blocks.map((block) => block.type)).toEqual([
      "gallery",
      "gpx",
    ]);
  });
});
