/* ==================================================
   AU-DELÀ DES SOMMETS
   Configuration générale et référencement SEO
   ================================================== */

// Identité du site
export const siteName = "Au-delà des sommets";

export const siteTitle = "Au-delà des sommets | Randonnée, montagne et vanlife";

export const siteDescription =
  "Explorez la montagne autrement : randonnées, bivouacs, traces GPX, photographies, matériel outdoor et aventures en van aménagé.";

// Configuration linguistique
export const siteLanguage = "fr";
export const siteLocale = "fr_FR";

// Identité éditoriale
export const siteAuthor = "Guillaume Hennon";

// Adresses du site
export const siteUrl = "https://audeladessommets.com";

export const siteFutureUrl = "https://audeladessommets.com";

// Image de partage par défaut
export const siteSocialImage = {
  src: "/img/social/default-share.jpg",
  alt: "Sentier de randonnée aux couleurs automnales face aux sommets alpins",
  width: 1200,
  height: 630,
  type: "image/jpeg",
};

// Réseaux sociaux officiels
export const siteSocialLinks = [
  {
    name: "Instagram",
    icon: "instagram",
    url: "https://www.instagram.com/guillaume_audeladessommets/",
  },
  {
    name: "Facebook",
    icon: "facebook",
    url: "https://www.facebook.com/guillaume.hennon?locale=fr_FR",
  },
  {
    name: "YouTube",
    icon: "youtube",
    url: "https://www.youtube.com/@audeladessommets",
  },
] as const;
