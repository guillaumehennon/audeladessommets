import { describe, expect, it } from 'vitest'

import {
  createHeadingId,
  createHeadingIdGenerator,
  shouldShowToc,
  renderArticleMarkdown,
} from './post-content'

import type { TocHeading } from './post-content'

describe('table of contents', () => {
  it('creates a normalized heading ID', () => {
    expect(createHeadingId('Préparer son itinérance')).toBe(
      'section-preparer-son-itinerance',
    )
  })

  it('removes special characters', () => {
    expect(createHeadingId('Matériel & équipement !')).toBe(
      'section-materiel-equipement',
    )
  })

  it('provides a fallback for empty IDs', () => {
    expect(createHeadingId('!!!')).toBe('section-titre')
  })

  it('creates unique IDs for duplicate headings', () => {
    const generate = createHeadingIdGenerator()

    expect(generate('Montagne')).toBe('section-montagne')

    expect(generate('Montagne')).toBe('section-montagne-2')

    expect(generate('Montagne')).toBe('section-montagne-3')
  })

  it('prevents collisions with numbered headings', () => {
    const generate = createHeadingIdGenerator()

    generate('Montagne')
    generate('Montagne')

    expect(generate('Montagne 2')).toBe('section-montagne-2-2')
  })

  it('hides the TOC for short articles', () => {
    const headings: TocHeading[] = [
      { id: 'a', title: 'Introduction', level: 2 },
      { id: 'b', title: 'Conclusion', level: 2 },
    ]

    expect(shouldShowToc(headings)).toBe(false)
  })

  it('shows the TOC with three H2 headings', () => {
    const headings: TocHeading[] = [
      { id: 'a', title: 'Introduction', level: 2 },
      { id: 'b', title: 'Itineraire', level: 2 },
      { id: 'c', title: 'Conclusion', level: 2 },
    ]

    expect(shouldShowToc(headings)).toBe(true)
  })

  it('does not count H3 headings in the threshold', () => {
    const headings: TocHeading[] = [
      { id: 'a', title: 'Introduction', level: 2 },
      { id: 'b', title: 'Materiel', level: 3 },
      { id: 'c', title: 'Equipement', level: 3 },
    ]

    expect(shouldShowToc(headings)).toBe(false)
  })
})
describe('article Markdown rendering', () => {
  it('generates heading anchors in HTML', () => {
    const result = renderArticleMarkdown('## Préparer son itinérance')

    expect(result.html).toContain('<h2 id="section-preparer-son-itinerance">')
  })

  it('extracts H2 and H3 headings', () => {
    const result = renderArticleMarkdown('## Montagne\n\n### Materiel')

    expect(result.headings).toEqual([
      {
        id: 'section-montagne',
        title: 'Montagne',
        level: 2,
      },
      {
        id: 'section-materiel',
        title: 'Materiel',
        level: 3,
      },
    ])
  })

  it('preserves formatted heading content', () => {
    const result = renderArticleMarkdown('## Préparer son **itinérance**')

    expect(result.headings[0].title).toBe('Préparer son itinérance')

    expect(result.html).toContain('<strong>itinérance</strong>')
  })

  it('handles duplicate headings', () => {
    const result = renderArticleMarkdown('## Montagne\n\n## Montagne')

    expect(result.headings.map((h) => h.id)).toEqual([
      'section-montagne',
      'section-montagne-2',
    ])
  })

  it('excludes H1 and H4 from the TOC', () => {
    const result = renderArticleMarkdown(
      '# Titre\n\n## Montagne\n\n#### Detail',
    )

    expect(result.headings).toHaveLength(1)
  })

  it('hides the TOC below three H2 headings', () => {
    const result = renderArticleMarkdown('## Montagne\n\n## Materiel')

    expect(result.showToc).toBe(false)
  })

  it('enables the TOC with three H2 headings', () => {
    const result = renderArticleMarkdown(
      '## Montagne\n\n## Materiel\n\n## Conclusion',
    )

    expect(result.showToc).toBe(true)
  })

  it('preserves HTML sanitization', () => {
    const result = renderArticleMarkdown(
      '## Montagne\n\n' +
        '<script>alert("test")</script>\n\n' +
        '<img src="photo.webp" onerror="alert(1)">',
    )

    expect(result.html).not.toContain('<script')
    expect(result.html).not.toContain('onerror')
  })

  it('handles HTML entities in headings', () => {
    const result = renderArticleMarkdown('## Matériel & équipement')

    expect(result.headings[0].title).toBe('Matériel & équipement')
  })
})
