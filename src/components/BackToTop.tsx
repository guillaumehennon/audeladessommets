import { useEffect, useState } from "react";
import SiteIcon from "@/components/SiteIcon";

// AU-DELA DES SOMMETS - Retour en haut de page

export default function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let frame = 0;

    function updateVisibility() {
      setVisible(window.scrollY > 600);
    }

    function scheduleUpdate() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(updateVisibility);
    }

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    updateVisibility();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scheduleUpdate);
    };
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      className="article-back-to-top"
      aria-label="Retour en haut de la page"
      onClick={() =>
        window.scrollTo({
          top: 0,
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "instant"
            : "smooth",
        })
      }
    >
      <SiteIcon name="up" />
    </button>
  );
}
