import ArticleGallery from "@/components/ArticleGallery";
import GpxTrack from "@/components/GpxTrack";
import { optimizeArticleImages } from "@/lib/article-images";
import type { ArticleRenderBlock } from "@/lib/post-content";

// ======================================================
// AU-DELÀ DES SOMMETS
// EDITORIAL 04 — Rendu des blocs éditoriaux
// ======================================================

type ArticleContentProps = {
  blocks: readonly ArticleRenderBlock[];
};

export default function ArticleContent({ blocks }: ArticleContentProps) {
  return (
    <div className="article-blocks">
      {blocks.map((block, index) => {
        if (block.type === "gpx") {
          return (
            <GpxTrack key={block.gpx.id} file={block.gpx.file}
              title={block.gpx.title} duration={block.gpx.duration} />
          );
        }

        if (block.type === "gallery") {
          return (
            <ArticleGallery key={block.gallery.id} gallery={block.gallery} />
          );
        }

        return (
          <div
            key={"html-" + index}
            className="prose article-content"
            dangerouslySetInnerHTML={{
              __html: optimizeArticleImages(block.html),
            }}
          />
        );
      })}
    </div>
  );
}
