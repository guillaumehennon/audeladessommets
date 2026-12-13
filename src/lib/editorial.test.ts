import { describe, expect, it } from 'vitest'
import { publishedPosts, featuredPost } from './blog'

const posts = [
  {
    slug: 'old',
    date: '2025-01-01',
    categories: ['Montagne'],
    featured: true,
  },
  {
    slug: 'recent',
    date: '2025-03-01',
    categories: ['Montagne'],
    featured: true,
  },
  {
    slug: 'draft',
    date: '2025-04-01',
    categories: ['Van life'],
    draft: true,
    featured: true,
  },
  {
    slug: 'normal',
    date: '2025-02-01',
    categories: ['Photographie'],
  },
]

describe('editorial publication', () => {
  it('excludes draft articles', () => {
    expect(publishedPosts(posts).map((post) => post.slug)).toEqual([
      'recent',
      'normal',
      'old',
    ])
  })

  it('selects the newest published featured article', () => {
    expect(featuredPost(posts)?.slug).toBe('recent')
  })

  it('never features a draft article', () => {
    expect(featuredPost([posts[2]])).toBeUndefined()
  })

  it('returns no featured article when none is selected', () => {
    expect(featuredPost([posts[3]])).toBeUndefined()
  })

  it('handles an empty collection', () => {
    expect(publishedPosts([])).toEqual([])
    expect(featuredPost([])).toBeUndefined()
  })
})
