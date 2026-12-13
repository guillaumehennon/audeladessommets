import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { sections } from "@/lib/roadbook";
import SiteBrand from "@/components/SiteBrand";
import SiteIcon from "@/components/SiteIcon";

export default function SiteHeader({ isHome = false }: { isHome?: boolean }) {
  const [menuOpen, setMenuOpen] = useState(false);

  function sectionHref(anchor: string) {
    return isHome ? `#${anchor}` : `/#${anchor}`;
  }

  return (
    <header className="site-header" role="banner">
      <div className="frame header-inner">
        <SiteBrand />

        <button
          type="button"
          className="menu-toggle"
          aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
          aria-expanded={menuOpen}
          aria-controls="navigation"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <SiteIcon name={menuOpen ? "close" : "menu"} />
        </button>

        <nav
          className={`navigation${menuOpen ? " is-open" : ""}`}
          id="navigation"
          aria-label="Navigation principale"
        >
          {sections
            .map(([anchor, label]) => (
              <a
                key={anchor}
                href={sectionHref(anchor)}
                onClick={() => setMenuOpen(false)}
              >
                {label}
              </a>
            ))
            .slice(0, 1)}

          <Link to="/carnets" onClick={() => setMenuOpen(false)}>
            Les carnets
          </Link>

          {sections.slice(1).map(([anchor, label]) => (
            <a
              key={anchor}
              href={sectionHref(anchor)}
              onClick={() => setMenuOpen(false)}
            >
              {label}
            </a>
          ))}

          <a
            className="nav-contact"
            href={sectionHref("contact")}
            onClick={() => setMenuOpen(false)}
          >
            Contact
            <SiteIcon name="arrow" />
          </a>
        </nav>
      </div>
    </header>
  );
}
