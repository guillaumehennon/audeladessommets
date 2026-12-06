import { useEffect, useRef, useState } from 'react'
import 'leaflet/dist/leaflet.css'

export default function GpxMap({ file }: { file: string }) {
  const container = useRef<HTMLDivElement>(null)
  const recenter = useRef<(() => void) | null>(null)
  const [ready, setReady] = useState(false)
  const [open, setOpen] = useState(false)
  const [status, setStatus] = useState('')

  useEffect(() => {
    if (!open || !container.current) return
    const element = container.current
    const controller = new AbortController()
    let map: import('leaflet').Map | undefined
    let cancelled = false
    setReady(false)
    setStatus('Chargement de la carte…')
    const timeout = window.setTimeout(() => {
      controller.abort()
      if (!cancelled) setStatus('Chargement trop long. Fermez puis rouvrez la carte.')
    }, 15000)

    async function load() {
      try {
        const L = await import('leaflet')
        const response = await fetch(file, { signal: controller.signal })
        if (!response.ok) throw new Error('Trace indisponible')
        const data = await response.json()
        if (cancelled || controller.signal.aborted) return
        map = L.map(element, { scrollWheelZoom: false })
        const standard = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }).addTo(map)
        const topo = L.tileLayer('https://tile.opentopomap.org/{z}/{x}/{y}.png', {
          maxNativeZoom: 17,
          maxZoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, SRTM | &copy; <a href="https://opentopomap.org">OpenTopoMap</a> (<a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA</a>)',
        })
        L.geoJSON(data, { interactive: false, style: { color: '#ffffff', weight: 9, opacity: 1 } }).addTo(map)
        const trace = L.geoJSON(data, { style: { color: '#1565e8', weight: 5, opacity: 1 } }).addTo(map)
        const bounds = trace.getBounds()
        if (!bounds.isValid()) throw new Error('Trace vide')
        map.fitBounds(bounds, { padding: [20, 20], maxZoom: 15 })
        L.control.layers({ Standard: standard, Topographique: topo }, undefined, {
          position: 'topright',
        }).addTo(map)
        const points: import('leaflet').LatLng[] = []
        trace.eachLayer((layer) => {
          if (layer instanceof L.Polyline && !(layer instanceof L.Polygon)) {
            const collect = (items: ReturnType<import('leaflet').Polyline['getLatLngs']>) => {
              for (const item of items) {
                if (Array.isArray(item)) collect(item)
                else points.push(item)
              }
            }
            collect(layer.getLatLngs())
          }
        })
        const start = points[0]
        const end = points[points.length - 1]
        if (start && end) {
          L.circleMarker(start, { radius: 8, color: '#fff', weight: 2, fillColor: '#398451', fillOpacity: 1 }).addTo(map).bindPopup('Départ')
          L.circleMarker(end, { radius: start.equals(end) ? 4 : 8, color: '#fff', weight: 2, fillColor: '#b94a48', fillOpacity: 1 }).addTo(map).bindPopup(start.equals(end) ? 'Départ et arrivée' : 'Arrivée')
        }
        recenter.current = () => map?.fitBounds(bounds, { padding: [20, 20], maxZoom: 15 })
        recenter.current()
        setReady(true)
        setStatus('')
      } catch (error) {
        if (!cancelled) {
          console.error('GpxMap:', error)
          try { map?.remove() } catch (cleanupError) {
            console.error('GpxMap cleanup:', cleanupError)
          }
          map = undefined
          recenter.current = null
          setReady(false)
          setStatus(controller.signal.aborted ? 'Chargement trop long. Fermez puis rouvrez la carte.' : 'Carte indisponible. Vous pouvez télécharger la trace GPX.')
        }
      } finally {
        window.clearTimeout(timeout)
      }
    }
    void load()
    return () => {
      cancelled = true
      recenter.current = null
      window.clearTimeout(timeout)
      controller.abort()
      try { map?.remove() } catch (error) { console.error('GpxMap cleanup:', error) }
    }
  }, [open, file])

  return (
    <div className="gpx-map-panel">
      <button type="button" className="button button-gold" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? 'Masquer la carte' : 'Explorer la carte'}
      </button>
      {open && <>
        <div ref={container} className="gpx-map" aria-label="Carte interactive de randonnée" />
        {ready && <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px', marginTop: '12px' }}>
          <span style={{ fontSize: '13px' }}><span style={{ color: '#398451' }} aria-hidden="true">● </span>Départ</span>
          <span style={{ fontSize: '13px' }}><span style={{ color: '#b94a48' }} aria-hidden="true">● </span>Arrivée</span>
          <button type="button" className="button button-gold" onClick={() => recenter.current?.()}>Recentrer</button>
        </div>}
        <p role="status">{status}</p>
      </>}
    </div>
  )
}
