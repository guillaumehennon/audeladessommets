import { describe, expect, it } from 'vitest'
import { relatedPosts } from './blog'

const current = {
  slug: 'tour-du-mont-blanc',
  date: '2026-12-01',
  categories: ['Randonnée', 'Matériel'],
}

const posts = [
  current,

  {
    slug: 'bivouac',
    date: '2026-11-01',
    categories: ['Randonnée', 'Matériel'],
  },

  {
    slug: 'randonnee-automne',
    date: '2026-12-03',
    categories: ['Randonnée'],
  },

  {
    slug: 'test-sac',
    date: '2026-12-02',
    categories: ['Matériel'],
  },

  {
    slug: 'sentiers-alpins',
    date: '2026-10-01',
    categories: ['Randonnée'],
  },

  {
    slug: 'amenagement-van',
    date: '2026-12-04',
    categories: ['Van life'],
  },

  {
    slug: 'article-brouillon',
    date: '2026-12-05',
    categories: ['Randonnée', 'Matériel'],
    draft: true,
  },
]

describe('related posts', () => {
  it('prioritizes shared categories over recency', () => {
    expect(relatedPosts(posts, current)[0].slug).toBe('bivouac')
  })

  it('prioritizes recent posts with equal relevance', () => {
    expect(relatedPosts(posts, current).map((post) => post.slug)).toEqual([
      'bivouac',
      'randonnee-automne',
      'test-sac',
    ])
  })

  it('returns a maximum of three posts', () => {
    expect(relatedPosts(posts, current)).toHaveLength(3)
  })

  it('excludes the current article', () => {
    expect(relatedPosts(posts, current).map((post) => post.slug)).not.toContain(
      current.slug,
    )
  })

  it('excludes draft articles', () => {
    expect(relatedPosts(posts, current).map((post) => post.slug)).not.toContain(
      'article-brouillon',
    )
  })

  it('excludes unrelated articles', () => {
    expect(relatedPosts(posts, current).map((post) => post.slug)).not.toContain(
      'amenagement-van',
    )
  })

  it('returns no suggestions without shared categories', () => {
    expect(
      relatedPosts(posts, {
        ...current,
        categories: ['Photographie'],
      }),
    ).toEqual([])
  })

  it('returns no suggestions for an empty collection', () => {
    expect(relatedPosts([], current)).toEqual([])
  })

  it('does not modify the original collection', () => {
    const original = posts.map((post) => post.slug)

    relatedPosts(posts, current)

    expect(posts.map((post) => post.slug)).toEqual(original)
  })
})
