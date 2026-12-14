import type { ImgHTMLAttributes } from 'react'

import {
  getImageUrl,
  getImageSrcSet,
  getImageDimensions,
} from '@/lib/images'

// Compatibilité avec les imports existants
export { getImageUrl } from '@/lib/images'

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
  const dimensions = getImageDimensions(src)

  const effectiveMaxWidth = dimensions
    ? Math.min(maxWidth, dimensions.width)
    : maxWidth

  return (
    <img
      {...props}
      width={props.width ?? (props.height == null ? dimensions?.width : undefined)}
      height={props.height ?? (props.width == null ? dimensions?.height : undefined)}
      src={getImageUrl(
        src,
        Math.min(960, effectiveMaxWidth),
        quality,
      )}
      srcSet={getImageSrcSet(
        src,
        effectiveMaxWidth,
        quality,
      )}
      sizes={sizes}
      alt={alt}
      loading={loading}
      decoding={decoding}
    />
  )
}