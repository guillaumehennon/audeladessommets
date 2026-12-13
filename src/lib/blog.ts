import { notFound } from '@tanstack/react-router'

type PostSummary = { slug: string; date: string; categories: string[] }

export function newestPosts<T extends PostSummary>(posts: readonly T[]) {
  return [...posts].sort(
    (a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug),
  )
}

export function getCategories(posts: readonly PostSummary[]) {
  return [...new Set(posts.flatMap((post) => post.categories))].sort((a, b) =>
    a.localeCompare(b),
  )
}

export function findPost<T extends PostSummary>(
  posts: readonly T[],
  slug: string,
) {
  const post = posts.find((post) => post.slug === slug)
  if (!post) throw notFound()
  return post
}

export function formatDate(date: string) {
  return new Intl.DateTimeFormat('fr-FR', {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(new Date(`${date}T00:00:00Z`))
}

type EditorialPost = PostSummary & {
  draft?: boolean
  featured?: boolean
}

export function publishedPosts<T extends EditorialPost>(posts: readonly T[]) {
  return newestPosts(posts.filter((post) => !post.draft))
}

export function featuredPost<T extends EditorialPost>(posts: readonly T[]) {
  return publishedPosts(posts).find((post) => post.featured)
}
// ======================================================
// EDITORIAL 04 — Articles associés
// ======================================================

export const MAX_RELATED_POSTS = 3

export function relatedPosts<T extends EditorialPost>(
  posts: readonly T[],
  currentPost: EditorialPost,
) {
  const currentCategories = new Set(currentPost.categories)

  return publishedPosts(posts)
    .filter((post) => post.slug !== currentPost.slug)

    .map((post) => ({
      post,
      score: [...new Set(post.categories)].filter((category) =>
        currentCategories.has(category),
      ).length,
    }))

    .filter(({ score }) => score > 0)

    .sort(
      (a, b) =>
        b.score - a.score ||
        b.post.date.localeCompare(a.post.date) ||
        a.post.slug.localeCompare(b.post.slug),
    )

    .slice(0, MAX_RELATED_POSTS)

    .map(({ post }) => post)
}
