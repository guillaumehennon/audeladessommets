import { afterEach, describe, expect, it, vi } from 'vitest'

import { renderArticleMarkdown, calculateReadingTime } from './post-content'
import { optimizeArticleImages } from './article-images'

// Registre fictif indépendant des photographies du site
vi.mock('./generated/image-manifest.json', () => ({
  default: {
    '/img/test/paysage.webp': {
      width: 2560,
      height: 1920,
    },
  },
}))

afterEach(() => {
  vi.unstubAllEnvs()
})

// ======================================================
// EDITORIAL 05 — Légendes photographiques
// ======================================================

describe('Légendes photographiques Markdown', () => {
  it('génère une figure pour une photographie avec légende', () => {
    const { html } = renderArticleMarkdown(
      '![Montagne](/img/photo.webp "Un matin en altitude")',
    )

    expect(html).toContain('<figure class="article-figure">')

    expect(html).toContain('<figcaption>Un matin en altitude</figcaption>')

    expect(html).toContain('</figure>')
  })

  it('conserve le texte alternatif de la photographie', () => {
    const { html } = renderArticleMarkdown(
      '![Massif du Mont-Blanc](/img/photo.webp "Lever du soleil")',
    )

    expect(html).toContain('alt="Massif du Mont-Blanc"')
  })

  it('conserve les photographies sans légende', () => {
    const { html } = renderArticleMarkdown('![Montagne](/img/photo.webp)')

    expect(html).toContain('<img')
    expect(html).not.toContain('<figure')
    expect(html).not.toContain('<figcaption')
  })

  it('ignore les légendes composées uniquement d espaces', () => {
    const { html } = renderArticleMarkdown('![Montagne](/img/photo.webp "   ")')

    expect(html).not.toContain('<figcaption')
  })

  it('génère des légendes indépendantes pour plusieurs images', () => {
    const { html } = renderArticleMarkdown(
      '![Montagne](/img/montagne.webp "La montagne")\n\n' +
        '![Forêt](/img/foret.webp "La forêt")',
    )

    expect(html.match(/<figcaption>/g)).toHaveLength(2)

    expect(html).toContain('<figcaption>La montagne</figcaption>')

    expect(html).toContain('<figcaption>La forêt</figcaption>')
  })

  it('conserve les images intégrées dans un paragraphe', () => {
    const { html } = renderArticleMarkdown(
      'Voici une photo ![Montagne](/img/photo.webp "Légende") dans le texte.',
    )

    expect(html).toContain('<img')
    expect(html).not.toContain('<figure')
  })

  it('accepte les photographies externes', () => {
    const { html } = renderArticleMarkdown(
      '![Montagne](https://example.com/photo.webp "Un sommet")',
    )

    expect(html).toContain('src="https://example.com/photo.webp"')

    expect(html).toContain('<figcaption>Un sommet</figcaption>')
  })

  it('conserve les caractères accentués', () => {
    const { html } = renderArticleMarkdown(
      `![Montagne](/img/photo.webp "L'été au cœur des vallées")`,
    )

    expect(html).toContain('été au cœur des vallées')
  })

  it('neutralise les balises HTML dans les légendes', () => {
    const { html } = renderArticleMarkdown(
      '![Montagne](/img/photo.webp "<script>alert(1)</script>")',
    )

    expect(html).not.toContain('<script>')
    expect(html).toContain('<figcaption>')
  })

  it('préserve les légendes pendant le traitement des images', () => {
    vi.stubEnv('DEV', true)

    const { html } = renderArticleMarkdown(
      '![Montagne](/img/test/paysage.webp "Un matin en altitude")',
    )

    const optimized = optimizeArticleImages(html)

    expect(optimized).not.toBe(html)
    expect(optimized).toContain('width="2560"')
    expect(optimized).toContain('height="1920"')
    expect(optimized).toContain('loading="lazy"')
    expect(optimized).toContain('decoding="async"')
    expect(optimized).toContain('<figure class="article-figure">')
    expect(optimized).toContain('<figcaption>Un matin en altitude</figcaption>')
  })

  it('préserve les ancres du sommaire', () => {
    const { html, headings } = renderArticleMarkdown(
      '## Le départ\n\n' +
        '![Montagne](/img/photo.webp "Un sommet")\n\n' +
        '## Le retour',
    )

    expect(headings).toHaveLength(2)
    expect(html).toContain('id="section-le-depart"')
    expect(html).toContain('id="section-le-retour"')
  })

  it('intègre les légendes dans le temps de lecture', () => {
    const { html } = renderArticleMarkdown(
      '![Montagne](/img/photo.webp "Un matin en altitude")',
    )

    const readingTime = calculateReadingTime(html)

    expect(readingTime.words).toBe(4)
    expect(readingTime.minutes).toBe(1)
  })
})

