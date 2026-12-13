/* ==================================================
   AU-DELÀ DES SOMMETS
   Utilitaires de partage des articles
   ================================================== */

import { postUrl } from './seo'

export function getArticleShareLinks(slug: string, title: string) {
  const url = postUrl(slug)

  const encodedUrl = encodeURIComponent(url)
  const encodedTitle = encodeURIComponent(title)
  const encodedMessage = encodeURIComponent(`${title}\n\n${url}`)

  return {
    url,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    whatsapp: `https://wa.me/?text=${encodedMessage}`,
    email: `mailto:?subject=${encodedTitle}&body=${encodedMessage}`,
  }
}
