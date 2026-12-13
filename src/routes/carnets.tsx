import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { allPosts } from "content-collections";

import { featuredPost, publishedPosts, formatDate } from "@/lib/blog";
import { canonicalLink, canonicalUrl, socialMetadata } from "@/lib/seo";
import { siteName } from "@/lib/site";

import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import SiteIcon from "@/components/SiteIcon";
import ArticleCard from "@/components/ArticleCard";
import ResponsiveImage from "@/components/ResponsiveImage";
import JsonLd from "@/components/JsonLd";
import { carnetsStructuredData } from "@/lib/structured-data";
import { getImageDimensions } from "@/lib/images";

const pageTitle = `Les carnets | ${siteName}`;

const pageDescription =
  "Découvrez mes carnets de randonnée, récits de trekking, tests de matériel outdoor, aventures en van aménagé et photographies de nature.";

const filters = [
  { label: "Tous", value: "" },
    { label: "Sur les sentiers", value: "Sur les sentiers" },
  { label: "Photo et vidéo", value: "Photo et vidéo" },
  { label: "Van life", value: "Van life" },
  { label: "En montagne", value: "En montagne" },
] as const;

export const Route = createFileRoute("/carnets")({
  loader: () => publishedPosts(allPosts),

  head: () => ({
    links: [canonicalLink("/carnets")],

    meta: [
      { title: pageTitle },
      { name: "description", content: pageDescription },
      ...socialMetadata({
        title: pageTitle,
        description: pageDescription,
        url: canonicalUrl("/carnets"),
      }),
    ],
  }),

  component: CarnetsPage,
});

function CarnetsPage() {
  const posts = Route.useLoaderData();

  const [selectedCategory, setSelectedCategory] = useState("");

  const filteredPosts = selectedCategory
    ? posts.filter((post) => post.categories.includes(selectedCategory))
    : posts;

  const featured = selectedCategory ? undefined : featuredPost(posts);
  const featuredDimensions = featured?.image
    ? getImageDimensions(featured.image)
    : undefined;

  const remainingPosts = filteredPosts.filter(
    (post) => post.slug !== featured?.slug,
  );

  return (
    <div className="roadbook carnets-page">
      <JsonLd data={carnetsStructuredData(pageDescription)} />

      <SiteHeader />

      <section className="carnets-intro" aria-labelledby="carnets-title">
        <div className="frame">
          <nav className="carnets-breadcrumb" aria-label="Fil d’Ariane">
            <Link to="/">Accueil</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Les carnets</span>
          </nav>

          <p className="section-label">Les carnets</p>

          <h1 id="carnets-title">
            Au fil des <em>aventures.</em>
          </h1>

          <p className="carnets-intro-text">
            Des histoires à vivre, des chemins à explorer.
          </p>

          <div
            className="carnets-filters"
            role="group"
            aria-label="Filtrer les carnets par catégorie"
          >
            {filters.map((filter) => (
              <button
                key={filter.label}
                type="button"
                aria-pressed={selectedCategory === filter.value}
                className={`carnets-filter${
                  selectedCategory === filter.value ? " is-active" : ""
                }`}
                onClick={() => setSelectedCategory(filter.value)}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {featured && (
        <section className="carnets-featured" aria-labelledby="featured-title">
          <div className="frame">
            <p className="section-label">À la une</p>

            <article className="carnets-featured-card">
              <Link
                to="/posts/$slug"
                params={{ slug: featured.slug }}
                className="carnets-featured-link"
              >
                {featured.image && (
                  <div className="carnets-featured-image">
                    <ResponsiveImage
                      src={featured.image}
                      alt=""
                      width={featuredDimensions?.width ?? 1600}
                      height={featuredDimensions?.height ?? 900}
                      maxWidth={1920}
                      quality={85}
                      sizes="(max-width: 850px) 100vw, 65vw"
                      loading="eager"
                    />
                  </div>
                )}

                <div className="carnets-featured-copy">
                  <p className="micro">{featured.categories.join(" · ")}</p>

                  <h2 id="featured-title">{featured.title}</h2>

                  <p className="carnets-featured-summary">{featured.summary}</p>

                  <div className="carnet-card-meta">
                    <time dateTime={featured.date}>
                      {formatDate(featured.date)}
                    </time>

                    <span>{featured.readingTime.minutes} min de lecture</span>
                  </div>

                  <span className="text-link">
                    Lire le carnet
                    <SiteIcon name="arrow" />
                  </span>
                </div>
              </Link>
            </article>
          </div>
        </section>
      )}

      <section
        className="carnets-list section-pad"
        aria-labelledby="carnets-list-title"
      >
        <div className="frame">
          <p className="section-label">Histoires et découvertes</p>

          <h2 id="carnets-list-title">
            {selectedCategory ? (
              selectedCategory
            ) : (
              <>
                Les derniers <em>carnets.</em>
              </>
            )}
          </h2>

          <p className="carnets-count" role="status" aria-live="polite">
            {remainingPosts.length}{" "}
            {remainingPosts.length === 1 ? "carnet" : "carnets"}
          </p>

          {remainingPosts.length > 0 ? (
            <div className="carnets-grid">
              {remainingPosts.map((post) => (
                <ArticleCard key={post.slug} post={post} />
              ))}
            </div>
          ) : !featured ? (
            <div className="carnets-empty">
              <p>
                De nouvelles aventures seront bientôt à découvrir dans cette
                rubrique.
              </p>

              <button
                type="button"
                className="text-link"
                onClick={() => setSelectedCategory("")}
              >
                Voir tous les carnets
                <SiteIcon name="arrow" />
              </button>
            </div>
          ) : null}
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
