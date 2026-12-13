import { useId, useRef, useState } from "react";
import ResponsiveImage from "@/components/ResponsiveImage";
import SiteIcon from "@/components/SiteIcon";
import { getImageDimensions, getImageUrl, getImageSrcSet } from "@/lib/images";
import { GALLERY_PREVIEW_LIMIT } from "@/lib/article-gallery-config";
import type { ArticleGalleryData } from "@/lib/article-gallery";

// ======================================================
// AU-DELÀ DES SOMMETS
// EDITORIAL 04 — Galerie photographique des articles
// ======================================================

type ArticleGalleryProps = {
  gallery: ArticleGalleryData;
};

export default function ArticleGallery({ gallery }: ArticleGalleryProps) {
  const instanceId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);

  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const total = gallery.photos.length;
  const previewPhotos = gallery.photos.slice(0, GALLERY_PREVIEW_LIMIT);

  const selectedPhoto =
    selectedIndex === null ? null : gallery.photos[selectedIndex];

  const titleId = instanceId + "-title";
  const dialogTitleId = instanceId + "-dialog-title";

  function openPhoto(index: number, button: HTMLButtonElement) {
    if (!dialog.current || index < 0 || index >= total) return;

    trigger.current = button;
    setSelectedIndex(index);
    dialog.current.showModal();
    closeButton.current?.focus();
  }

  function closePhoto() {
    dialog.current?.close();
  }

  function handleClose() {
    setSelectedIndex(null);
    trigger.current?.focus();
    trigger.current = null;
  }

  function navigatePhoto(direction: number) {
    setSelectedIndex((current) =>
      current === null ? null : (current + direction + total) % total,
    );
  }
  // Préchargement des photographies adjacentes
  function preloadAdjacentPhotos() {
    if (selectedIndex === null || total < 2) return;

    const adjacentIndexes = new Set([
      (selectedIndex - 1 + total) % total,
      (selectedIndex + 1) % total,
    ]);

    for (const index of adjacentIndexes) {
      const photo = gallery.photos[index];
      const dimensions = getImageDimensions(photo.src);
      const maxWidth = Math.min(2560, dimensions?.width ?? 2560);

      const image = new Image();
      image.fetchPriority = "low";
      image.decoding = "async";
      image.sizes = "(max-width: 640px) 95vw, 90vw";

      const srcSet = getImageSrcSet(photo.src, maxWidth, 90);

      if (srcSet) {
        image.srcset = srcSet;
      }

      image.src = getImageUrl(
        photo.src,
        Math.min(960, maxWidth),
        90,
      );
    }
  }


  return (
    <section className="article-gallery" aria-labelledby={titleId}>
      <div className="article-gallery-heading">
        <p className="article-gallery-label">Carnet photographique</p>

        <p id={titleId} className="article-gallery-title">
          {gallery.title}
        </p>

        {gallery.description && (
          <p className="article-gallery-description">{gallery.description}</p>
        )}
      </div>

      <div className="article-gallery-grid">
        {previewPhotos.map((photo, index) => {
          const dimensions = getImageDimensions(photo.src);

          return (
            <figure
              className="article-gallery-card"
              key={photo.src + "-" + index}
            >
              <button
                type="button"
                className="article-gallery-preview"
                aria-label={"Agrandir : " + photo.alt}
                aria-haspopup="dialog"
                onClick={(event) => openPhoto(index, event.currentTarget)}
              >
                <ResponsiveImage
                  src={photo.src}
                  alt={photo.alt}
                  width={dimensions?.width}
                  height={dimensions?.height}
                  style={
                    dimensions
                      ? {
                          aspectRatio:
                            dimensions.width + " / " + dimensions.height,
                        }
                      : undefined
                  }
                  maxWidth={960}
                  quality={85}
                  loading="lazy"
                  decoding="async"
                  sizes="(max-width: 640px) 90vw, 380px"
                />

                <span className="article-gallery-zoom" aria-hidden="true">
                  <SiteIcon name="plus" />
                </span>
              </button>

              {photo.caption && <figcaption>{photo.caption}</figcaption>}
            </figure>
          );
        })}
      </div>

      <button
        type="button"
        className="article-gallery-open"
        aria-haspopup="dialog"
        onClick={(event) => openPhoto(0, event.currentTarget)}
      >
        {total === 1
          ? "Voir la photographie"
          : "Voir les " + total + " photographies"}

        <SiteIcon name="arrow" />
      </button>

      <dialog
        ref={dialog}
        className="media-dialog article-gallery-dialog"
        aria-labelledby={dialogTitleId}
        onClose={handleClose}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            closePhoto();
          }
        }}
        onKeyDown={(event) => {
          if (total < 2) return;

          if (event.key === "ArrowLeft") {
            event.preventDefault();
            navigatePhoto(-1);
          }

          if (event.key === "ArrowRight") {
            event.preventDefault();
            navigatePhoto(1);
          }
        }}
      >
        <div className="dialog-inner">
          <div className="dialog-header">
            <h2 id={dialogTitleId}>{gallery.title}</h2>

            <button
              ref={closeButton}
              type="button"
              className="dialog-close"
              aria-label="Fermer la galerie photographique"
              onClick={closePhoto}
            >
              <SiteIcon name="close" />
            </button>
          </div>

          {selectedPhoto && (
            <>
              <div className="article-gallery-stage">
                <ResponsiveImage
                  key={selectedIndex}
                  src={selectedPhoto.src}
                  alt={selectedPhoto.alt}
                  width={getImageDimensions(selectedPhoto.src)?.width}
                  height={getImageDimensions(selectedPhoto.src)?.height}
                  maxWidth={2560}
                  quality={90}
                  loading="eager"
                  onLoad={preloadAdjacentPhotos}
                  decoding="async"
                  sizes="(max-width: 640px) 95vw, 90vw"
                />
              </div>

              <div className="article-gallery-navigation">
                {total > 1 && (
                  <button
                    type="button"
                    className="article-gallery-previous"
                    aria-label="Photographie précédente"
                    onClick={() => navigatePhoto(-1)}
                  >
                    <SiteIcon name="arrow" />
                  </button>
                )}

                <p
                  className="article-gallery-counter"
                  role="status"
                  aria-atomic="true"
                >
                  Photographie {(selectedIndex ?? 0) + 1} / {total}
                </p>

                {total > 1 && (
                  <button
                    type="button"
                    className="article-gallery-next"
                    aria-label="Photographie suivante"
                    onClick={() => navigatePhoto(1)}
                  >
                    <SiteIcon name="arrow" />
                  </button>
                )}
              </div>

              {selectedPhoto.caption && (
                <p className="article-gallery-caption">
                  {selectedPhoto.caption}
                </p>
              )}

              <p className="photo-credit">
                © Guillaume Hennon — Au-delà des sommets
              </p>
            </>
          )}
        </div>
      </dialog>
    </section>
  );
}
