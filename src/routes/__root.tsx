import {
  HeadContent,
  Link,
  Scripts,
  createRootRoute,
} from "@tanstack/react-router";
import {
  siteName,
  siteTitle,
  siteDescription,
  siteLanguage,
  siteLocale,
  siteAuthor,
} from "@/lib/site";

import "../styles.css";

export const Route = createRootRoute({
  notFoundComponent: () => (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-4">Page introuvable</h1>
      <p className="mb-4">Cette page n’existe pas ou a changé d’adresse.</p>
      <Link to="/" className="underline">
        Revenir à l’accueil
      </Link>
    </div>
  ),

  head: () => ({
    links: [
      {
        rel: "icon",
        type: "image/svg+xml",
        href: "/boussole.svg",
      },
    ],
    meta: [
      {
        charSet: "utf-8",
      },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1",
      },

      // Référencement général
      {
        title: siteTitle,
      },
      {
        name: "description",
        content: siteDescription,
      },
      {
        name: "author",
        content: siteAuthor,
      },

      // Open Graph — Identité du site
      {
        property: "og:site_name",
        content: siteName,
      },
      {
        property: "og:locale",
        content: siteLocale,
      },
    ],
  }),

  shellComponent: RootDocument,
});

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang={siteLanguage}>
      <head>
        <HeadContent />
      </head>
      <body className="min-h-screen">
        <a href="#main-content" className="sr-only focus:not-sr-only">
          Aller au contenu
        </a>
        <main id="main-content" tabIndex={-1}>
          {children}
        </main>
        <Scripts />
      </body>
    </html>
  );
}
