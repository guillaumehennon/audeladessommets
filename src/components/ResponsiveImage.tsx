
import type { ImgHTMLAttributes } from 'react'

// ======================================================
// AU-DELÀ DES SOMMETS
// Responsive Image — Netlify Image CDN
// ======================================================

type ResponsiveImageProps = Omit<
  ImgHTMLAttributes<HTMLImageElement>,
  'src' | 'srcSet' | 'alt'
> & {
  src: string
  alt: string
  quality?: number
  maxWidth?: number
}

const IMAGE_WIDTHS = [
  320, 480, 640, 960, 1280, 1920, 2560,
]

export function getImageUrl(
  src: string,
  width: number,
  quality = 85,
): string {
  // Utiliser les images originales en développement local
  if (import.meta.env.DEV) {
    return src
  }

  // Transformer uniquement les images locales
  if (!src.startsWith('/') || src.startsWith('//')) {
    return src
  }

  const params = new URLSearchParams({
    url: src,
    w: String(width),
    q: String(quality),
    fm: 'webp',
  })

  return `/.netlify/images?${params.toString()}`
}

export default function ResponsiveImage({
  src,
  alt,
  quality = 85,
  maxWidth = 2560,
  sizes = '100vw',
  loading = 'lazy',
  decoding = 'async',
  ...props
}: ResponsiveImageProps) {
  const widths = Array.from(
    new Set([
      ...IMAGE_WIDTHS.filter((width) => width <= maxWidth),
      maxWidth,
    ]),
  ).sort((a, b) => a - b)

  const useCdn =
    !import.meta.env.DEV &&
    src.startsWith('/') &&
    !src.startsWith('//')

  const srcSet = useCdn
    ? widths
        .map(
          (width) =>
            `${getImageUrl(src, width, quality)} ${width}w`,
        )
        .join(', ')
    : undefined

  return (
    <img
      {...props}
      src={getImageUrl(src, Math.min(960, maxWidth), quality)}
      srcSet={srcSet}
      sizes={sizes}
      alt={alt}
      loading={loading}
      decoding={decoding}
    />
  )
}
