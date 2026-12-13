import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { optimizeArticleImages } from "./article-images";
import { renderArticleMarkdown } from "./post-content";

// ======================================================
// EDITORIAL 04 — Tests des photographies responsives
// ======================================================

// Registre fictif indépendant des photographies du site

vi.mock("./generated/image-manifest.json", () => ({
  default: {
    "/img/test/paysage.webp": {
      width: 2560,
      height: 1920,
    },
    "/img/test/portrait.webp": {
      width: 768,
      height: 1024,
    },
    "/img/test/petite-image.webp": {
      width: 240,
      height: 180,
    },
  },
}));

function render(content: string): string {
  const { html } = renderArticleMarkdown(content);

  return optimizeArticleImages(html);
}

describe("Photographies Markdown responsives", () => {
  beforeEach(() => {
    vi.stubEnv("DEV", true);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  // ====================================================
  // Dimensions et proportions
  // ====================================================

  it("ajoute les dimensions réelles du paysage", () => {
    const html = render("![Paysage](/img/test/paysage.webp)");

    expect(html).toContain('width="2560"');
    expect(html).toContain('height="1920"');
    expect(html).toContain('style="aspect-ratio: 2560 / 1920"');
  });

  it("respecte les proportions des photographies portrait", () => {
    const html = render("![Portrait](/img/test/portrait.webp)");

    expect(html).toContain('width="768"');
    expect(html).toContain('height="1024"');
    expect(html).toContain('style="aspect-ratio: 768 / 1024"');
  });

  it("remplace les dimensions manuelles incorrectes", () => {
    const html = render(
      '<img src="/img/test/paysage.webp" alt="Paysage" width="100" height="100">',
    );

    expect(html).toContain('width="2560"');
    expect(html).toContain('height="1920"');
    expect(html).not.toContain('width="100"');
  });

  // ====================================================
  // Chargement et accessibilité
  // ====================================================

  it("active le chargement différé", () => {
    const html = render("![Paysage](/img/test/paysage.webp)");

    expect(html).toContain('loading="lazy"');
  });

  it("active le décodage asynchrone", () => {
    const html = render("![Paysage](/img/test/paysage.webp)");

    expect(html).toContain('decoding="async"');
  });

  it("conserve le texte alternatif", () => {
    const html = render("![Massif du Mont-Blanc](/img/test/paysage.webp)");

    expect(html).toContain('alt="Massif du Mont-Blanc"');
  });

  it("conserve un texte alternatif vide", () => {
    const html = render("![](/img/test/paysage.webp)");

    expect(html).toContain('alt=""');
  });

  it("conserve les accents et les caractères spéciaux", () => {
    const { html } = renderArticleMarkdown(
      `![L'été en montagne & les vallées](/img/test/paysage.webp)`,
    );

    const originalAlt = html.match(/alt="[^"]*"/)?.[0];

    expect(originalAlt).toBeDefined();
    expect(optimizeArticleImages(html)).toContain(originalAlt!);
  });

  it("conserve le titre facultatif de la photographie", () => {
    const html = render(
      '![Paysage](/img/test/paysage.webp "Un matin en montagne")',
    );

    expect(html).toContain('title="Un matin en montagne"');
  });

  // ====================================================
  // Environnement local
  // ====================================================

  it("conserve la source locale en développement", () => {
    const html = render("![Paysage](/img/test/paysage.webp)");

    expect(html).toContain('src="/img/test/paysage.webp"');

    expect(html).not.toContain("/.netlify/images");
  });

  it("ne génère pas de srcset en développement", () => {
    const html = render("![Paysage](/img/test/paysage.webp)");

    expect(html).not.toContain("srcset=");
  });

  // ====================================================
  // Environnement de production
  // ====================================================

  it("génère une URL Netlify Image CDN", () => {
    vi.stubEnv("DEV", false);

    const html = render("![Paysage](/img/test/paysage.webp)");

    expect(html).toContain('src="/.netlify/images?');

    expect(html).toContain("url=%2Fimg%2Ftest%2Fpaysage.webp");

    expect(html).toContain("w=960");
    expect(html).toContain("q=88");
    expect(html).toContain("fm=webp");
  });

  it("génère les résolutions responsives", () => {
    vi.stubEnv("DEV", false);

    const html = render("![Paysage](/img/test/paysage.webp)");

    expect(html).toContain("srcset=");
    expect(html).toContain("320w");
    expect(html).toContain("480w");
    expect(html).toContain("640w");
    expect(html).toContain("960w");
    expect(html).toContain("1280w");
    expect(html).toContain("1920w");
  });

  it("respecte la limite éditoriale de 1920 pixels", () => {
    vi.stubEnv("DEV", false);

    const html = render("![Paysage](/img/test/paysage.webp)");

    expect(html).not.toContain("2560w");
    expect(html).not.toContain("w=2560");
  });

  it("ne dépasse pas la largeur réelle du portrait", () => {
    vi.stubEnv("DEV", false);

    const html = render("![Portrait](/img/test/portrait.webp)");

    expect(html).toContain("768w");
    expect(html).not.toContain("960w");
    expect(html).not.toContain("1280w");
  });

  it("ne provoque pas un agrandissement des petites images", () => {
    vi.stubEnv("DEV", false);

    const html = render("![Petite image](/img/test/petite-image.webp)");

    expect(html).toContain("240w");
    expect(html).not.toContain("320w");
    expect(html).not.toContain("w=960");
  });

  it("génère un attribut sizes adapté à la lecture", () => {
    vi.stubEnv("DEV", false);

    const html = render("![Paysage](/img/test/paysage.webp)");

    expect(html).toContain(
      'sizes="(max-width: 640px) 90vw, (max-width: 900px) 85vw, 760px"',
    );
  });

  // ====================================================
  // Compatibilité et solutions de repli
  // ====================================================

  it("conserve les images externes sans modification", () => {
    vi.stubEnv("DEV", false);

    const { html } = renderArticleMarkdown(
      "![Externe](https://example.com/photo.webp)",
    );

    expect(optimizeArticleImages(html)).toBe(html);
  });

  it("conserve les images absentes du registre", () => {
    vi.stubEnv("DEV", false);

    const { html } = renderArticleMarkdown("![Inconnue](/img/inconnue.webp)");

    expect(optimizeArticleImages(html)).toBe(html);
  });

  it("optimise plusieurs photographies dans un article", () => {
    const html = render(
      "![Paysage](/img/test/paysage.webp)\n\n" +
        "![Portrait](/img/test/portrait.webp)",
    );

    expect(html.match(/loading="lazy"/g)).toHaveLength(2);
    expect(html).toContain('width="2560"');
    expect(html).toContain('width="768"');
  });

  // ====================================================
  // Sécurité HTML
  // ====================================================

  it("ne réintroduit pas les gestionnaires événementiels", () => {
    const html = render(
      '<img src="/img/test/paysage.webp" alt="Paysage" onerror="alert(1)">',
    );

    expect(html).not.toContain("onerror");
    expect(html).toContain('loading="lazy"');
  });

  it("ne réintroduit pas les scripts supprimés", () => {
    const html = render(
      "<script>alert(1)</script>\n\n" + "![Paysage](/img/test/paysage.webp)",
    );

    expect(html).not.toContain("<script");
    expect(html).not.toContain("alert(1)");
  });

  it("ne réintroduit pas les URL dangereuses", () => {
    const html = render('<img src="javascript:alert(1)" alt="Image">');

    expect(html).not.toContain("javascript:");
  });

  it("conserve les guillemets encodés dans les attributs", () => {
    const { html } = renderArticleMarkdown(
      '<img src="/img/test/paysage.webp" alt="Un &quot;beau&quot; paysage" title="L&apos;automne">',
    );

    const optimized = optimizeArticleImages(html);

    const originalAlt = html.match(/alt="[^"]*"/)?.[0];
    const originalTitle = html.match(/title="[^"]*"/)?.[0];

    expect(originalAlt).toBeDefined();
    expect(originalTitle).toBeDefined();

    expect(optimized).toContain(originalAlt!);
    expect(optimized).toContain(originalTitle!);
  });

  // ====================================================
  // Conservation du contenu éditorial
  // ====================================================

  it("ne modifie pas un article sans photographie", () => {
    const { html } = renderArticleMarkdown(
      "## La montagne\n\nUn paragraphe de texte.",
    );

    expect(optimizeArticleImages(html)).toBe(html);
  });

  it("conserve les titres et les ancres du sommaire", () => {
    const html = render(
      "## Le départ\n\n" +
        "![Paysage](/img/test/paysage.webp)\n\n" +
        "## Le sommet\n\n" +
        "Un panorama exceptionnel.",
    );

    expect(html).toContain('id="section-le-depart"');
    expect(html).toContain('id="section-le-sommet"');
    expect(html).toContain("Un panorama exceptionnel.");
  });
});
