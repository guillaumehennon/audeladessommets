import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { tracks } from "@/lib/roadbook";
import GpxTrack from "@/components/GpxTrack";
import PhotoGallery from "@/components/PhotoGallery";
import EquipmentList from "@/components/EquipmentList";
import { canonicalLink, canonicalUrl, socialMetadata } from "@/lib/seo";
import { siteTitle, siteDescription, siteSocialLinks } from "@/lib/site";
import JsonLd from "@/components/JsonLd";
import { homeStructuredData } from "@/lib/structured-data";
import Icon from "@/components/SiteIcon";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import BackToTop from "@/components/BackToTop";
import ResponsiveImage from "@/components/ResponsiveImage";
import { getImageDimensions } from "@/lib/images";

export const Route = createFileRoute("/")({
  head: () => ({
    links: [canonicalLink("/")],
    meta: [
      ...socialMetadata({
        title: siteTitle,
        description: siteDescription,
        url: canonicalUrl("/"),
      }),
    ],
  }),
  component: Roadbook,
});

function SectionLabel({ children }: { children: ReactNode }) {
  return <p className="section-label">{children}</p>;
}

function Roadbook() {
  const [formState, setFormState] = useState<
    "idle" | "pending" | "sent" | "error"
  >("idle");

  async function submitContact(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (formState === "pending") return;
    const form = event.currentTarget;
    const body = new URLSearchParams();
    for (const [name, value] of new FormData(form)) {
      if (typeof value === "string") body.append(name, value);
    }
    setFormState("pending");
    try {
      const response = await fetch("/__forms.html", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
        signal: AbortSignal.timeout(15000),
      });
      if (!response.ok) throw new Error("Form submission failed");
      if (/\bdata-netlify\s*=/i.test(await response.text()))
        throw new Error("Form handling is unavailable");
      form.reset();
      setFormState("sent");
    } catch {
      setFormState("error");
    }
  }

  return (
    <div className="roadbook" id="accueil">
      <JsonLd data={homeStructuredData()} />

      <SiteHeader isHome />

      <section className="hero" aria-labelledby="hero-title">
        <ResponsiveImage
          className="hero-image"
          src="/img/automnale-sentier.webp"
          alt=""
          width={2048}
          height={1536}
          maxWidth={1376}
          quality={70}
          sizes="(max-width: 640px) 1030px, 100vw"
          loading="eager"
          fetchPriority="high"
        />{" "}
        <div className="frame hero-inner">
          <div className="hero-copy">
            <SectionLabel>Carnet de route sauvage</SectionLabel>
            <h1 id="hero-title">
              La montagne,
              <br />
              <em>autrement.</em>
            </h1>
            <p>
              Randos, photographies et grands espaces.
              <br className="wide-break" /> Vivre l'instant présent.
            </p>
            <Link className="button button-gold" to="/carnets">
              Explorer le carnet <Icon name="arrow" />
            </Link>
          </div>
          <div className="hero-foot">
            <a href="#a-propos">
              <Icon name="down" /> Défiler pour découvrir
            </a>
            <span>
              <Icon name="pin" /> Quelque part dans les Alpes
            </span>
          </div>
        </div>
      </section>

      <section
        className="frame about section-pad"
        id="a-propos"
        aria-labelledby="about-title"
      >
        <div>
          <SectionLabel>01 / About me</SectionLabel>
          <h2 id="about-title">
            L’appel des
            <br />
            <em>montagnes.</em>
          </h2>
          <p>
            Au-delà des sommets c'est un carnet consacré à ma vie en montagne. A
            bord de mon Crafter II aménagé par mes soins, je voyage au grè de
            mes envies d'aventures sauvages.
          </p>
          <p>
            Au fil des pages : je partage des vidéos, des photos ainsi que mon
            matériel et des traces GPX à explorer.
          </p>
                      <Link
              className="text-link"
              to="/posts/$slug"
              params={{ slug: "tmb-hors-saison-recit-dun-tour-du-massif-du-mont-blanc-en-automne" }}
            >
              Découvrir mon Tour du Mont-Blanc <Icon name="arrow" />
            </Link>
        </div>
        <figure className="about-image">
          <ResponsiveImage
            src="/img/guillaume-hennon-accompagnateur-montagne.webp"
            alt="Guillaume Hennon, créateur du carnet Au-delà des sommets"
            width={512}
            height={512}
            maxWidth={512}
            quality={88}
            sizes="(max-width: 850px) 90vw, 40vw"
            loading="lazy"
          />{" "}
          <figcaption>
            <Icon name="mountain" /> Partir léger, rester curieux.
          </figcaption>
        </figure>
      </section>

      <section
        className="films section-pad"
        id="videos"
        aria-labelledby="films-title"
      >
        <div className="frame">
          <div className="section-heading">
            <div className="section-heading-title">
              <SectionLabel>02 / Sur la pellicule</SectionLabel>
              <h2 id="films-title">
                Histoires en <em>images.</em>
              </h2>
            </div>
            <p>Des aventures à vivre en images, entre montagne et vie nomade.</p>
          </div>
          <article className="featured-film">
            <div className="featured-film-cover">
              <ResponsiveImage
                src="/img/articles/tmb-hors-saison-recit-dun-tour-du-massif-du-mont-blanc-en-automne/depart-tour-mont-blanc-les-houches.webp"
                alt="Guillaume au départ du Tour du Mont-Blanc sous l’arche des Houches"
                width={getImageDimensions("/img/articles/tmb-hors-saison-recit-dun-tour-du-massif-du-mont-blanc-en-automne/depart-tour-mont-blanc-les-houches.webp")?.width}
                height={getImageDimensions("/img/articles/tmb-hors-saison-recit-dun-tour-du-massif-du-mont-blanc-en-automne/depart-tour-mont-blanc-les-houches.webp")?.height}
                maxWidth={1920}
                quality={80}
                sizes="(max-width: 640px) 90vw, (max-width: 1400px) 89vw, 1232px"
                loading="lazy"
              />

              <span className="featured-film-status" lang="en">
                Coming soon
              </span>

              <div className="featured-film-overlay">
                <p className="micro">Un film Au-delà des sommets</p>
                <h3>
                  Tour du<br />
                  Mont-Blanc
                  <em>L’aventure hors saison.</em>
                </h3>
                <p className="featured-film-stats">
                  7 jours · 167 km · 3 pays
                </p>
                <p className="featured-film-season">Automne 2026</p>
              </div>

              <span className="featured-film-play" aria-hidden="true">
                <Icon name="play" />
              </span>

              <div className="featured-film-controls" aria-hidden="true">
                <div className="featured-film-timeline" />
                <div className="featured-film-controls-row">
                  <Icon name="play" />
                  <span>0:00 / --:--</span>
                  <span className="featured-film-controls-status">
                    Prochainement
                  </span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                    <path d="M9 3H3v6M15 3h6v6M3 15v6h6M21 15v6h-6" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="featured-film-details">
              <div>
                <p className="micro">01 / Documentaire d’aventure</p>
                <p className="featured-film-description">
                  Sept jours en autonomie autour du massif du Mont-Blanc.
                  Entre bivouacs, couleurs automnales et premiers paysages
                  enneigés, découvrez prochainement cette aventure
                  hors saison sur YouTube.
                </p>
              </div>

              <a
                className="button button-gold"
                href={siteSocialLinks.find((social) => social.icon === "youtube")?.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                S’abonner à ma chaîne YouTube <Icon name="arrow" />
              </a>
            </div>
          </article>
        </div>
      </section>

      <PhotoGallery />

      {/* ========================================
    04 — ÉQUIPEMENTS & MATÉRIEL
    ======================================== */}

      <section
        className="gear section-pad"
        id="materiel"
        aria-labelledby="gear-title"
      >
        <div className="frame gear-layout">
          <div>
            <SectionLabel>04 / Équipements & matériel</SectionLabel>

            <h2 id="gear-title">
              Emporter
              <br />
              <em>l’essentiel.</em>
            </h2>

            <p>
              Sur les sentiers, en altitude ou à bord du van, découvrez les
              équipements qui m’accompagnent au fil de mes aventures.
            </p>
          </div>

          <EquipmentList />
        </div>
      </section>

      <section
        className="frame section-pad"
        id="traces"
        aria-labelledby="tracks-title"
      >
        <div className="section-heading">
          <div className="section-heading-title">
            <SectionLabel>05 / Cartes & itinéraires</SectionLabel>
            <h2 id="tracks-title">
              Suivre la <em>trace.</em>
            </h2>
          </div>
          <p>
            Explorez mes itinéraires de randonnée et de trekking, découvrez les
            parcours et téléchargez mes traces GPX.
          </p>
        </div>

        <div className="tracks-grid">
          {tracks.map((track) => (
            <article className="track-card" key={track.file}>
              <div className="track-copy">
                <p className="micro">{track.detail}</p>

                <h3>{track.title}</h3>

                <p className="track-description">{track.description}</p>

                <GpxTrack
                  file={track.file}
                  title={track.title}
                  duration={track.duration}
                />
              </div>
            </article>
          ))}
        </div>

        <div style={{ marginTop: "32px", textAlign: "center" }}>
          <Link className="button button-gold" to="/itineraires">
            Explorer tous les itinéraires
            <Icon name="arrow" />
          </Link>
        </div>

        <p className="track-disclaimer">
          Les traces GPX sont fournies à titre indicatif. Vérifiez les
          conditions météorologiques, l'état des sentiers et votre équipement
          avant chaque départ.
        </p>
      </section>

      <section
        className="contact section-pad"
        id="contact"
        aria-labelledby="contact-title"
      >
        <div className="frame contact-layout">
          <div>
            <SectionLabel>06 / Correspondance</SectionLabel>
            <h2 id="contact-title">
              On se croise
              <br />
              <em>en chemin ?</em>
            </h2>
            <p>
              Un itinéraire à partager, une idée de collaboration. Je travaille
              avec des marques d'équipement outdoor, vanlife et de technologie.
              Laissez-moi un mot.
            </p>
          </div>
          <form
            name="contact"
            method="post"
            action="/__forms.html"
            onSubmit={submitContact}
            onChange={() => {
              if (formState !== "pending") setFormState("idle");
            }}
          >
            <fieldset disabled={formState === "pending"}>
              <legend className="sr-only">Coordonnées et message</legend>
              <input type="hidden" name="form-name" value="contact" />
              <label hidden>
                Ne pas remplir{" "}
                <input name="bot-field" tabIndex={-1} autoComplete="off" />
              </label>
              <div className="form-row">
                <label>
                  Votre nom *
                  <input
                    name="name"
                    autoComplete="name"
                    maxLength={100}
                    required
                  />
                </label>
                <label>
                  Votre e-mail *
                  <input
                    name="email"
                    type="email"
                    autoComplete="email"
                    maxLength={254}
                    required
                  />
                </label>
              </div>
              <label>
                Brand / Company (facultatif)
                <input
                  name="company"
                  type="text"
                  autoComplete="organization"
                  maxLength={150}
                  placeholder="Nom de votre marque ou entreprise"
                />
              </label>

              <label>
                Type de requête *
                <select name="request-type" defaultValue="" required>
                  <option value="" disabled>
                    Sélectionnez un sujet
                  </option>
                  <option value="Collaboration">Collaboration</option>
                  <option value="Product review">Product review</option>
                  <option value="Sponsorship / Brand deal">
                    Sponsorship / Brand deal
                  </option>
                  <option value="Autre sujet">Autre sujet</option>
                </select>
              </label>
              <label>
                Votre message *
                <textarea
                  name="message"
                  rows={4}
                  maxLength={3000}
                  placeholder="Parlez-moi de votre projet…"
                  required
                />
              </label>

              <p className="form-required">* Champs obligatoires</p>
              <button
                className="button button-gold"
                type="submit"
                disabled={formState === "pending"}
              >
                {formState === "pending"
                  ? "Envoi en cours…"
                  : "Envoyer le message"}{" "}
                <Icon name="arrow" />
              </button>
            </fieldset>
            <p className="form-status" role="status">
              {formState === "sent"
                ? "Merci, votre message a bien été envoyé."
                : formState === "error"
                  ? "Le message n’a pas pu être envoyé. Réessayez dans un instant."
                  : ""}
            </p>
            <div className="contact-direct">
              <p>Pour me contacter directement par email :</p>
              <a href="mailto:guillaume.hennon@gmail.com">
                guillaume.hennon@gmail.com
              </a>
            </div>
          </form>
        </div>
      </section>

      <SiteFooter />

      <BackToTop />

    </div>
  );
}
