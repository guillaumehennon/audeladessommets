import { getImageDimensions } from "./images";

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
  sponsored?: boolean
  partnership?: string
}

export type EquipmentGroup = {
  id: string
  title: string
  items: EquipmentItem[]
}

const equipmentCatalog: EquipmentGroup[] = [
  {
    "id": "sentiers",
    "title": "Sur les sentiers",
    "items": [
      {
        "id": "kajka-55",
        "name": "Sac à dos de trek",
        "family": "Portage",
        "brand": "Fjällräven",
        "model": "Kajka 55 L — M/L",
        "manufacturerUrl": "https://www.fjallraven.com/fr/fr-fr/sacs-et-equipement/sacs-a-dos-et-sacs/sacs-a-dos-de-randonnee/?Famille+de+produits=Singi"
      },
      {
        "id": "adv-skin-12",
        "name": "Sac de trail",
        "family": "Portage",
        "brand": "Salomon",
        "model": "ADV Skin 12 L",
        "manufacturerUrl": "https://www.salomon.com/fr-fr/product/adv-skin-12-lc13267/LC2464300"
      },
      {
        "id": "dry-bags",
        "name": "Sacs étanches",
        "family": "Portage",
        "brand": "Sea to Summit",
        "model": "Dry Bags",
        "description": "35 L, 13 L, 5 L et 4 L.",
        "manufacturerUrl": "https://seatosummit.eu/fr-fr/collections/dry-bags"
      },
      {
        "id": "batons-jacquet",
        "name": "Bâton de randonnée",
        "family": "Progression",
        "brand": "D+ Outdoor",
        "model": "Jacquet"
      },
      {
        "id": "evotrail",
        "name": "Bâtons de trail",
        "family": "Progression",
        "brand": "Leki",
        "model": "Evotrail FX.ONE",
        "manufacturerUrl": "https://www.leki.com/be/fr/Sports/Trailrunning"
      },
      {
        "id": "urban-bottle",
        "name": "Gourde",
        "family": "Hydratation",
        "brand": "24 Bottle",
        "model": "Urban Bottle 1000 ml",
        "manufacturerUrl": "https://24bottles.com/fr/collections/urban-bottle"
      },
      {
        "id": "flasques-salomon",
        "name": "Flasques souples",
        "family": "Hydratation",
        "brand": "Salomon",
        "description": "2 x 500 ml.",
        "manufacturerUrl": "https://www.salomon.com/fr-fr"
      },
      {
        "id": "evole",
        "name": "Doudoune",
        "family": "Vêtements",
        "brand": "Millet",
        "model": "Evole",
        "manufacturerUrl": "https://www.millet.com/fr_fr/"
      },
      {
        "id": "seneca",
        "name": "Veste imperméable",
        "family": "Vêtements",
        "brand": "Millet",
        "model": "Seneca",
        "manufacturerUrl": "https://www.millet.com/fr_fr/"
      },
      {
        "id": "veste-salomon",
        "name": "Veste légère à capuche",
        "family": "Vêtements",
        "brand": "Salomon",
        "manufacturerUrl": "https://www.salomon.com/fr-fr"
      },
      {
        "id": "r1-fleece",
        "name": "Polaire légère",
        "family": "Vêtements",
        "brand": "Patagonia",
        "model": "R1 Fleece Jacket",
        "manufacturerUrl": "https://eu.patagonia.com/fr/fr/home/"
      },
      {
        "id": "brooks-distance",
        "name": "T-shirt",
        "family": "Vêtements",
        "brand": "Brooks",
        "model": "Distance",
        "manufacturerUrl": "https://www.brooksrunning.com/fr_fr/"
      },
      {
        "id": "cool-sun-hoody",
        "name": "Hoodie",
        "family": "Vêtements",
        "brand": "Patagonia",
        "model": "Cool Sun Hoody",
        "manufacturerUrl": "https://eu.patagonia.com/fr/fr/home/"
      },
      {
        "id": "tshirts-salomon",
        "name": "T-shirts techniques",
        "family": "Vêtements",
        "brand": "Salomon",
        "description": "Manches longues pour le trail et le trek.",
        "manufacturerUrl": "https://www.salomon.com/fr-fr"
      },
      {
        "id": "venga-rock",
        "name": "Pantalon et short",
        "family": "Vêtements",
        "brand": "Patagonia",
        "model": "Venga Rock",
        "manufacturerUrl": "https://eu.patagonia.com/fr/fr/home/"
      },
      {
        "id": "free-wall",
        "name": "Pantalon",
        "family": "Vêtements",
        "brand": "Patagonia",
        "model": "Free Wall",
        "manufacturerUrl": "https://eu.patagonia.com/fr/fr/home/"
      },
      {
        "id": "pantalon-millet",
        "name": "Pantalon de trek",
        "family": "Vêtements",
        "brand": "Millet",
        "manufacturerUrl": "https://www.millet.com/fr_fr/"
      },
      {
        "id": "short-asics",
        "name": "Short de running",
        "family": "Vêtements",
        "brand": "Asics",
        "manufacturerUrl": "https://www.asics.com/fr/fr-fr/"
      },
      {
        "id": "gants-salomon",
        "name": "Gants légers",
        "family": "Accessoires",
        "brand": "Salomon",
        "manufacturerUrl": "https://www.salomon.com/fr-fr"
      },
      {
        "id": "gants-leki",
        "name": "Gants de trail",
        "family": "Accessoires",
        "brand": "Leki",
        "model": "Ultra Trail",
        "manufacturerUrl": "https://www.leki.com/be/fr/Sports/Trailrunning"
      },
      {
        "id": "bonnet-buff",
        "name": "Bonnet",
        "family": "Accessoires",
        "brand": "Buff",
        "model": "Thermonest Beanie",
        "manufacturerUrl": "https://www.buff.com/fr_eur/activities/hiking-collection.html"
      },
      {
        "id": "cache-cou-buff",
        "name": "Cache-cou",
        "family": "Accessoires",
        "brand": "Buff",
        "manufacturerUrl": "https://www.buff.com/fr_eur/activities/hiking-collection.html"
      },
      {
        "id": "casquette-tnf",
        "name": "Casquette",
        "family": "Accessoires",
        "brand": "The North Face",
        "model": "Climb",
        "manufacturerUrl": "https://www.thenorthface.fr/"
      },
      {
        "id": "super-trident",
        "name": "Chaussures de randonnée",
        "family": "Chaussures",
        "brand": "Millet",
        "model": "Super Trident Gore-Tex",
        "manufacturerUrl": "https://www.millet.com/fr_fr/"
      },
      {
        "id": "ghost-trail",
        "name": "Chaussures de trail",
        "family": "Chaussures",
        "brand": "Brooks",
        "model": "Ghost Trail",
        "manufacturerUrl": "https://www.brooksrunning.com/fr_fr/homme/chaussures-de-trail/ghost-trail/1104751D086.085.html"
      },
      {
        "id": "suunto-vertical-2",
        "name": "Montre GPS",
        "family": "Orientation",
        "brand": "Suunto",
        "model": "Vertical 2",
        "manufacturerUrl": "https://www.suunto.com/fr-fr/Produits/Montres-de-sport/suunto-vertical-2/suunto-vertical-2-all-black/"
      },
      {
        "id": "secours-mckinley",
        "name": "Trousse de premiers secours",
        "family": "Sécurité",
        "brand": "McKinley",
        "manufacturerUrl": "https://www.intersport.fr/"
      }
    ]
  },
  {
    "id": "gravel-bikepacking",
    "title": "Gravel & Bikepacking",
    "items": [
      {
        "id": "massacan-paoletta",
        "name": "Cadre gravel",
        "family": "Vélo et composants",
        "brand": "Massacan",
        "model": "Paoletta",
        "description": "Aluminium, taille L.",
        "manufacturerUrl": "https://www.massacan.cc/products/velo-gravel-massacan-paoletta"
      },
      {
        "id": "shimano-grx",
        "name": "Transmission",
        "family": "Vélo et composants",
        "brand": "Shimano",
        "model": "GRX",
        "description": "40 dents, 1 × 12 vitesses.",
        "manufacturerUrl": "https://bike.shimano.com/"
      },
      {
        "id": "freins-grx",
        "name": "Freins",
        "family": "Vélo et composants",
        "brand": "Shimano",
        "model": "BR-RX400 / GRX 610",
        "manufacturerUrl": "https://bike.shimano.com/"
      },
      {
        "id": "ursus-pura",
        "name": "Jantes",
        "family": "Vélo et composants",
        "brand": "Ursus",
        "model": "Pura G25",
        "manufacturerUrl": "https://www.ursus.it/"
      },
      {
        "id": "hutchinson-touareg",
        "name": "Pneus tubeless",
        "family": "Vélo et composants",
        "brand": "Hutchinson",
        "model": "Touareg 45-622",
        "manufacturerUrl": "https://cycling.hutchinson.com/"
      },
      {
        "id": "pedales-van-rysel",
        "name": "Pédales",
        "family": "Vélo et composants",
        "brand": "Van Rysel",
        "description": "Plates, semi-automatiques.",
        "manufacturerUrl": "https://www.decathlon.fr/"
      },
      {
        "id": "ritchey-tige",
        "name": "Tige de selle",
        "family": "Vélo et composants",
        "brand": "Ritchey",
        "model": "RL1",
        "manufacturerUrl": "https://ritcheylogic.com/"
      },
      {
        "id": "ritchey-guidon",
        "name": "Guidon",
        "family": "Vélo et composants",
        "brand": "Ritchey",
        "model": "RL1 Baquiano",
        "manufacturerUrl": "https://ritcheylogic.com/"
      },
      {
        "id": "selle-italia",
        "name": "Selle",
        "family": "Vélo et composants",
        "brand": "Selle Italia",
        "manufacturerUrl": "https://www.selleitalia.com/"
      },
      {
        "id": "neatt",
        "name": "Porte-bidons",
        "family": "Vélo et composants",
        "brand": "Neatt",
        "model": "Carbon Composite",
        "description": "Deux porte-bidons."
      },
      {
        "id": "lezyne-fusion",
        "name": "Éclairage avant",
        "family": "Sécurité",
        "brand": "Lezyne",
        "model": "Fusion 500+",
        "manufacturerUrl": "https://ride.lezyne.com/"
      },
      {
        "id": "lezyne-ktv",
        "name": "Éclairage arrière",
        "family": "Sécurité",
        "brand": "Lezyne",
        "model": "KTV Pro 150+",
        "manufacturerUrl": "https://ride.lezyne.com/"
      },
      {
        "id": "abus",
        "name": "Antivol",
        "family": "Sécurité",
        "brand": "Abus",
        "model": "D-58292",
        "description": "Avec câble et cadenas.",
        "manufacturerUrl": "https://www.abus.com/fr"
      },
      {
        "id": "casque-roadr",
        "name": "Casque",
        "family": "Sécurité",
        "brand": "Van Rysel",
        "model": "Roadr 500",
        "manufacturerUrl": "https://www.decathlon.fr/"
      },
      {
        "id": "lunettes-roadr",
        "name": "Lunettes",
        "family": "Sécurité",
        "brand": "Van Rysel",
        "model": "Roadr 900",
        "manufacturerUrl": "https://www.decathlon.fr/"
      },
      {
        "id": "restrap-holster",
        "name": "Sacoche avant",
        "family": "Bagagerie",
        "brand": "Restrap",
        "model": "Holster Bar Bag Plus 18 L",
        "manufacturerUrl": "https://restrap.com/"
      },
      {
        "id": "restrap-switch",
        "name": "Sacoche arrière",
        "family": "Bagagerie",
        "brand": "Restrap",
        "model": "Switch Top Bag 15 L",
        "manufacturerUrl": "https://restrap.com/"
      },
      {
        "id": "lanshan-1",
        "name": "Tente de bikepacking",
        "family": "Bivouac",
        "brand": "3FUL Gear",
        "model": "Lanshan 1",
        "manufacturerUrl": "https://3fulgear.com/"
      },
      {
        "id": "camelbak-podium",
        "name": "Bidon",
        "family": "Hydratation",
        "brand": "Camelbak",
        "model": "Podium Chill 710 ml",
        "manufacturerUrl": "https://www.camelbak.com/"
      },
      {
        "id": "castelli-entrata",
        "name": "Cuissard court",
        "family": "Vêtements",
        "brand": "Castelli",
        "model": "Entrata",
        "manufacturerUrl": "https://www.castelli-cycling.com/"
      },
      {
        "id": "ef-pro-rs",
        "name": "Maillot de cyclisme",
        "family": "Vêtements",
        "brand": "EF Pro",
        "model": "RS Jersey"
      },
      {
        "id": "castelli-arenberg",
        "name": "Gants de cyclisme",
        "family": "Vêtements",
        "brand": "Castelli",
        "model": "Arenberg Gel",
        "manufacturerUrl": "https://www.castelli-cycling.com/"
      },
      {
        "id": "gerber-suspension",
        "name": "Pince multifonction",
        "family": "Entretien et réparation",
        "brand": "Gerber",
        "model": "Suspension",
        "manufacturerUrl": "https://www.gerbergear.com/"
      },
      {
        "id": "topeak-racerocket",
        "name": "Pompe",
        "family": "Entretien et réparation",
        "brand": "Topeak",
        "model": "Racerocket Mini",
        "manufacturerUrl": "https://www.topeak.com/"
      },
      {
        "id": "canyon-demonte-pneus",
        "name": "Démonte-pneus",
        "family": "Entretien et réparation",
        "brand": "Canyon",
        "manufacturerUrl": "https://www.canyon.com/fr-fr/"
      },
      {
        "id": "lezyne-tubeless",
        "name": "Kit de réparation tubeless",
        "family": "Entretien et réparation",
        "brand": "Lezyne",
        "model": "Tubeless Insert Kit + Patch",
        "manufacturerUrl": "https://ride.lezyne.com/"
      },
      {
        "id": "cles-allen",
        "name": "Clés Allen",
        "family": "Entretien et réparation"
      },
      {
        "id": "muc-off",
        "name": "Lubrifiant",
        "family": "Entretien et réparation",
        "brand": "Muc-Off",
        "model": "All Weather",
        "manufacturerUrl": "https://muc-off.com/"
      }
    ]
  },
  {
    "id": "photo-video",
    "title": "Photo et vidéo",
    "items": [
      {
        "id": "om-system-om3",
        "name": "Boîtier photographique",
        "family": "Prise de vue",
        "brand": "OM System",
        "model": "OM-3",
        "manufacturerUrl": "https://explore.omsystem.com/fr/fr/"
      },
      {
        "id": "mzuiko-100-400",
        "name": "Téléobjectif",
        "family": "Optiques",
        "brand": "OM System",
        "model": "M.Zuiko Digital ED 100-400mm F5.0-6.3 IS II",
        "manufacturerUrl": "https://explore.omsystem.com/fr/fr/"
      },
      {
        "id": "mzuiko-12-45",
        "name": "Objectif",
        "family": "Optiques",
        "brand": "OM System",
        "model": "M.Zuiko ED 12-45mm F4.0",
        "manufacturerUrl": "https://explore.omsystem.com/fr/fr/"
      },
      {
        "id": "cotton-skout",
        "name": "Harnais photo",
        "family": "Portage",
        "brand": "Cotton",
        "model": "Skout G2",
        "description": "Gris.",
        "manufacturerUrl": "https://www.cottoncarrier.com/"
      },
      {
        "id": "gopro-mission",
        "name": "Caméra embarquée",
        "family": "Prise de vue",
        "brand": "GoPro",
        "model": "MISSION 1 PRO",
        "manufacturerUrl": "https://gopro.com/fr/fr/shop/learn-cameras/mission-1"
      },
      {
        "id": "gopro-perche",
        "name": "Perche télescopique",
        "family": "Accessoires",
        "brand": "GoPro",
        "description": "1,2 m avec télécommande étanche.",
        "manufacturerUrl": "https://gopro.com/fr/fr/"
      },
      {
        "id": "gopro-micro",
        "name": "Microphone sans fil",
        "family": "Audio",
        "brand": "GoPro",
        "manufacturerUrl": "https://gopro.com/fr/fr/"
      },
      {
        "id": "iphone-16",
        "name": "Smartphone",
        "family": "Prise de vue",
        "brand": "Apple",
        "model": "iPhone 16 Pro Max 256 Go",
        "manufacturerUrl": "https://www.apple.com/fr/"
      },
      {
        "id": "ugreen",
        "name": "Batterie externe",
        "family": "Autonomie",
        "brand": "Ugreen",
        "model": "67 W - 20 000 mAh",
        "manufacturerUrl": "https://www.ugreen.com/"
      },
      {
        "id": "joby-gorillapod",
        "name": "Trépied flexible",
        "family": "Stabilisation",
        "brand": "Joby",
        "model": "GorillaPod",
        "manufacturerUrl": "https://joby.com/fr-fr/"
      },
      {
        "id": "kf-concept",
        "name": "Trépied carbone",
        "family": "Stabilisation",
        "brand": "K&F Concept",
        "model": "Rotule BH-36",
        "manufacturerUrl": "https://www.kentfaith.fr/"
      }
    ]
  },
  {
    "id": "van-life",
    "title": "Van life",
    "items": [
      {
        "id": "eclairage",
        "name": "Éclairage rechargeable",
        "family": "Énergie"
      },
      {
        "id": "reserve-eau",
        "name": "Réserve d’eau potable",
        "family": "Eau et autonomie"
      },
      {
        "id": "literie",
        "name": "Literie modulable",
        "family": "Confort"
      }
    ]
  },
  {
    "id": "montagne",
    "title": "En montagne",
    "items": [
      {
        "id": "millet-ubic",
        "name": "Sac à dos d’alpinisme",
        "family": "Portage",
        "brand": "Millet",
        "model": "Ubic 30 L",
        "manufacturerUrl": "https://www.millet.com/fr_fr/"
      },
      {
        "id": "tente-copper-spur-ul2",
        "name": "Tente de trekking",
        "family": "Bivouac et couchage",
        "brand": "Big Agnes",
        "model": "Copper Spur UL2",
        "description": "Une tente deux places pour les itinérances en autonomie.",
        "experience": "Utilisée lors de mon Tour du Mont-Blanc en octobre 2026.",
        "image": {
          "src": "/img/equipment/montagne/copper-spur-ul2.webp",
          "alt": "Tente de trekking Big Agnes Copper Spur UL2",
          "width": 768,
          "height": 1024
        },
        "manufacturerUrl": "https://www.bigagnes.com/"
      },
      {
        "id": "matelas-ultralight",
        "name": "Matelas de sol",
        "family": "Bivouac et couchage",
        "brand": "Sea to Summit",
        "model": "UltraLight XR — Large, Arrowwood",
        "manufacturerUrl": "https://seatosummit.eu/fr-fr/products/ultralight-xr-insulated-air-sleeping-pad"
      },
      {
        "id": "millet-sulens",
        "name": "Sac de couchage été",
        "family": "Bivouac et couchage",
        "brand": "Millet",
        "model": "Sulens 10°W",
        "manufacturerUrl": "https://www.millet.com/fr_fr/"
      },
      {
        "id": "millet-baikal",
        "name": "Sac de couchage automne et hiver",
        "family": "Bivouac et couchage",
        "brand": "Millet",
        "model": "Baikal 1100 REG",
        "manufacturerUrl": "https://www.millet.com/fr_fr/"
      },
      {
        "id": "cocoon",
        "name": "Oreiller",
        "family": "Bivouac et couchage",
        "brand": "Cocoon",
        "model": "Air-Core Pillow Microlight",
        "manufacturerUrl": "https://www.cocoon.at/"
      },
      {
        "id": "petzl-actik",
        "name": "Lampe frontale",
        "family": "Éclairage",
        "brand": "Petzl",
        "model": "Actik Core",
        "manufacturerUrl": "https://www.petzl.com/FR/fr/Sport"
      },
      {
        "id": "elementerre-flam",
        "name": "Réchaud",
        "family": "Cuisine",
        "brand": "Elementerre",
        "model": "Flam",
        "manufacturerUrl": "https://www.elementerre.fr/"
      },
      {
        "id": "primus-power-gas",
        "name": "Cartouche de gaz",
        "family": "Cuisine",
        "brand": "Primus",
        "model": "Power Gas 230 g",
        "manufacturerUrl": "https://primusequipment.com/"
      },
      {
        "id": "primus-litech",
        "name": "Popote",
        "family": "Cuisine",
        "brand": "Primus",
        "model": "Litech Trek Kettle",
        "manufacturerUrl": "https://primusequipment.com/"
      },
      {
        "id": "detour-stainless",
        "name": "Tasse pliable",
        "family": "Cuisine",
        "brand": "Sea to Summit",
        "model": "Detour Stainless Steel Collapsible Mug",
        "manufacturerUrl": "https://seatosummit.eu/en-fr/products/detour-collapsible-mug"
      },
      {
        "id": "frontier-pour-over",
        "name": "Filtre à café",
        "family": "Cuisine",
        "brand": "Sea to Summit",
        "model": "Frontier Ultralight Collapsible Pour Over",
        "manufacturerUrl": "https://seatosummit.eu/fr-fr/"
      },
      {
        "id": "frontier-spork",
        "name": "Cuillère-fourchette",
        "family": "Cuisine",
        "brand": "Sea to Summit",
        "model": "Frontier Ultralight Long Handle Spork",
        "manufacturerUrl": "https://seatosummit.eu/fr-fr/"
      },
      {
        "id": "opinel",
        "name": "Couteau",
        "family": "Cuisine",
        "brand": "Opinel",
        "model": "Classique",
        "manufacturerUrl": "https://www.opinel.com/"
      },
      {
        "id": "serviette-sts",
        "name": "Serviette",
        "family": "Hygiène",
        "brand": "Sea to Summit",
        "model": "Pocket Moonlight",
        "manufacturerUrl": "https://seatosummit.eu/fr-fr/"
      },
      {
        "id": "osprey-daylite",
        "name": "Trousse de toilette",
        "family": "Hygiène",
        "brand": "Osprey",
        "model": "Daylite",
        "manufacturerUrl": "https://www.osprey.com/fr/"
      },
      {
        "id": "cape-pelerin",
        "name": "Cape de pluie",
        "family": "Protection",
        "brand": "Elementerre",
        "model": "Pèlerin",
        "manufacturerUrl": "https://www.elementerre.fr/"
      },
      {
        "id": "scarpa-ribelle",
        "name": "Chaussures d’alpinisme",
        "family": "Chaussures",
        "brand": "Scarpa",
        "model": "Ribelle Lite HD",
        "manufacturerUrl": "https://www.scarpa.com/"
      },
      {
        "id": "red-chili-spirit",
        "name": "Chaussons d’escalade",
        "family": "Chaussures",
        "brand": "Red Chili",
        "model": "Spirit",
        "manufacturerUrl": "https://redchiliclimbing.com/"
      }
    ]
  }
]


// ========================================
// ASSOCIATION AUTOMATIQUE DES PHOTOGRAPHIES
// ========================================

function resolveEquipmentImage(
  groupId: string,
  item: EquipmentItem,
): EquipmentImage | undefined {

  // Priorite aux photographies manuelles
  if (item.image) return item.image;

  const src = `/img/equipment/${groupId}/${item.id}.webp`;
  const dimensions = getImageDimensions(src);

  // Aucun visuel disponible dans le registre
  if (!dimensions) return undefined;

  const alt = [
    item.name,
    item.brand,
    item.model,
  ].filter(Boolean).join(" ");

  return {
    src,
    alt,
    width: dimensions.width,
    height: dimensions.height,
  };
}

export const equipmentGroups: EquipmentGroup[] =
  equipmentCatalog.map((group) => ({
    ...group,
    items: group.items.map((item) => ({
      ...item,
      image: resolveEquipmentImage(group.id, item),
    })),
  }));
