
export const galleryCategories = [
  'Toutes',
  'Montagne',
  'Faune',
  'Flore',
  'Architecture',
  'Ambiances',
] as const

export type GalleryCategory =
  (typeof galleryCategories)[number]

export type GalleryPhoto = {
  id: string
  src: string
  title: string
  alt: string
  category: Exclude<GalleryCategory, 'Toutes'>
  width: number
  height: number
}

export const galleryPhotos: GalleryPhoto[] = [
  {
    id: 'pb040049',
    src: '/img/gallery/montagne/pb040049.webp',
    title: 'La forêt suspendue',
    alt: 'Forêt de montagne et conifères enveloppés dans une brume matinale',
    category: 'Montagne',
    width: 2560,
    height: 1920,
  },
  {
    id: 'pb040150',
    src: '/img/gallery/faune/pb040150.webp',
    title: 'Rencontre sauvage',
    alt: 'Jeune bouquetin dans un environnement rocheux de montagne partiellement enneigé',
    category: 'Faune',
    width: 1920,
    height: 2560,
  },
  {
    id: 'pa280396',
    src: '/img/gallery/architecture/pa280396.webp',
    title: 'Patrimoine alpin',
    alt: 'Clocher et toiture en ardoise entourés d’arbres aux couleurs automnales',
    category: 'Architecture',
    width: 2560,
    height: 1920,
  },
]
