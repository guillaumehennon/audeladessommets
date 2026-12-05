import { createFileRoute, Link } from '@tanstack/react-router'
import { useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { equipment, films, imageUrl, pictures, sections, tracks } from '@/lib/roadbook'
import { siteName } from '@/lib/site'
import GpxMap from '@/components/GpxMap'

export const Route = createFileRoute('/')({ component: Roadbook })

const icons = {
  mountain: <><path d="m2 19 7-11 4 6 2.5-4L22 19H2Z"/><path d="m7 11 2 1.6 2-1.6M15.5 10l1.6-3"/></>,
  down: <path d="M12 4v15m-6-6 6 6 6-6"/>,
  up: <path d="M12 20V5m-6 6 6-6 6 6"/>,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>,
  play: <path d="m9 5 11 7-11 7V5Z"/>,
  plus: <path d="M12 5v14M5 12h14"/>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  download: <path d="M12 3v12m-5-5 5 5 5-5M5 16v4h14v-4"/>,
  pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
}

function Icon({ name }: { name: keyof typeof icons }) {
  return <svg className="icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[name]}</svg>
}

function Brand() {
  return <a className="brand" href="/#accueil"><Icon name="mountain" /><span>{siteName}</span></a>
}

function SectionLabel({ children }: { children: ReactNode }) {
  return <p className="section-label">{children}</p>
}

type Media = { kind: 'picture'; item: typeof pictures[number] } | { kind: 'film'; item: typeof films[number] }

function Roadbook() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [media, setMedia] = useState<Media | null>(null)
  const [formState, setFormState] = useState<'idle' | 'pending' | 'sent' | 'error'>('idle')
  const dialog = useRef<HTMLDialogElement>(null)

  function showMedia(next: Media) {
    setMedia(next)
    dialog.current?.showModal()
  }

  async function submitContact(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (formState === 'pending') return
    const form = event.currentTarget
    const body = new URLSearchParams()
    for (const [name, value] of new FormData(form)) {
      if (typeof value === 'string') body.append(name, value)
    }
    setFormState('pending')
    try {
      const response = await fetch('/__forms.html', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString(),
        signal: AbortSignal.timeout(15000),
      })
      if (!response.ok) throw new Error('Form submission failed')
      if (/\bdata-netlify\s*=/i.test(await response.text())) throw new Error('Form handling is unavailable')
      form.reset()
      setFormState('sent')
    } catch {
      setFormState('error')
    }
  }

  return (
    <div className="roadbook" id="accueil">
      <header className="site-header" role="banner">
        <div className="frame header-inner">
          <Brand />
          <button className="menu-toggle" aria-expanded={menuOpen} aria-controls="navigation" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? 'Fermer' : 'Menu'} <Icon name={menuOpen ? 'close' : 'plus'} /></button>
          <nav className={`navigation${menuOpen ? ' is-open' : ''}`} id="navigation" aria-label="Navigation principale">
            {sections.map(([anchor, label]) => <a key={anchor} href={`#${anchor}`} onClick={() => setMenuOpen(false)}>{label}</a>)}
            <a className="nav-contact" href="#contact" onClick={() => setMenuOpen(false)}>Contact <Icon name="arrow" /></a>
          </nav>
        </div>
      </header>

      <section className="hero" aria-labelledby="hero-title">
        <img className="hero-image" src={imageUrl('automnale-sentier', 1376)} srcSet={`${imageUrl('automnale-sentier', 800)} 800w, ${imageUrl('automnale-sentier', 1120)} 1120w, ${imageUrl('automnale-sentier', 1376)} 1376w`} sizes="(max-width: 640px) 1030px, 100vw" alt="" fetchPriority="high" />
        <div className="frame hero-inner">
          <div className="hero-copy">
            <SectionLabel>Carnet de route sauvage</SectionLabel>
            <h1 id="hero-title">La montagne,<br /><em>autrement.</em></h1>
            <p>Randos, photographies et grands espaces.<br className="wide-break" /> Vivre l'instant présent.</p>
            <a className="button button-gold" href="#videos">Explorer le carnet <Icon name="arrow" /></a>
          </div>
          <div className="hero-foot">
            <a href="#a-propos"><Icon name="down" /> Défiler pour découvrir</a>
            <span><Icon name="pin" /> Quelque part dans les Alpes</span>
          </div>
        </div>
      </section>

      <section className="frame about section-pad" id="a-propos" aria-labelledby="about-title">
        <div>
          <SectionLabel>01 / About me</SectionLabel>
          <h2 id="about-title">L’appel des<br /><em>montagnes.</em></h2>
          <p>Au-delà des sommets c'est un carnet consacré à ma vie en montagne. A bord de mon Crafter II aménagé par mes soins, je voyage au grè de mes envies d'aventures sauvages.</p>
          <p>Au fil des pages : je partage des vidéos, des photos ainsi que mon matériel et des traces GPX à explorer.</p>
          <Link className="text-link" to="/posts/$slug" params={{ slug: 'premier-depart' }}>Préparer un premier départ <Icon name="arrow" /></Link>
        </div>
        <figure className="about-image">
          <img loading="lazy" src={imageUrl('guillaume-hennon-accompagnateur-montagne', 840)} alt={pictures[1].alt} />
          <figcaption><Icon name="mountain" /> Partir léger, rester curieux.</figcaption>
        </figure>
      </section>

      <section className="films section-pad" id="videos" aria-labelledby="films-title">
        <div className="frame">
          <SectionLabel>02 / Sur la pellicule</SectionLabel>
          <div className="section-heading"><h2 id="films-title">Histoires en <em>images.</em></h2><p>Deux mini-films illustrés pour donner le ton du carnet.</p></div>
          <div className="films-grid">
            {films.map((item, index) => <article className="film-card" key={item.file}>
              <button className="media-button film-preview" onClick={() => showMedia({ kind: 'film', item })} aria-label={`Lire : ${item.title}`}>
                <img loading="lazy" src={imageUrl(item.image.file, 820)} alt="" />
                <span className="play-button"><Icon name="play" /></span>
                <span className="media-badge">Film illustré</span>
              </button>
              <p className="micro">0{index + 1} / {item.theme}</p>
              <h3>{item.title}</h3>
            </article>)}
          </div>
        </div>
      </section>

      <section className="frame section-pad" id="galerie" aria-labelledby="gallery-title">
        <SectionLabel>03 / Carnet visuel</SectionLabel>
        <div className="section-heading"><h2 id="gallery-title">Arrêts sur <em>image.</em></h2><p>Une galerie d’illustrations inspirées des paysages alpins.</p></div>
        <div className="gallery-grid">
          {pictures.map((item) => <figure key={item.file}>
            <button className="media-button gallery-preview" onClick={() => showMedia({ kind: 'picture', item })} aria-label={`Agrandir : ${item.title}`}>
              <img loading="lazy" src={imageUrl(item.file, 680)} alt={item.alt} />
              <span className="zoom-button"><Icon name="plus" /></span>
            </button>
            <figcaption>{item.title}</figcaption>
          </figure>)}
        </div>
      </section>

      <section className="gear section-pad" id="materiel" aria-labelledby="gear-title">
        <div className="frame gear-layout">
          <div><SectionLabel>04 / Dans le van</SectionLabel><h2 id="gear-title">Emporter<br /><em>l’essentiel.</em></h2><p>Une liste de départ à adapter à vos habitudes, à la saison et au temps passé hors réseau.</p></div>
          <div className="gear-list">
            {equipment.map((group, index) => <details key={group.title} open={index === 0 ? true : undefined}>
              <summary><span className="micro">0{index + 1}</span><span>{group.title}</span><Icon name="plus" /></summary>
              <ul>{group.items.map(([label, note]) => <li key={label}><strong>{label}</strong><span>{note}</span></li>)}</ul>
            </details>)}
          </div>
        </div>
      </section>

     
