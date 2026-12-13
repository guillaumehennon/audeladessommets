import { describe, expect, it } from 'vitest'

import { getArticleShareLinks } from './article-share'
import { postUrl } from './seo'
import { siteUrl } from './site'

describe('Partage des articles', () => {
  const slug = 'test-tour-du-mont-blanc'
  const title = 'Le Tour du Mont-Blanc, au cœur de l’automne'
  const links = getArticleShareLinks(slug, title)

  it('utilise l’URL canonique de l’article', () => {
    expect(links.url).toBe(postUrl(slug))
  })

  it('utilise le domaine configuré du site', () => {
    expect(new URL(links.url).origin).toBe(new URL(siteUrl).origin)
  })

  it('ne contient ni paramètres ni ancre', () => {
    const url = new URL(links.url)

    expect(url.search).toBe('')
    expect(url.hash).toBe('')
  })

  it('génère un lien Facebook valide', () => {
    const url = new URL(links.facebook)

    expect(url.origin).toBe('https://www.facebook.com')
    expect(url.pathname).toBe('/sharer/sharer.php')
  })

  it('transmet l’URL canonique à Facebook', () => {
    const url = new URL(links.facebook)

    expect(url.searchParams.get('u')).toBe(links.url)
  })

  it('génère un lien WhatsApp valide', () => {
    const url = new URL(links.whatsapp)

    expect(url.origin).toBe('https://wa.me')
  })

  it('transmet le titre et le lien à WhatsApp', () => {
    const url = new URL(links.whatsapp)

    expect(url.searchParams.get('text')).toBe(`${title}\n\n${links.url}`)
  })

  it('génère un lien email valide', () => {
    const url = new URL(links.email)

    expect(url.protocol).toBe('mailto:')
  })

  it('préremplit correctement l’objet de l’email', () => {
    const url = new URL(links.email)

    expect(url.searchParams.get('subject')).toBe(title)
  })

  it('préremplit correctement le corps de l’email', () => {
    const url = new URL(links.email)

    expect(url.searchParams.get('body')).toBe(`${title}\n\n${links.url}`)
  })

  it('préserve les accents et caractères spéciaux', () => {
    const specialTitle =
      'Randonnée & bivouac : été, neige, 100 % nature ? #Alpes'

    const result = getArticleShareLinks(slug, specialTitle)

    expect(new URL(result.whatsapp).searchParams.get('text')).toBe(
      `${specialTitle}\n\n${result.url}`,
    )

    expect(new URL(result.email).searchParams.get('subject')).toBe(specialTitle)
  })

  it('ne mélange pas les liens de différents articles', () => {
    const first = getArticleShareLinks('premier-article', 'Premier')
    const second = getArticleShareLinks('second-article', 'Second')

    expect(first.url).not.toBe(second.url)
    expect(first.facebook).not.toBe(second.facebook)
    expect(first.whatsapp).not.toBe(second.whatsapp)
    expect(first.email).not.toBe(second.email)
  })
})
