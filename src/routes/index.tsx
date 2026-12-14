import { createFileRoute, Link } from "@tanstack/react-router";
import { useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { films, imageUrl, pictures, tracks } from "@/lib/roadbook";
import GpxTrack from "@/components/GpxTrack";
import PhotoGallery from "@/components/PhotoGallery";
import EquipmentList from "@/components/EquipmentList";
import { canonicalLink, canonicalUrl, socialMetadata } from "@/lib/seo";
import { siteTitle, siteDescription } from "@/lib/site";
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

type Media =
  | { kind: "picture"; item: (typeof pictures)[number] }
  | { kind: "film"; item: (typeof films)[number] };

function Roadbook() {
  const [media, setMedia] = useState<Media | null>(null);
  const [formState, setFormState] = useState<
    "idle" | "pending" | "sent" | "error"
  >("idle");
  const dialog = useRef<HTMLDialogElement>(null);

  function showMedia(next: Media) {
    setMedia(next);
    dialog.current?.showModal();
  }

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
          quality={75}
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
            <p>Deux mini-films illustrés pour donner le ton du carnet.</p>
          </div>
          <div className="films-grid">
            {films.map((item, index) => (
              <article className="film-card" key={item.file}>
                <button
                  className="media-button film-preview"
                  onClick={() => showMedia({ kind: "film", item })}
                  aria-label={`Lire : ${item.title}`}
                >
                  <ResponsiveImage
                    src={`/img/${item.image.file}.webp`}
                    alt=""
                    width={
                      getImageDimensions(`/img/${item.image.file}.webp`)?.width
                    }
                    height={
                      getImageDimensions(`/img/${item.image.file}.webp`)?.height
                    }
                    maxWidth={820}
                    quality={75}
                    sizes="(max-width: 850px) 90vw, 45vw"
                    loading="lazy"
                  />
                  <span className="play-button">
                    <Icon name="play" />
                  </span>
                  <span className="media-badge">Film illustré</span>
                </button>
                <p className="micro">
                  0{index + 1} / {item.theme}
                </p>
                <h3>{item.title}</h3>
              </article>
            ))}
          </div>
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

      <dialog
        ref={dialog}
        className="media-dialog"
        aria-labelledby="dialog-title"
        onClose={() => setMedia(null)}
      >
        <div className="dialog-inner">
          <div className="dialog-header">
            <h2 id="dialog-title">{media?.item.title || "Aperçu du média"}</h2>

            <button
              className="dialog-close"
              aria-label="Fermer"
              onClick={() => dialog.current?.close()}
            >
              <Icon name="close" />
            </button>
          </div>

          {media?.kind === "picture" && (
            <ResponsiveImage
              src={`/img/${media.item.file}.webp`}
              alt={media.item.alt}
              width={getImageDimensions(`/img/${media.item.file}.webp`)?.width}
              height={
                getImageDimensions(`/img/${media.item.file}.webp`)?.height
              }
              maxWidth={1264}
              quality={90}
              sizes="90vw"
              loading="eager"
            />
          )}

          {media?.kind === "film" && (
            <video
              key={media.item.file}
              controls
              playsInline
              autoPlay
              muted
              poster={imageUrl(media.item.image.file, 960)}
              src={`/video/${media.item.file}.mp4`}
              aria-label={`${media.item.title}, montage illustré sans dialogue`}
            >
              Votre navigateur ne peut pas lire cette vidéo.
            </video>
          )}
        </div>
      </dialog>
    </div>
  );
}