// ======================================================
// AUDIT 11.1.4 — Encodage et sécurité des légendes
// ======================================================

describe('Encodage et sécurité des légendes', () => {
  it('encode correctement une esperluette simple', () => {
    const { html } = renderArticleMarkdown(
      '![Montagne](/img/photo.webp "Randonnée & bivouac")',
    )

    expect(html).toContain('<figcaption>Randonnée &amp; bivouac</figcaption>')

    expect(html).not.toContain('&amp;amp;')
  })

  it('évite le double encodage des entités HTML', () => {
    const { html } = renderArticleMarkdown(
      '![Montagne](/img/photo.webp "Randonnée &amp; bivouac")',
    )

    expect(html).toContain('<figcaption>Randonnée &amp; bivouac</figcaption>')

    expect(html).not.toContain('&amp;amp;')
  })

  it('préserve les apostrophes', () => {
    const { html } = renderArticleMarkdown(
      `![Montagne](/img/photo.webp "Les couleurs de l'automne")`,
    )

    expect(html).toContain("<figcaption>Les couleurs de l'automne</figcaption>")
  })

  it('préserve les guillemets français', () => {
    const { html } = renderArticleMarkdown(
      '![Montagne](/img/photo.webp "Un paysage « hors du temps »")',
    )

    expect(html).toContain(
      '<figcaption>Un paysage « hors du temps »</figcaption>',
    )
  })

  it('préserve les guillemets droits', () => {
    const { html } = renderArticleMarkdown(
      `![Montagne](/img/photo.webp 'Une ambiance "sauvage"')`,
    )

    expect(html).toContain('<figcaption>Une ambiance "sauvage"</figcaption>')
  })

  it('encode les symboles de comparaison', () => {
    const { html } = renderArticleMarkdown(
      '![Montagne](/img/photo.webp "Altitude > 2 000 m")',
    )

    expect(html).toContain('<figcaption>Altitude &gt; 2 000 m</figcaption>')
  })

  it('affiche les balises dangereuses comme du texte', () => {
    const { html } = renderArticleMarkdown(
      '![Montagne](/img/photo.webp "<script>alert(1)</script>")',
    )

    expect(html).not.toContain('<script')

    expect(html).toContain(
      '<figcaption>&lt;script&gt;alert(1)&lt;/script&gt;</figcaption>',
    )
  })

  it('ne transforme pas une image cliquable en figure', () => {
    const { html } = renderArticleMarkdown(
      '[![Montagne](/img/photo.webp "Un sommet")](/carnets)',
    )

    expect(html).toContain('<img')
    expect(html).toContain('href="/carnets"')
    expect(html).not.toContain('<figcaption')
  })

  it('préserve la légende après optimisation CDN', () => {
    vi.stubEnv('DEV', false)

    const { html } = renderArticleMarkdown(
      '![Montagne](/img/test/paysage.webp "Randonnée & bivouac")',
    )

    const optimized = optimizeArticleImages(html)

    expect(optimized).toContain('/.netlify/images?')
    expect(optimized).toContain('srcset=')
    expect(optimized).toContain('loading="lazy"')

    expect(optimized).toContain(
      '<figcaption>Randonnée &amp; bivouac</figcaption>',
    )

    expect(optimized).not.toContain('&amp;amp;')
  })
})

describe('Entités HTML dans les légendes', () => {
  it('préserve les entités numériques décimales et hexadécimales', () => {
    const { html } = renderArticleMarkdown(
      '![Montagne](/img/photo.webp "Randonnée &#38; bivouac &#x26; nature")',
    )

    expect(html).toContain(
      '<figcaption>Randonnée &amp; bivouac &amp; nature</figcaption>',
    )
  })

  it('préserve les guillemets encodés', () => {
    const { html } = renderArticleMarkdown(
      '![Montagne](/img/photo.webp "Une ambiance &quot;sauvage&quot;")',
    )

    expect(html).toContain('<figcaption>Une ambiance "sauvage"</figcaption>')
  })

  it('maintient les balises encodées sous forme de texte', () => {
    const { html } = renderArticleMarkdown(
      '![Montagne](/img/photo.webp "&lt;script&gt;alert(1)&lt;/script&gt;")',
    )

    expect(html).not.toContain('<script')

    expect(html).toContain(
      '<figcaption>&lt;script&gt;alert(1)&lt;/script&gt;</figcaption>',
    )
  })
})
