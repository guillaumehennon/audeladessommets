/* ==================================================
   AU-DELÀ DES SOMMETS
   Génération automatique du sitemap XML
   ================================================== */

import { canonicalUrl, postUrl } from '@/lib/seo'

type SitemapPost = {
  slug: string
  date: string
  updated?: string
  draft?: boolean
}

function escapeXml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

export function generateSitemap(posts: readonly SitemapPost[]) {
  const urls = new Map<string, string | undefined>()

  urls.set(canonicalUrl('/'), undefined)
  urls.set(canonicalUrl('/carnets'), undefined)
  urls.set(canonicalUrl('/itineraires'), undefined)

  for (const post of posts) {
    if (post.draft) continue

    urls.set(postUrl(post.slug), post.updated ?? post.date)
  }

  const entries = [...urls.entries()]
    .map(([url, lastmod]) => {
      const modification = lastmod
        ? `\n    <lastmod>${escapeXml(lastmod)}</lastmod>`
        : ''

      return `  <url>
    <loc>${escapeXml(url)}</loc>${modification}
  </url>`
    })
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>`
}
