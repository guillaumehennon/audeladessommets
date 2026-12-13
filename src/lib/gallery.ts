export const galleryCategories = [
  "Toutes",
  "Montagne",
  "Faune",
  "Flore",
  "Architecture",
  "Ambiances",
] as const;

export type GalleryCategory = (typeof galleryCategories)[number];

export type GalleryPhoto = {
  id: string;
  src: string;
  title: string;
  alt: string;
  category: Exclude<GalleryCategory, "Toutes">;
  width: number;
  height: number;
};

export const galleryPhotos: GalleryPhoto[] = [
  {
    id: "pb040049",
    src: "/img/gallery/montagne/foret-montagne-brume-matinale.webp",
    title: "La forêt suspendue",
    alt: "Forêt de montagne et conifères enveloppés dans une brume matinale",
    category: "Montagne",
    width: 2560,
    height: 1920,
  },
  {
    id: "pb040150",
    src: "/img/gallery/faune/jeune-bouquetin-montagne.webp",
    title: "Rencontre sauvage",
    alt: "Jeune bouquetin dans un environnement rocheux de montagne partiellement enneigé",
    category: "Faune",
    width: 1920,
    height: 2560,
  },
  {
    id: "pa280396",
    src: "/img/gallery/architecture/clocher-patrimoine-alpin-automne.webp",
    title: "Patrimoine alpin",
    alt: "Clocher et toiture en ardoise entourés d’arbres aux couleurs automnales",
    category: "Architecture",
    width: 2560,
    height: 1920,
  },
  {
    id: "pa240113",
    src: "/img/gallery/flore/fleur-jaune-paroi-rocheuse.webp",
    title: "Fragile résilience",
    alt: "Fleur jaune solitaire se détachant sur une paroi rocheuse",
    category: "Flore",
    width: 2560,
    height: 1920,
  },
  {
    id: "automne-randonnee-couleur",
    src: "/img/gallery/ambiances/automne-randonnee-couleur.webp",
    title: "Les couleurs de l’automne",
    alt: "Paysage alpin aux couleurs automnales avec végétation rougeoyante et sommets montagneux",
    category: "Ambiances",
    width: 1920,
    height: 2560,
  },
];
