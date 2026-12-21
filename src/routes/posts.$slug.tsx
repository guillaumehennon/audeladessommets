import { createFileRoute, Link } from "@tanstack/react-router";
import { fetchPostDetails } from "@/lib/posts-api";

import { formatDate } from "@/lib/blog";
import { siteName, siteAuthor } from "@/lib/site";
import { postUrl, socialMetadata } from "@/lib/seo";
import { postStructuredData } from "@/lib/structured-data";

import JsonLd from "@/components/JsonLd";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import SiteIcon from "@/components/SiteIcon";
import ResponsiveImage from "@/components/ResponsiveImage";
import ArticleToc from "@/components/ArticleToc";
import ArticleCard from "@/components/ArticleCard";
import ArticleShare from "@/components/ArticleShare";
import { getImageDimensions, getImageMimeType } from "@/lib/images";
import ArticleContent from "@/components/ArticleContent";
import ArticleReadingProgress from "@/components/ArticleReadingProgress";

export const Route = createFileRoute("/posts/$slug")({
  loader: ({ params }) => fetchPostDetails({ data: params.slug }),

  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { post } = loaderData;

    const title = `${post.title} | ${siteName}`;
    const url = postUrl(post.slug);

    return {
      links: [
        {
          rel: "canonical",
          href: url,
        },
      ],

      meta: [
        { title },
        {
          name: "description",
          content: post.summary,
        },
        ...socialMetadata({
          title,
          description: post.summary,
          url,
          type: "article",
          image: post.image
            ? {
                src: post.image,
                alt: post.imageAlt ?? post.title,
                ...getImageDimensions(post.image),
                type: getImageMimeType(post.image),
              }
            : undefined,
        }),
        {
          property: "article:published_time",
          content: post.date,
        },
        {
          property: "article:modified_time",
          content: post.updated ?? post.date,
        },

        // Catégorie principale de l'article
        ...(post.categories[0]
          ? [
              {
                property: "article:section",
                content: post.categories[0],
              },
            ]
          : []),
      ],
    };
  },

  component: RouteComponent,
});

function RouteComponent() {
  const { post, related } = Route.useLoaderData();
  const coverDimensions = post.image
    ? getImageDimensions(post.image)
    : undefined;

  return (
    <div className="roadbook carnet-page" id="accueil">
      <JsonLd data={postStructuredData(post)} />

            <SiteHeader />

      <ArticleReadingProgress key={`progress-${post.slug}`} />

      <article className={`article-page${post.slug === "liste-materiel-tour-du-mont-blanc-automne" ? " article-page--tmb-equipment" : ""}`}>
        <div className="frame">
          {/* Fil d'Ariane */}

          <nav className="article-breadcrumb" aria-label="Fil d’Ariane">
            <Link to="/">Accueil</Link>

            <span aria-hidden="true">/</span>

            <Link to="/carnets">Les carnets</Link>

            <span aria-hidden="true">/</span>

            <span aria-current="page">{post.title}</span>
          </nav>

          {/* En-tête éditorial */}

          <header className="article-heading">
            {post.categories.length > 0 && (
              <div className="article-categories">
                {post.categories.map((category) => (
                  <Link
                    key={category}
                    to="/category/$category"
                    params={{ category }}
                  >
                    {category}
                  </Link>
                ))}
              </div>
            )}

            <h1>{post.title}</h1>

            <p className="article-summary">{post.summary}</p>

            <div className="article-meta">
              <span className="article-author">{siteAuthor}</span>

              <time dateTime={post.date}>{formatDate(post.date)}</time>

              <span>{post.readingTime.minutes} min de lecture</span>
            </div>

            {post.updated && post.updated !== post.date && (
              <p className="article-updated">
                Mis à jour le{" "}
                <time dateTime={post.updated}>{formatDate(post.updated)}</time>
              </p>
            )}
          </header>

          {/* Photographie de couverture */}

          {post.image && (
            <figure className="article-cover">
              <ResponsiveImage
                src={post.image}
                alt={post.imageAlt ?? post.title}
                width={coverDimensions?.width ?? 1600}
                height={coverDimensions?.height ?? 900}
                maxWidth={1920}
                quality={88}
                loading="eager"
                fetchPriority="high"
                sizes="(max-width: 640px) 90vw, (max-width: 1200px) 85vw, 1120px"
              />
            </figure>
          )}

          {/* Corps de l'article */}

          <div className="article-reading">
            <ArticleToc headings={post.headings} show={post.showToc} />

            <ArticleContent key={`content-${post.slug}`} blocks={post.blocks} />

            <div className="article-signature">
              <SiteIcon name="mountain" />

              <div>
                <p className="micro">Au-delà des sommets</p>
                <p className="article-signature-name">{siteAuthor}</p>
              </div>
            </div>

            <ArticleShare key={post.slug} slug={post.slug} title={post.title} />
          </div>
        </div>
      </article>

      {/* Articles associés */}

      {related.length > 0 && (
        <section
          className="article-related section-pad"
          aria-labelledby="related-title"
        >
          <div className="frame">
            <p className="section-label">Poursuivre l’aventure</p>

            <h2 id="related-title">
              D’autres chemins à <em>explorer.</em>
            </h2>

            <div className="article-related-grid">
              {related.map((item) => (
                <ArticleCard key={item.slug} post={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      <SiteFooter />
    </div>
  );
}