<section
  className="frame section-pad"
  id="traces"
  aria-labelledby="tracks-title"
>
  <SectionLabel>05 / Cartes & itinéraires</SectionLabel>

  <div className="section-heading">
    <h2 id="tracks-title">
      Suivre la <em>trace.</em>
    </h2>
    <p>
      Explorez mes itinéraires de randonnée et de trekking,
      découvrez les parcours et téléchargez mes traces GPX.
    </p>
  </div>

  <div className="tracks-grid">
    {tracks.map((track) => (
      <article className="track-card" key={track.file}>

        <div className="track-copy">

          <p className="micro">{track.detail}</p>

          <h3>{track.title}</h3>

          <div className="track-stats">

            <div className="track-stat">
              <strong>{track.distance}</strong>
              <span>Distance</span>
            </div>

            <div className="track-stat">
              <strong>{track.elevation}</strong>
              <span>Dénivelé positif</span>
            </div>

            <div className="track-stat">
              <strong>{track.duration}</strong>
              <span>Durée</span>
            </div>

          </div>

          <p className="track-description">
            {track.description}
          </p>

          <GpxMap file={`/gpx/${track.file}.geojson`} />

          <a
            className="text-link track-download"
            href={`/gpx/${track.file}.gpx`}
            download
          >
            Télécharger le GPX
            <Icon name="download" />
          </a>

        </div>

      </article>
    ))}
  </div>

  <p className="track-disclaimer">
    Les traces GPX sont fournies à titre indicatif.
    Vérifiez les conditions météorologiques, l'état des
    sentiers et votre équipement avant chaque départ.
  </p>

