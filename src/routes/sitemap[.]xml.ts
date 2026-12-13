
import { createFileRoute } from '@tanstack/react-router'
import { allPosts } from 'content-collections'
import { generateSitemap } from '@/lib/sitemap'

export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: () => {
        return new Response(generateSitemap(allPosts), {
          headers: {
            'Content-Type': 'application/xml; charset=utf-8',
            'Cache-Control': 'public, max-age=3600',
          },
        })
      },
    },
  },
})
