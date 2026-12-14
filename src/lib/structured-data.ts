/* ==================================================
   AU-DELÀ DES SOMMETS
   Données structurées Schema.org / JSON-LD
   ================================================== */

import { siteName, siteDescription, siteLanguage, siteAuthor, siteSocialLinks } from '@/lib/site'

import { absoluteUrl, canonicalUrl, postUrl } from '@/lib/seo'

// Identifiants sémantiques
const websiteId = `${canonicalUrl('/')}#website`
const authorId = `${canonicalUrl('/')}#author`

// Structure minimale d'un article
type StructuredPost = {
  slug: string
  title: string
  summary: string
  date: string
  updated?: string
  categories: readonly string[]
  image?: string
}

// Identification de l'auteur
export function personSchema() {
  return {
    '@type': 'Person',
    '@id': authorId,
    name: siteAuthor,
    url: canonicalUrl('/'),
    sameAs: siteSocialLinks.map((social) => social.url),
  }
}

// Identification du site
export function websiteSchema() {
  return {
    '@type': 'WebSite',
    '@id': websiteId,
    name: siteName,
    url: canonicalUrl('/'),
    description: siteDescription,
    inLanguage: siteLanguage,
    publisher: {
      '@id': authorId,
    },
  }
}

// Données structurées de la page d'accueil
export function homeStructuredData() {
  return {
    '@context': 'https://schema.org',

    '@graph': [
      personSchema(),
      websiteSchema(),

      {
        '@type': 'WebPage',
        '@id': `${canonicalUrl('/')}#webpage`,
        url: canonicalUrl('/'),
        name: siteName,
        description: siteDescription,
        inLanguage: siteLanguage,
        isPartOf: {
          '@id': websiteId,
        },
        about: {
          '@id': authorId,
        },
      },
    ],
  }
}

// Données structurées de la page Les carnets
export function carnetsStructuredData(description: string) {
  const url = canonicalUrl('/carnets')

  return {
    '@context': 'https://schema.org',

    '@graph': [
      personSchema(),
      websiteSchema(),

      {
        '@type': 'CollectionPage',
        '@id': `${url}#webpage`,
        url,
        name: 'Les carnets',
        description,
        inLanguage: siteLanguage,

        isPartOf: {
          '@id': websiteId,
        },

        author: {
          '@id': authorId,
        },

        breadcrumb: {
          '@id': `${url}#breadcrumb`,
        },
      },

      {
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumb`,

        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Accueil',
            item: canonicalUrl('/'),
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Les carnets',
            item: url,
          },
        ],
      },
    ],
  }
}
// Données structurées de la bibliothèque GPX
export function itinerairesStructuredData(description: string) {
  const url = canonicalUrl('/itineraires')

  return {
    '@context': 'https://schema.org',

    '@graph': [
      personSchema(),
      websiteSchema(),

      {
        '@type': 'CollectionPage',
        '@id': `${url}#webpage`,
        url,
        name: 'Les itinéraires',
        description,
        inLanguage: siteLanguage,

        isPartOf: {
          '@id': websiteId,
        },

        author: {
          '@id': authorId,
        },

        breadcrumb: {
          '@id': `${url}#breadcrumb`,
        },
      },

      {
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumb`,

        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Accueil',
            item: canonicalUrl('/'),
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Les itinéraires',
            item: url,
          },
        ],
      },
    ],
  }
}

// Données structurées d'un article
export function postStructuredData(post: StructuredPost) {
  const url = postUrl(post.slug)

  return {
    '@context': 'https://schema.org',

    '@graph': [
      personSchema(),
      websiteSchema(),

      {
        '@type': 'BlogPosting',
        '@id': `${url}#article`,
        url,
        headline: post.title,
        description: post.summary,
        datePublished: post.date,
        dateModified: post.updated ?? post.date,
        inLanguage: siteLanguage,

        author: {
          '@id': authorId,
        },

        publisher: {
          '@id': authorId,
        },

        isPartOf: {
          '@id': websiteId,
        },

        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': url,
        },

        ...(post.categories.length > 0
          ? { articleSection: post.categories }
          : {}),

        ...(post.image ? { image: absoluteUrl(post.image) } : {}),
      },

      {
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumb`,

        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Accueil',
            item: canonicalUrl('/'),
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Les carnets',
            item: canonicalUrl('/carnets'),
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: post.title,
            item: url,
          },
        ],
      },
    ],
  }
}