</section>


      <section className="contact section-pad" id="contact" aria-labelledby="contact-title">
        <div className="frame contact-layout">
          <div><SectionLabel>06 / Correspondance</SectionLabel><h2 id="contact-title">On se croise<br /><em>en chemin ?</em></h2><p>Un itinéraire à partager, une idée de collaboration. Je travaille avec des marques d'équipement outdoor, vanlife et de technologie. Laissez-moi un mot.</p></div>
          <form name="contact" method="post" action="/__forms.html" onSubmit={submitContact} onChange={() => { if (formState !== 'pending') setFormState('idle') }}>
            <fieldset disabled={formState === 'pending'}>
              <legend className="sr-only">Coordonnées et message</legend>
              <input type="hidden" name="form-name" value="contact" />
              <label hidden>Ne pas remplir <input name="bot-field" tabIndex={-1} autoComplete="off" /></label>
              <div className="form-row"><label>Votre nom *<input name="name" autoComplete="name" maxLength={100} required /></label><label>Votre e-mail *<input name="email" type="email" autoComplete="email" maxLength={254} required /></label></div>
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
    <option value="Collaboration">
      Collaboration
    </option>
    <option value="Product review">
      Product review
    </option>
    <option value="Sponsorship / Brand deal">
      Sponsorship / Brand deal
    </option>
    <option value="Autre sujet">
      Autre sujet
    </option>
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
              <button className="button button-gold" type="submit" disabled={formState === 'pending'}>{formState === 'pending' ? 'Envoi en cours…' : 'Envoyer le message'} <Icon name="arrow" /></button>
            </fieldset>
            <p className="form-status" role="status">{formState === 'sent' ? 'Merci, votre message a bien été envoyé.' : formState === 'error' ? 'Le message n’a pas pu être envoyé. Réessayez dans un instant.' : ''}</p>
            <div className="contact-direct">
  <p>Pour me contacter directement par email :</p>
  <a href="mailto:guillaume.hennon@gmail.com">
    guillaume.hennon@gmail.com
  </a>
</div>
          </form>
        </div>
      </section>

      <footer className="footer" role="contentinfo"><div className="frame footer-inner"><Brand /><p>© 2027 Guillaume Hennon - Randos et photos.</p><a href="#accueil" className="text-link">Retour en haut <Icon name="up" /></a></div></footer>

      <dialog ref={dialog} className="media-dialog" aria-labelledby="dialog-title" onClose={() => setMedia(null)}>
        <div className="dialog-inner">
          <div className="dialog-header"><h2 id="dialog-title">{media?.item.title}</h2><button className="dialog-close" aria-label="Fermer" onClick={() => dialog.current?.close()}><Icon name="close" /></button></div>
          {media?.kind === 'picture' && <img src={imageUrl(media.item.file, 1264)} alt={media.item.alt} />}
          {media?.kind === 'film' && <video key={media.item.file} controls playsInline autoPlay muted poster={imageUrl(media.item.image.file, 960)} src={`/video/${media.item.file}.mp4`} aria-label={`${media.item.title}, montage illustré sans dialogue`}>Votre navigateur ne peut pas lire cette vidéo.</video>}
        </div>
      </dialog>
    </div>
  )
}
