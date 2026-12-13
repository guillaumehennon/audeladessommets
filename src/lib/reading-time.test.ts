import { describe, expect, it } from "vitest";
import {
  calculateReadingTime,
  renderArticleMarkdown,
  renderMarkdown,
} from "./post-content";

describe("reading time", () => {
  it("returns at least one minute", () => {
    expect(calculateReadingTime("").minutes).toBe(1);
  });

  it("counts words in HTML content", () => {
    const result = calculateReadingTime("<p>La montagne autrement</p>");

    expect(result.words).toBe(3);
  });

  it("ignores HTML attributes and image URLs", () => {
    const result = calculateReadingTime(
      "<p>La montagne</p>" + '<img src="/img/photo.webp" alt="Photo alpine">',
    );

    expect(result.words).toBe(2);
  });

  it("counts rendered Markdown content", () => {
    const html = renderMarkdown("## Montagne\n\nUne belle aventure.");

    expect(calculateReadingTime(html).words).toBe(4);
  });

  it("calculates one minute for 200 words", () => {
    const result = calculateReadingTime("montagne ".repeat(200));

    expect(result.minutes).toBe(1);
  });

  it("rounds reading time upwards", () => {
    const result = calculateReadingTime("montagne ".repeat(201));

    expect(result.minutes).toBe(2);
  });

  it("accepts the five-minute editorial target", () => {
    const result = calculateReadingTime("montagne ".repeat(1000));

    expect(result.minutes).toBe(5);
    expect(result.exceedsTarget).toBe(false);
  });

  it("detects articles exceeding the editorial target", () => {
    const result = calculateReadingTime("montagne ".repeat(1001));

    expect(result.minutes).toBe(6);
    expect(result.exceedsTarget).toBe(true);
  });
});

// ======================================================
// EDITORIAL 04 — Temps de lecture des galeries
// ======================================================

const galleryMarkdown = [
  ":::gallery",
  "title: Paysages alpins",
  "description: Une belle aventure",
  '![Photographie de haute montagne](/img/test/sommet.webp "Lever du soleil")',
  ":::",
].join("\n");

describe("Temps de lecture des galeries", () => {
  it("comptabilise les titres, descriptions et légendes", () => {
    const result = renderArticleMarkdown(galleryMarkdown);

    expect(calculateReadingTime(result.html, result.blocks).words).toBe(8);
  });

  it("additionne le texte HTML et les textes photographiques", () => {
    const result = renderArticleMarkdown(
      ["La montagne autrement", galleryMarkdown].join("\n\n"),
    );

    expect(calculateReadingTime(result.html, result.blocks).words).toBe(11);
  });

  it("ne comptabilise ni les attributs ALT ni les chemins des images", () => {
    const result = renderArticleMarkdown(
      [
        ":::gallery",
        "title: Montagne",
        "![Une photographie de paysage alpin](/img/test/photo.webp)",
        ":::",
      ].join("\n"),
    );

    expect(calculateReadingTime(result.html, result.blocks).words).toBe(1);
  });

  it("comptabilise plusieurs galeries", () => {
    const result = renderArticleMarkdown(
      [galleryMarkdown, galleryMarkdown].join("\n\n"),
    );

    expect(calculateReadingTime(result.html, result.blocks).words).toBe(16);
  });

  it("ne comptabilise pas deux fois les blocs HTML", () => {
    const result = renderArticleMarkdown("La montagne autrement");

    expect(calculateReadingTime(result.html, result.blocks)).toEqual(
      calculateReadingTime(result.html),
    );

    expect(calculateReadingTime(result.html, result.blocks).words).toBe(3);
  });

  it("effectue un seul arrondi pour le contenu global", () => {
    const result = renderArticleMarkdown(
      ["montagne ".repeat(192), galleryMarkdown].join("\n\n"),
    );

    const readingTime = calculateReadingTime(result.html, result.blocks);

    expect(readingTime.words).toBe(200);
    expect(readingTime.minutes).toBe(1);
  });

  it("ajuste la durée lorsque les galeries dépassent un seuil", () => {
    const result = renderArticleMarkdown(
      ["montagne ".repeat(193), galleryMarkdown].join("\n\n"),
    );

    const readingTime = calculateReadingTime(result.html, result.blocks);

    expect(readingTime.words).toBe(201);
    expect(readingTime.minutes).toBe(2);
  });

  it("détecte le dépassement de l'objectif avec les galeries", () => {
    const result = renderArticleMarkdown(
      ["montagne ".repeat(993), galleryMarkdown].join("\n\n"),
    );

    const readingTime = calculateReadingTime(result.html, result.blocks);

    expect(readingTime.words).toBe(1001);
    expect(readingTime.minutes).toBe(6);
    expect(readingTime.exceedsTarget).toBe(true);
  });
});
