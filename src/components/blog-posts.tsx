import { Link } from "@tanstack/react-router";
import type { PostPreview } from "@/lib/post-preview";
import { newestPosts } from "@/lib/blog";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import SiteIcon from "@/components/SiteIcon";
import ArticleCard from "@/components/ArticleCard";
import { CategoryLinks } from "./category-links";

export default function BlogPosts({
  title,
  posts,
  categories,
  selectedCategory,
}: {
  title: string;
    posts: PostPreview[];
  categories: string[];
  selectedCategory?: string;
}) {
  const sortedPosts = newestPosts(posts);

  return (
    <div className="roadbook carnets-page">
      <SiteHeader />

      <section className="carnets-intro" aria-labelledby="category-title">
        <div className="frame">
          <nav className="carnets-breadcrumb" aria-label="Fil d’Ariane">
            <Link to="/">Accueil</Link>
            <span aria-hidden="true">/</span>
            <Link to="/carnets">Les carnets</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{title}</span>
          </nav>

          <p className="section-label">Les catégories</p>

          <h1 id="category-title">{title}</h1>

          <p className="carnets-intro-text">
            Découvrez les articles et carnets consacrés à cette rubrique.
          </p>

          <CategoryLinks categories={categories} selected={selectedCategory} />
        </div>
      </section>

      <section
        className="carnets-list section-pad"
        aria-labelledby="category-list-title"
      >
        <div className="frame">
          <p className="section-label">Histoires et découvertes</p>

          <h2 id="category-list-title">
            Les derniers <em>carnets.</em>
          </h2>

          <p className="carnets-count">
            {sortedPosts.length}{" "}
            {sortedPosts.length === 1 ? "carnet" : "carnets"}
          </p>

          {sortedPosts.length > 0 ? (
            <div className="carnets-grid">
              {sortedPosts.map((post) => (
                <ArticleCard key={post.slug} post={post} />
              ))}
            </div>
          ) : (
            <div className="carnets-empty">
              <p>
                De nouvelles aventures seront bientôt à découvrir dans cette
                rubrique.
              </p>
            </div>
          )}

          <Link to="/carnets" className="text-link">
            Voir tous les carnets
            <SiteIcon name="arrow" />
          </Link>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
