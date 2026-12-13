import { Link } from "@tanstack/react-router";
import type { PostPreview } from "@/lib/post-preview";
import { formatDate } from "@/lib/blog";
import ResponsiveImage from "@/components/ResponsiveImage";
import SiteIcon from "@/components/SiteIcon";
import { getImageDimensions } from "@/lib/images";

export default function ArticleCard({ post }: { post: PostPreview }) {
  const dimensions = post.image ? getImageDimensions(post.image) : undefined;
  return (
    <article className="carnet-card">
      <Link
        className="carnet-card-link"
        to="/posts/$slug"
        params={{ slug: post.slug }}
      >
        {post.image && (
          <div className="carnet-card-image">
            <ResponsiveImage
              src={post.image}
              alt=""
              width={dimensions?.width ?? 800}
              height={dimensions?.height ?? 450}
              maxWidth={1280}
              quality={85}
              sizes="(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 33vw"
            />
          </div>
        )}

        <div className="carnet-card-copy">
          {post.categories.length > 0 && (
            <p className="micro">{post.categories.join(" · ")}</p>
          )}

          <h3>{post.title}</h3>

          <p className="carnet-card-summary">{post.summary}</p>

          <div className="carnet-card-meta">
            <time dateTime={post.date}>{formatDate(post.date)}</time>

            <span>{post.readingTime.minutes} min</span>
          </div>

          <span className="text-link">
            Lire le carnet
            <SiteIcon name="arrow" />
          </span>
        </div>
      </Link>
    </article>
  );
}
