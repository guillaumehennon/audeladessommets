import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import ArticleGallery from "./ArticleGallery";
import type { ArticleGalleryData } from "../lib/article-gallery";

// ======================================================
// AU-DELÀ DES SOMMETS
// EDITORIAL 04 — Tests des galeries photographiques
// ======================================================

function createGallery(count = 6): ArticleGalleryData {
  return {
    id: "gallery-1",
    title: "Regards sur la montagne",
    description: "Une aventure photographique dans les Alpes.",
    photos: Array.from({ length: count }, (_, index) => ({
      src: "/img/test/photo-" + (index + 1) + ".webp",
      alt: "Photographie alpine " + (index + 1),
      caption: "Légende photographique " + (index + 1),
    })),
  };
}

function renderGallery(gallery = createGallery()) {
  return renderToStaticMarkup(
    <ArticleGallery gallery={gallery} />,
  );
}

describe("ArticleGallery", () => {
  it("limite les aperçus à quatre photographies", () => {
    const html = renderGallery();

    expect(
      html.match(/class="article-gallery-card"/g),
    ).toHaveLength(4);

    expect(html.match(/<img\b/g)).toHaveLength(4);
  });

  it("affiche toutes les photographies lorsque la galerie en contient moins de quatre", () => {
    const html = renderGallery(createGallery(3));

    expect(
      html.match(/class="article-gallery-card"/g),
    ).toHaveLength(3);

    expect(html.match(/<img\b/g)).toHaveLength(3);
  });

  it("indique le nombre total de photographies", () => {
    const html = renderGallery();

    expect(html).toContain("Voir les 6 photographies");
  });

  it("adapte le bouton à une photographie unique", () => {
    const html = renderGallery(createGallery(1));

    expect(html).toContain("Voir la photographie");
    expect(html).not.toContain("Voir les 1 photographies");
    expect(html.match(/<img\b/g)).toHaveLength(1);
  });

  it("affiche la description facultative", () => {
    const html = renderGallery();

    expect(html).toContain(
      'class="article-gallery-description"',
    );

    expect(html).toContain(
      "Une aventure photographique dans les Alpes.",
    );
  });

  it("ne génère pas de description vide", () => {
    const gallery = createGallery();
    delete gallery.description;

    const html = renderGallery(gallery);

    expect(html).not.toContain(
      'class="article-gallery-description"',
    );
  });

  it("affiche uniquement les légendes renseignées", () => {
    const gallery = createGallery(3);
    delete gallery.photos[1].caption;

    const html = renderGallery(gallery);

    expect(html.match(/<figcaption>/g)).toHaveLength(2);
    expect(html).toContain("Légende photographique 1");
    expect(html).not.toContain("Légende photographique 2");
    expect(html).toContain("Légende photographique 3");
  });

  it("conserve la visionneuse fermée au chargement initial", () => {
    const html = renderGallery();
    const dialog = html.match(/<dialog\b[^>]*>/)?.[0];

    expect(dialog).toBeDefined();
    expect(dialog).not.toMatch(/\sopen(?:\s|=|>)/);

    expect(html).not.toContain(
      'class="article-gallery-stage"',
    );

    expect(html).not.toContain(
      'class="article-gallery-navigation"',
    );
  });

  it("ne rend pas les photographies supplémentaires initialement", () => {
    const html = renderGallery();

    expect(html).toContain('alt="Photographie alpine 4"');
    expect(html).not.toContain("photo-5.webp");
    expect(html).not.toContain("photo-6.webp");
    expect(html).not.toContain("Légende photographique 5");
    expect(html).not.toContain("Légende photographique 6");
  });

  it("fournit des libellés accessibles aux boutons", () => {
    const html = renderGallery();

    expect(html).toContain(
      'aria-label="Agrandir : Photographie alpine 1"',
    );

    expect(html).toContain(
      'aria-label="Fermer la galerie photographique"',
    );

    expect(
      html.match(/aria-haspopup="dialog"/g),
    ).toHaveLength(5);
  });

  it("associe la galerie et la visionneuse à leurs titres", () => {
    const html = renderGallery();

    const sectionId = html.match(
      /<section\b[^>]*aria-labelledby="([^"]+)"/,
    )?.[1];

    const dialogId = html.match(
      /<dialog\b[^>]*aria-labelledby="([^"]+)"/,
    )?.[1];

    expect(sectionId).toBeDefined();
    expect(dialogId).toBeDefined();
    expect(sectionId).not.toBe(dialogId);

    expect(html).toContain(
      '<p id="' + sectionId + '" class="article-gallery-title">',
    );

    expect(html).toContain(
      '<h2 id="' + dialogId + '">',
    );
  });

  it("attribue des identifiants distincts aux galeries multiples", () => {
    const first = createGallery(3);
    const second = {
      ...createGallery(6),
      id: "gallery-2",
      title: "Au fil des découvertes",
    };

    const html = renderToStaticMarkup(
      <>
        <ArticleGallery gallery={first} />
        <ArticleGallery gallery={second} />
      </>,
    );

    const ids = Array.from(
      html.matchAll(/\sid="([^"]+)"/g),
      (match) => match[1],
    );

    expect(ids).toHaveLength(4);
    expect(new Set(ids).size).toBe(4);

    expect(html).toContain("Voir les 3 photographies");
    expect(html).toContain("Voir les 6 photographies");
  });
});
