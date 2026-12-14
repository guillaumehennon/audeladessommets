import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { sections } from "@/lib/roadbook";
import SiteBrand from "@/components/SiteBrand";
import SiteIcon from "@/components/SiteIcon";
import { siteSocialLinks } from "@/lib/site";

export default function SiteHeader({ isHome = false }: { isHome?: boolean }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuToggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuToggleRef.current?.focus();
      }
    }

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [menuOpen]);

  function sectionHref(anchor: string) {
    return isHome ? `#${anchor}` : `/#${anchor}`;
  }

  return (
    <header className="site-header" role="banner">
      <div className="frame header-inner">
        <SiteBrand />

        <button
          type="button"
          ref={menuToggleRef}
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

          {sections.slice(1).map(([anchor, label]) =>
            anchor === "traces" ? (
              <Link
                key={anchor}
                to="/itineraires"
                onClick={() => setMenuOpen(false)}
              >
                {label}
              </Link>
            ) : (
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

          <div className="header-socials" role="group" aria-label="Réseaux sociaux">
            {siteSocialLinks.map((social) => (
              <a
                key={social.name}
                href={social.url}
                className="header-social-link"
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Suivre Au-delà des sommets sur ${social.name} (nouvel onglet)`}
                title={social.name}
              >
                <SiteIcon name={social.icon} />
              </a>
            ))}
          </div>
        </nav>
      </div>
    </header>
  );
}
