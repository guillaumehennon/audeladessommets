import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import ArticleContent from "./ArticleContent";
import { renderArticleMarkdown } from "../lib/post-content";

// ======================================================
// EDITORIAL 04 — Tests du rendu des blocs éditoriaux
// ======================================================

const galleryMarkdown = [
  ":::gallery",
  "title: Paysages alpins",
  "description: Une belle aventure",
  '![Sommet alpin](/img/test/sommet.webp "Lever du soleil")',
  ":::",
].join("\n");

function renderContent(markdown: string) {
  const { blocks } = renderArticleMarkdown(markdown);

  return renderToStaticMarkup(<ArticleContent blocks={blocks} />);
}

describe("ArticleContent", () => {
  it("affiche le contenu HTML classique", () => {
    const html = renderContent("La montagne autrement");

    expect(html).toContain('class="article-blocks"');
    expect(html).toContain('class="prose article-content"');
    expect(html).toContain("<p>La montagne autrement</p>");
  });

  it("conserve les identifiants du sommaire", () => {
    const html = renderContent("## Paysages de montagne");

    expect(html).toContain('id="section-paysages-de-montagne"');
  });

  it("affiche une galerie photographique", () => {
    const html = renderContent(galleryMarkdown);

    expect(html).toContain('class="article-gallery"');
    expect(html).toContain("Paysages alpins");
    expect(html).toContain("Une belle aventure");
    expect(html).toContain('alt="Sommet alpin"');
    expect(html).toContain("Lever du soleil");
  });

  it("respecte l'ordre des blocs éditoriaux", () => {
    const html = renderContent(
      ["Introduction", galleryMarkdown, "Conclusion"].join("\n\n"),
    );

    const introduction = html.indexOf("<p>Introduction</p>");
    const gallery = html.indexOf('class="article-gallery"');
    const conclusion = html.indexOf("<p>Conclusion</p>");

    expect(introduction).toBeGreaterThanOrEqual(0);
    expect(gallery).toBeGreaterThan(introduction);
    expect(conclusion).toBeGreaterThan(gallery);
  });

  it("affiche plusieurs galeries indépendantes", () => {
    const html = renderContent([galleryMarkdown, galleryMarkdown].join("\n\n"));

    expect(html.match(/class="article-gallery"/g)).toHaveLength(2);
  });

  it("ne transmet pas les marqueurs temporaires au navigateur", () => {
    const html = renderContent(galleryMarkdown);

    expect(html).not.toContain("ARTICLEGALLERYPLACEHOLDER");
  });

  it("accepte un article sans contenu", () => {
    const html = renderContent("");

    expect(html).toBe('<div class="article-blocks"></div>');
  });
});
