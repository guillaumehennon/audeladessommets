import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";

import {
  itineraryCatalog,
  itineraryCategories,
  tmbStages,
} from "@/lib/roadbook";
import { canonicalLink, canonicalUrl, socialMetadata } from "@/lib/seo";
import { siteName } from "@/lib/site";

import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import BackToTop from "@/components/BackToTop";
import GpxTrack from "@/components/GpxTrack";
import JsonLd from "@/components/JsonLd";
import { itinerairesStructuredData } from "@/lib/structured-data";

const pageTitle = `Itinéraires de randonnée et traces GPX | ${siteName}`;

const pageDescription =
  "Explorez mes itinéraires de randonnée, de trail running et de trekking. Consultez les cartes interactives, les profils altimétriques et téléchargez gratuitement les traces GPX.";

const filters = ["Tous", ...itineraryCategories] as const;

const tmbArticleSlugs = [
  "mon-tour-du-mont-blanc-en-7-jours-carnet-de-route-dune-aventure-automnale",
  "mon-tour-du-mont-blanc-jour-2-du-refuge-de-balme-au-rifugio-elisabetta",
  "mon-tour-du-mont-blanc-jour-3-du-rifugio-elisabetta-au-refuge-walter-bonatti",
  "mon-tour-du-mont-blanc-jour-4-du-refuge-walter-bonatti-a-la-fouly",
  "mon-tour-du-mont-blanc-jour-5-de-la-fouly-a-champex-lac",
  "mon-tour-du-mont-blanc-jour-6-de-champex-lac-a-trient",
  "mon-tour-du-mont-blanc-jour-7-de-trient-a-chamonix",
] as const;

export const Route = createFileRoute("/itineraires")({
  head: () => ({
    links: [canonicalLink("/itineraires")],
    meta: [
      { title: pageTitle },
      { name: "description", content: pageDescription },
      ...socialMetadata({
        title: pageTitle,
        description: pageDescription,
        url: canonicalUrl("/itineraires"),
      }),
    ],
  }),
  component: ItinerairesPage,
});

function ItinerairesPage() {
  const [category, setCategory] =
    useState<(typeof filters)[number]>("Tous");

  const visibleTracks = itineraryCatalog.filter(
    (track) => category === "Tous" || track.category === category,
  );

  return (
    <div className="roadbook itineraires-page">
      <JsonLd data={itinerairesStructuredData(pageDescription)} />
      <SiteHeader />

      <section className="carnets-intro" aria-labelledby="itineraires-title">
        <div className="frame">
          <nav className="carnets-breadcrumb" aria-label="Fil d’Ariane">
            <Link to="/">Accueil</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Les itinéraires</span>
          </nav>

          <p className="section-label">Cartes & itinéraires</p>

          <h1 id="itineraires-title">
            Sur les <em>chemins.</em>
          </h1>

          <p className="carnets-intro-text">
            Des itinéraires parcourus, des traces à partager.
            Explorez mes aventures et préparez les vôtres.
          </p>

          <div
            className="carnets-filters"
            role="group"
            aria-label="Filtrer les itinéraires par activité"
          >
            {filters.map((filter) => (
              <button
                key={filter}
                type="button"
                aria-pressed={category === filter}
                className={`carnets-filter${
                  category === filter ? " is-active" : ""
                }`}
                onClick={() => setCategory(filter)}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="frame section-pad" aria-label="Bibliothèque GPX">
        <p className="micro" role="status">
          {visibleTracks.length} {visibleTracks.length === 1
            ? "itinéraire"
            : "itinéraires"}
        </p>

        <div className="tracks-grid">
          {visibleTracks.map((track) => (
            <article className="track-card" key={track.file}>
              <div className="track-copy">
                <p className="micro">{track.detail}</p>
                <h2>{track.title}</h2>
                <p className="track-description">{track.description}</p>

                <GpxTrack
                  file={track.file}
                  title={track.title}
                  duration={"duration" in track ? track.duration : undefined}
                />

              </div>
            </article>
          ))}
        </div>

        {(category === "Tous" || category === "Itinérance") && (
          <section
            className="itinerary-stages-section"
            aria-labelledby="tmb-stages-title"
          >
            <p className="section-label">Itinérance · Carnet de route</p>

            <h2 id="tmb-stages-title">
              Le TMB, <em>étape par étape.</em>
            </h2>

            <p className="track-description">
              Sept jours autour du massif du Mont-Blanc.
              Retrouvez les cartes, les profils altimétriques
              et les traces GPX de chaque étape.
            </p>

            <div className="itinerary-stages-list">
              {tmbStages.map((stage, index) => (
                <details className="itinerary-stage" key={stage.file}>
                  <summary>
                    <span className="itinerary-stage-number">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="itinerary-stage-title">
                      <span className="micro">Jour {index + 1}</span>
                      <strong>{stage.title}</strong>
                    </span>
                  </summary>

                  <div className="itinerary-stage-content">
                    <GpxTrack
                      file={stage.file}
                      title={stage.title}
                    />

                    <Link
                      className="text-link"
                      to="/posts/$slug"
                      params={{ slug: tmbArticleSlugs[index]! }}
                    >
                      Lire le récit de cette étape →
                    </Link>
                  </div>
                </details>
              ))}
            </div>
          </section>
        )}

        <p className="track-disclaimer">
          Les traces GPX sont fournies à titre indicatif.
          Vérifiez les conditions météorologiques, l’état des sentiers
          et votre équipement avant chaque départ.
        </p>
      </section>

      <SiteFooter />
      <BackToTop />
    </div>
  );
}
