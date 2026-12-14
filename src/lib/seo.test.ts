import { describe, expect, it } from "vitest";
import { socialMetadata, absoluteUrl } from "./seo";
import { siteSocialImage } from "./site";
import { itinerairesStructuredData } from "./structured-data";
import { generateSitemap } from "./sitemap";

const options = {
  title: "Un carnet de montagne",
  description: "Un récit de randonnée en montagne.",
  url: absoluteUrl("/posts/test"),
};

describe("socialMetadata", () => {
  it("génère le titre et la description Open Graph", () => {
    const meta = socialMetadata(options);

    expect(meta).toContainEqual({
      property: "og:title",
      content: options.title,
    });
    expect(meta).toContainEqual({
      property: "og:description",
      content: options.description,
    });
  });

  it("génère la bonne URL Open Graph", () => {
    expect(socialMetadata(options)).toContainEqual({
      property: "og:url",
      content: options.url,
    });
  });

  it("utilise le type website par défaut", () => {
    expect(socialMetadata(options)).toContainEqual({
      property: "og:type",
      content: "website",
    });
  });

  it("prend en charge le type article", () => {
    expect(socialMetadata({ ...options, type: "article" })).toContainEqual({
      property: "og:type",
      content: "article",
    });
  });

  it("utilise toutes les propriétés de l’image par défaut", () => {
    const meta = socialMetadata(options);

    expect(meta).toEqual(
      expect.arrayContaining([
        { property: "og:image", content: absoluteUrl(siteSocialImage.src) },
        { property: "og:image:alt", content: siteSocialImage.alt },
        { property: "og:image:width", content: String(siteSocialImage.width) },
        {
          property: "og:image:height",
          content: String(siteSocialImage.height),
        },
        { property: "og:image:type", content: siteSocialImage.type },
      ]),
    );
  });

  it("utilise les propriétés de la couverture personnalisée", () => {
    const meta = socialMetadata({
      ...options,
      type: "article",
      image: {
        src: "/img/photo.webp",
        alt: "Paysage alpin",
        width: 2048,
        height: 1536,
        type: "image/webp",
      },
    });

    expect(meta).toEqual(
      expect.arrayContaining([
        { property: "og:image", content: absoluteUrl("/img/photo.webp") },
        { property: "og:image:alt", content: "Paysage alpin" },
        { property: "og:image:width", content: "2048" },
        { property: "og:image:height", content: "1536" },
        { property: "og:image:type", content: "image/webp" },
      ]),
    );
  });

  it("génère les cinq balises Twitter Cards", () => {
    const meta = socialMetadata(options);

    expect(meta).toEqual(
      expect.arrayContaining([
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: options.title },
        { name: "twitter:description", content: options.description },
        { name: "twitter:image", content: absoluteUrl(siteSocialImage.src) },
        { name: "twitter:image:alt", content: siteSocialImage.alt },
      ]),
    );
  });

  it("utilise la couverture personnalisée pour Twitter", () => {
    const meta = socialMetadata({
      ...options,
      image: {
        src: "/img/photo.webp",
        alt: "Paysage alpin",
      },
    });

    expect(meta).toContainEqual({
      name: "twitter:image",
      content: absoluteUrl("/img/photo.webp"),
    });
    expect(meta).toContainEqual({
      name: "twitter:image:alt",
      content: "Paysage alpin",
    });
  });

  it("conserve les URL des images externes", () => {
    const src = "https://example.com/photo.webp";
    const meta = socialMetadata({
      ...options,
      image: { src, alt: "Photographie externe" },
    });

    expect(meta).toContainEqual({
      property: "og:image",
      content: src,
    });
  });

  it("ne génère pas de dimensions ni de type MIME inconnus", () => {
    const meta = socialMetadata({
      ...options,
      image: {
        src: "https://example.com/photo.webp",
        alt: "Photographie externe",
      },
    });

    for (const property of [
      "og:image:width",
      "og:image:height",
      "og:image:type",
    ]) {
      expect(meta).not.toContainEqual(expect.objectContaining({ property }));
    }
  });

  it("ne génère aucune balise sociale en double", () => {
    const meta = socialMetadata(options);
    const keys = meta.map((tag) =>
      "property" in tag ? tag.property : tag.name,
    );

    expect(new Set(keys).size).toBe(keys.length);
    expect(meta).toHaveLength(14);
  });
});


describe("Bibliothèque GPX", () => {
  const url = absoluteUrl("/itineraires");
  const description = "Bibliothèque des itinéraires GPX.";

  it("génère une CollectionPage pour les itinéraires", () => {
    const data = itinerairesStructuredData(description);

    expect(data["@graph"]).toContainEqual(
      expect.objectContaining({
        "@type": "CollectionPage",
        "@id": `${url}#webpage`,
        url,
        name: "Les itinéraires",
        description,
      }),
    );
  });

  it("génère le fil d’Ariane des itinéraires", () => {
    const data = itinerairesStructuredData(description);

    expect(data["@graph"]).toContainEqual(
      expect.objectContaining({
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Accueil",
            item: absoluteUrl("/"),
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Les itinéraires",
            item: url,
          },
        ],
      }),
    );
  });

  it("intègre les itinéraires une seule fois dans le sitemap", () => {
    const xml = generateSitemap([]);
    const entry = `<loc>${url}</loc>`;

    expect(xml.split(entry)).toHaveLength(2);
  });
});
