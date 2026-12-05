import { useEffect, useRef, useState } from 'react'
import 'leaflet/dist/leaflet.css'

export default function GpxMap({ file }: { file: string }) {
  const container = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [status, setStatus] = useState('')

  useEffect(() => {
    if (!open || !container.current) return
    const element = container.current
    const controller = new AbortController()
    let map: import('leaflet').Map | undefined
    let cancelled = false
    setStatus('Chargement de la carte…')

    async function load() {
      try {
        const L = await import('leaflet')
        const response = await fetch(file, { signal: controller.signal })
        if (!response.ok) throw new Error('Trace indisponible')
        const data = await response.json()
        if (cancelled) return
        map = L.map(element, { scrollWheelZoom: false })
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }).addTo(map)
        const trace = L.geoJSON(data, { style: { color: '#795422', weight: 4, opacity: 1 } }).addTo(map)
        map.fitBounds(trace.getBounds(), { padding: [20, 20], maxZoom: 15 })
        setStatus('')
      } catch {
        if (!cancelled) setStatus('Carte indisponible. Vous pouvez télécharger la trace GPX.')
      }
    }
    void load()
    return () => {
      cancelled = true
      controller.abort()
      map?.remove()
    }
  }, [open, file])

  return (
    <div className="gpx-map-panel">
      <button type="button" className="button button-gold" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? 'Masquer la carte' : 'Explorer la carte'}
      </button>
      {open && <><div ref={container} className="gpx-map" aria-label="Carte interactive de randonnée" /><p role="status">{status}</p></>}
    </div>
  )
}
