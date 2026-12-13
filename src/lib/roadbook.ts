import { getImageUrl, getImageDimensions } from '@/lib/images'

export const sections = [
  ['a-propos', 'À propos'],
  ['videos', 'Vidéos'],
  ['galerie', 'Galerie'],
  ['materiel', 'Matériel'],
  ['traces', 'Traces GPX'],
] as const

export const pictures = [
  { file: 'dolomites', title: 'Sommets des Dolomites', alt: 'Une route sinueuse sous des sommets rocheux et des nuages bas' },
  { file: 'van', title: 'Maison sur roues', alt: 'Un van aux portes arrière ouvertes sur son intérieur en bois' },
  { file: 'lake', title: 'Le silence du matin', alt: 'Un lac alpin aux eaux calmes reflète les sapins et la montagne' },
] as const

export const films = [
  { file: 'en-altitude', title: 'Là-haut, le silence', image: pictures[0], theme: 'Escapade alpine' },
  { file: 'maison-roulante', title: 'Une maison qui roule', image: pictures[1], theme: 'Vie en van' },
] as const

export const tracks = [
  {
    file: 'tour-du-mont-blanc',
    title: 'Tour du Mont-Blanc',
    detail: 'Trekking · France · Italie · Suisse',
    distance: '167 km',
    elevation: '8 700 m+',
    duration: '7 jours',
    description: 'Une itinérance automnale en autonomie entre bivouacs, refuges et grands espaces alpins.',
  },

{
  file: 'trail-running-sallanches',
  title: 'Trail running — Sallanches',
  detail: 'Trail running · Haute-Savoie · France',
  distance: '16,3 km',
  elevation: '768 m+',
  duration: '2h20',
  description: 'Un parcours de trail au départ de Sallanches avec plus de 750 mètres de dénivelé positif, direction le lac des Ilettes et sur les hauteurs du Luzier.',
},

] as const

// ======================================================
// Gestion des photographies historiques du site
// ======================================================

export function imageUrl(file: string, width: number) {
  const src = `/img/${file}.webp`
  const dimensions = getImageDimensions(src)

  const effectiveWidth = dimensions
    ? Math.min(width, dimensions.width)
    : width

  return getImageUrl(src, effectiveWidth)
}
