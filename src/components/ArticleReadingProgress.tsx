import { useEffect, useState } from "react";
import BackToTop from "@/components/BackToTop";

// ======================================================
// AU-DELÀ DES SOMMETS
// EDITORIAL — Progression de lecture
// ======================================================

export default function ArticleReadingProgress() {
    const [progress, setProgress] = useState(0);

  useEffect(() => {
    const article = document.querySelector(".article-page");
    if (!article) return;

    let frame = 0;

    function updateProgress() {
      if (!article) return;

      const rect = article.getBoundingClientRect();
      const distance = rect.height - window.innerHeight;
      const value = distance > 0
        ? Math.min(100, Math.max(0, (-rect.top / distance) * 100))
        : rect.top <= 0 ? 100 : 0;

            setProgress(value);
    }

    function scheduleUpdate() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(updateProgress);
    }

    const observer = new ResizeObserver(scheduleUpdate);
    observer.observe(article);

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);

    updateProgress();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, []);

    return (
    <>
      <div className="article-reading-progress" aria-hidden="true">
        <div
          className="article-reading-progress-fill"
          style={{ transform: `scaleY(${progress / 100})` }}
        />
      </div>

      <BackToTop />
    </>
  );
}
