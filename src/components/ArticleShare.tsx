import { useEffect, useState } from 'react'

import SiteIcon from '@/components/SiteIcon'
import { getArticleShareLinks } from '@/lib/article-share'

type ArticleShareProps = {
  slug: string
  title: string
}

export default function ArticleShare({ slug, title }: ArticleShareProps) {
  const links = getArticleShareLinks(slug, title)

  const [canShare, setCanShare] = useState(false)
  const [copied, setCopied] = useState(false)
  const [message, setMessage] = useState('')
  const [showManualCopy, setShowManualCopy] = useState(false)

  useEffect(() => {
    setCanShare(typeof navigator.share === 'function')
  }, [])

  useEffect(() => {
    if (!copied) return

    const timeout = window.setTimeout(() => {
      setCopied(false)
      setMessage('')
    }, 2500)

    return () => window.clearTimeout(timeout)
  }, [copied])

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(links.url)

      setCopied(true)
      setShowManualCopy(false)
      setMessage('Lien copié !')
    } catch {
      setShowManualCopy(true)
      setMessage('Copie manuellement le lien ci-dessous.')
    }
  }

  async function shareArticle() {
    try {
      await navigator.share({
        title,
        url: links.url,
      })
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        return
      }

      await copyLink()
    }
  }

  return (
    <section className="article-share" aria-label="Partager cet article">
      <p className="article-share-label">Partager cet article</p>

      <div className="article-share-actions">
        {canShare && (
          <button
            type="button"
            className="article-share-button"
            aria-label="Partager cet article"
            title="Partager cet article"
            onClick={shareArticle}
          >
            <SiteIcon name="share" />
          </button>
        )}

        <button
          type="button"
          className="article-share-button"
          aria-label="Copier le lien de l’article"
          title="Copier le lien"
          onClick={copyLink}
        >
          <SiteIcon name={copied ? 'check' : 'link'} />
        </button>

        <a
          className="article-share-button"
          href={links.facebook}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Partager sur Facebook (nouvel onglet)"
          title="Partager sur Facebook"
        >
          <SiteIcon name="facebook" />
        </a>

        <a
          className="article-share-button"
          href={links.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Partager sur WhatsApp (nouvel onglet)"
          title="Partager sur WhatsApp"
        >
          <SiteIcon name="whatsapp" />
        </a>

        <a
          className="article-share-button"
          href={links.email}
          aria-label="Partager par email"
          title="Partager par email"
        >
          <SiteIcon name="mail" />
        </a>

        <span className="article-share-status" role="status" aria-live="polite">
          {message}
        </span>
      </div>

      {showManualCopy && (
        <input
          className="article-share-url"
          type="text"
          aria-label="Lien de l’article à copier"
          value={links.url}
          readOnly
          onFocus={(event) => event.currentTarget.select()}
        />
      )}
    </section>
  )
}
