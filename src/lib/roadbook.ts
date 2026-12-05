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

export const equipment = [
  { title: 'À bord du van', items: [['Éclairage rechargeable', 'Pour cuisiner dehors, lire et trouver son chemin après la tombée du jour.'], ['Réserve d’eau potable', 'Un jerrican dédié, facile à remplir et à nettoyer.'], ['Literie modulable', 'Des couches distinctes pour s’adapter aux nuits plus fraîches.']] },
  { title: 'Sur les sentiers', items: [['Sac de randonnée', 'Une poche accessible pour l’eau, la carte et la veste de pluie.'], ['Trousse de premiers secours', 'À adapter à la durée de la sortie et à l’éloignement.'], ['Carte hors ligne', 'À télécharger avant le départ, avec une carte papier en secours.']] },
  { title: 'Photo & vidéo', items: [['Appareil compact ou téléphone', 'Un appareil léger, facile à garder à portée de main.'], ['Trépied de voyage', 'Pour les images à l’aube et les cadrages fixes.'], ['Batteries de rechange', 'À recharger avant les longues journées loin du van.']] },
] as const

export const tracks = [
  { file: 'cretes', title: 'Au fil des crêtes', detail: 'Exemple 01 · Profil vallonné', path: 'M22 112 Q48 112 67 92 T116 83 T154 57 T201 45 Q232 29 262 45 Q277 52 295 22', end: [295, 22] },
  { file: 'vallee', title: 'Les détours de la vallée', detail: 'Exemple 02 · Boucle', path: 'M22 112 C53 99 50 78 84 77 S109 35 158 36 S193 51 246 38 S297 64 280 92 S220 114 171 102 S93 104 67 114 Q37 124 22 112', end: [22, 112] },
] as const

export function imageUrl(file: string, width: number) {
  return `/.netlify/images?url=/img/${file}.webp&w=${width}&fm=webp`
}
