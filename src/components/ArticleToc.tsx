import { useState } from "react"

type Heading = {
  id: string
  title: string
  level: 2 | 3
}

export default function ArticleToc({
  headings,
  show,
}: {
  headings: readonly Heading[]
  show: boolean
}) {
  const [isOpen, setIsOpen] = useState(false)

  if (!show || headings.length === 0) return null

  return (
    <nav className="article-toc" aria-labelledby="article-toc-title">
      <h2 id="article-toc-title">Au fil de cet article</h2>

      <button
        type="button"
        className="article-toc-toggle"
        aria-expanded={isOpen}
        aria-controls="article-toc-list"
        onClick={() => setIsOpen((open) => !open)}
      >
        <span>Au fil de cet article</span>
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      <ul
        id="article-toc-list"
        className={isOpen ? "is-open" : undefined}
      >
        {headings.map((heading) => (
          <li key={heading.id} className={`article-toc-level-${heading.level}`}>
            <a href={`#${heading.id}`} onClick={() => setIsOpen(false)}>
              {heading.title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
