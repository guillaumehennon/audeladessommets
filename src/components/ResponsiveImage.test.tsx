import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import ResponsiveImage from "./ResponsiveImage";

// ======================================================
// AU-DELÀ DES SOMMETS
// EDITORIAL 04 — Tests du composant ResponsiveImage
// ======================================================

vi.mock("../lib/generated/image-manifest.json", () => ({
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

describe("ResponsiveImage", () => {
  beforeEach(() => {
    vi.stubEnv("DEV", false);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("optimise les aperçus de galerie à 960 pixels", () => {
    const html = renderToStaticMarkup(
      <ResponsiveImage
        src="/img/test/paysage.webp"
        alt="Paysage"
        maxWidth={960}
        quality={85}
      />,
    );

    expect(html).toContain("/.netlify/images?");
    expect(html).toContain("w=960");
    expect(html).toContain("q=85");
    expect(html).toContain("fm=webp");
    expect(html).toContain("320w");
    expect(html).toContain("960w");
    expect(html).not.toContain("1280w");
    expect(html).not.toContain("2560w");
  });

  it("optimise la visionneuse à 2560 pixels", () => {
    const html = renderToStaticMarkup(
      <ResponsiveImage
        src="/img/test/paysage.webp"
        alt="Paysage"
        maxWidth={2560}
        quality={90}
        loading="eager"
      />,
    );

    expect(html).toContain("q=90");
    expect(html).toContain("1920w");
    expect(html).toContain("2560w");
    expect(html).toContain('loading="eager"');
  });

  it("respecte la largeur originale du portrait", () => {
    const html = renderToStaticMarkup(
      <ResponsiveImage
        src="/img/test/portrait.webp"
        alt="Portrait"
        maxWidth={2560}
      />,
    );

    expect(html).toContain("768w");
    expect(html).toContain("w=768");
    expect(html).not.toContain("960w");
    expect(html).not.toContain("w=960");
  });

  it("ne demande pas un agrandissement des petites images", () => {
    const html = renderToStaticMarkup(
      <ResponsiveImage
        src="/img/test/petite-image.webp"
        alt="Petite image"
      />,
    );

    expect(html).toContain("240w");
    expect(html).toContain("w=240");
    expect(html).not.toContain("320w");
    expect(html).not.toContain("w=960");
  });

  it("désactive le CDN en développement", () => {
    vi.stubEnv("DEV", true);

    const html = renderToStaticMarkup(
      <ResponsiveImage
        src="/img/test/paysage.webp"
        alt="Paysage"
      />,
    );

    expect(html).toContain('src="/img/test/paysage.webp"');
    expect(html).not.toContain("/.netlify/images");
    expect(html).not.toMatch(/srcset=/i);
  });

  it("conserve les URL externes", () => {
    const html = renderToStaticMarkup(
      <ResponsiveImage
        src="https://example.com/photo.webp"
        alt="Photographie externe"
      />,
    );

    expect(html).toContain('src="https://example.com/photo.webp"');
    expect(html).not.toContain("/.netlify/images");
    expect(html).not.toMatch(/srcset=/i);
  });

  it("conserve les dimensions et les attributs photographiques", () => {
    const html = renderToStaticMarkup(
      <ResponsiveImage
        src="/img/test/paysage.webp"
        alt="Massif du Mont-Blanc"
        width={2560}
        height={1920}
        style={{ aspectRatio: "2560 / 1920" }}
        sizes="(max-width: 640px) 90vw, 380px"
      />,
    );

    expect(html).toContain('width="2560"');
    expect(html).toContain('height="1920"');
    expect(html).toContain("aspect-ratio:2560 / 1920");
    expect(html).toContain('alt="Massif du Mont-Blanc"');
    expect(html).toContain('sizes="(max-width: 640px) 90vw, 380px"');
  });

  it("active le chargement différé et le décodage asynchrone par défaut", () => {
    const html = renderToStaticMarkup(
      <ResponsiveImage
        src="/img/test/paysage.webp"
        alt="Paysage"
      />,
    );

    expect(html).toContain('loading="lazy"');
    expect(html).toContain('decoding="async"');
  });
});
