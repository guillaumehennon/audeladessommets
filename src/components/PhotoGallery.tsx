
import { useRef, useState } from 'react'
import ResponsiveImage from '@/components/ResponsiveImage'

import {
  galleryCategories,
  galleryPhotos,
} from '@/lib/gallery'

import type {
  GalleryCategory,
  GalleryPhoto,
} from '@/lib/gallery'

export default function PhotoGallery() {
  const [category, setCategory] =
    useState<GalleryCategory>('Toutes')

  const [selected, setSelected] =
    useState<GalleryPhoto | null>(null)

  const dialog = useRef<HTMLDialogElement>(null)

  const visiblePhotos = galleryPhotos.filter(
    (photo) =>
      category === 'Toutes' ||
      photo.category === category,
  )

  function openPhoto(photo: GalleryPhoto) {
    setSelected(photo)
    dialog.current?.showModal()
  }

  return (
    <section
      className="frame section-pad photo-gallery"
      id="galerie"
      aria-labelledby="gallery-title"
    >
      <p className="section-label">
        03 / Carnet visuel
      </p>

      <div className="section-heading">
        <h2 id="gallery-title">
          Arrêts sur <em>image.</em>
        </h2>

        <p>
          Photographies de montagne, rencontres
          sauvages et patrimoine alpin.
          Observer, contempler et capturer
          les instants suspendus.
        </p>
      </div>

      <div
        className="photo-filters"
        role="group"
        aria-label="Catégories photographiques"
      >
        {galleryCategories.map((item) => (
          <button
            key={item}
            type="button"
            className={`photo-filter ${
              category === item ? 'is-active' : ''
            }`}
            aria-pressed={category === item}
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>

      <p className="photo-count" role="status">
        {visiblePhotos.length}{' '}
        {visiblePhotos.length === 1
          ? 'photographie'
          : 'photographies'}
      </p>

      <div className="photo-grid">
        {visiblePhotos.map((photo) => (
          <figure
            className="photo-card"
            key={photo.id}
          >
            <button
              type="button"
              className="photo-preview"
              onClick={() => openPhoto(photo)}
              aria-label={`Agrandir : ${photo.title}`}
            >
              <ResponsiveImage
                src={photo.src}
                alt={photo.alt}
                width={photo.width}
                height={photo.height}
                maxWidth={1280}
                quality={85}
                loading="lazy"
                decoding="async"
                sizes="(max-width: 640px) 90vw, (max-width: 1000px) 45vw, 380px"
              />

              <span
                className="zoom-button"
                aria-hidden="true"
              >
                +
              </span>
            </button>

            <figcaption>
              <p className="micro">
                {photo.category}
              </p>
              <p className="photo-title">
                {photo.title}
              </p>
            </figcaption>
          </figure>
        ))}
      </div>

      {visiblePhotos.length === 0 && (
        <p className="photo-empty">
          De nouvelles photographies viendront
          bientôt enrichir cette collection.
        </p>
      )}

      <dialog
        ref={dialog}
        className="media-dialog photo-dialog"
        aria-labelledby="photo-dialog-title"
        onClose={() => setSelected(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            dialog.current?.close()
          }
        }}
      >
        {selected && (
          <div className="dialog-inner">
            <div className="dialog-header">
              <h2 id="photo-dialog-title">
                {selected.title}
              </h2>

              <button
                type="button"
                className="dialog-close"
                aria-label="Fermer la photographie"
                onClick={() => dialog.current?.close()}
              >
                ×
              </button>
            </div>

            <ResponsiveImage
              src={selected.src}
              alt={selected.alt}
              maxWidth={2560}
              quality={90}
              loading="eager"
              sizes="(max-width: 640px) 95vw, 90vw"
            />

            <p className="photo-credit">
              © Guillaume Hennon — Au-delà des sommets
            </p>
          </div>
        )}
      </dialog>
    </section>
  )
}
