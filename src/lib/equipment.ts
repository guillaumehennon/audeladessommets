
/* ========================================
   AU-DELÀ DES SOMMETS
   Catalogue des équipements et du matériel
   ======================================== */

export type EquipmentImage = {
  src: string
  alt: string
  width: number
  height: number
}

export type EquipmentItem = {
  id: string
  name: string
  family?: string
  brand?: string
  model?: string
  description?: string
  weight?: number
  experience?: string
  image?: EquipmentImage
  manufacturerUrl?: string
  affiliateUrl?: string
  articleUrl?: string
  videoUrl?: string
  partnership?: string
}

export type EquipmentGroup = {
  id: string
  title: string
  items: EquipmentItem[]
}

export const equipmentGroups: EquipmentGroup[] = [

  // ========================================
  // 01 — SUR LES SENTIERS
  // ========================================

  {
    id: 'sentiers',
    title: 'Sur les sentiers',
    items: [
      {
        id: 'sac-randonnee',
        name: 'Sac de randonnée',
        family: 'Portage',
        description:
          'Une poche accessible pour l’eau, la carte et la veste de pluie.',
      },
      {
        id: 'premiers-secours',
        name: 'Trousse de premiers secours',
        family: 'Sécurité',
        description:
          'À adapter à la durée de la sortie et à l’éloignement.',
      },
      {
        id: 'cartographie',
        name: 'Carte hors ligne',
        family: 'Orientation',
        description:
          'À télécharger avant le départ, avec une carte papier en secours.',
      },
    ],
  },

  // ========================================
  // 02 — PHOTO ET VIDÉO
  // ========================================

  {
    id: 'photo-video',
    title: 'Photo et vidéo',
    items: [
      {
        id: 'appareil-photo',
        name: 'Appareil photographique',
        family: 'Prise de vue',
        description:
          'Pour capturer les paysages et les rencontres animalières.',
      },
      {
        id: 'trepied',
        name: 'Trépied de voyage',
        family: 'Accessoires',
        description:
          'Pour les images à l’aube et les cadrages fixes.',
      },
      {
        id: 'batteries-photo',
        name: 'Batteries de rechange',
        family: 'Autonomie',
        description:
          'À recharger avant les longues journées loin du van.',
      },
    ],
  },

  // ========================================
  // 03 — VAN LIFE
  // ========================================

  {
    id: 'van-life',
    title: 'Van life',
    items: [
      {
        id: 'eclairage',
        name: 'Éclairage rechargeable',
        family: 'Énergie',
        description:
          'Pour cuisiner dehors, lire et trouver son chemin après la tombée du jour.',
      },
      {
        id: 'reserve-eau',
        name: 'Réserve d’eau potable',
        family: 'Eau et autonomie',
        description:
          'Un jerrican dédié, facile à remplir et à nettoyer.',
      },
      {
        id: 'literie',
        name: 'Literie modulable',
        family: 'Confort',
        description:
          'Des couches distinctes pour s’adapter aux nuits plus fraîches.',
      },
    ],
  },

  // ========================================
  // 04 — EN MONTAGNE
  // ========================================

  {
    id: 'montagne',
    title: 'En montagne',
    items: [
      
{
  id: 'tente-copper-spur-ul2',
  name: 'Tente de trekking',
  family: 'Bivouac et couchage',
  brand: 'Big Agnes',
  model: 'Copper Spur UL2',
  description:
    'Une tente deux places pour les itinérances en autonomie.',
  experience:
    'Utilisée lors de mon Tour du Mont-Blanc en octobre 2026.',
  image: {
    src: '/img/equipment/montagne/copper-spur-ul2.webp',
    alt: 'Tente de trekking Big Agnes Copper Spur UL2',
    width: 768,
    height: 1024,
  },
  manufacturerUrl: 'https://www.bigagnes.com/',
},


      {
        id: 'sac-couchage',
        name: 'Sac de couchage',
        family: 'Bivouac et couchage',
        description:
          'À adapter aux températures nocturnes et à la saison.',
      },
      {
        id: 'matelas-isolant',
        name: 'Matelas isolant',
        family: 'Bivouac et couchage',
        description:
          'Pour le confort et l’isolation thermique pendant les nuits en bivouac.',
      },
    ],
  },
]
