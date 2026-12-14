import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";

import type { GpxProfilePoint } from "@/components/GpxElevation";

type Props = {
  file: string;
  selectedPoint?: GpxProfilePoint | null;
  profile?: GpxProfilePoint[][];
};

function slopeColor(slope: number) {
  if (slope < 5) return "#398451";
  if (slope < 10) return "#a1a936";
  if (slope < 15) return "#e5b43b";
  if (slope < 25) return "#e58235";
  return "#b94a48";
}

export default function GpxMap({ file, selectedPoint, profile }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const slopeLayer = useRef<import("leaflet").LayerGroup | null>(null);
  const positionMarker = useRef<import("leaflet").CircleMarker | null>(null);
  const recenter = useRef<(() => void) | null>(null);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(true);
  const [nearViewport, setNearViewport] = useState(false);
  const [status, setStatus] = useState("");

  // Chargement differe a proximite de la zone visible
  useEffect(() => {
    if (!open || nearViewport || !container.current) return;

    if (typeof IntersectionObserver === "undefined") {
      setNearViewport(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: "300px 0px" }
    );

    observer.observe(container.current);

    return () => observer.disconnect();
  }, [open, nearViewport]);

  useEffect(() => {
    if (!open || !nearViewport || !container.current) return;
    const element = container.current;
    const controller = new AbortController();
    let map: import("leaflet").Map | undefined;
    let cancelled = false;
    setReady(false);
    setStatus("Chargement de la carte…");
    const timeout = window.setTimeout(() => {
      controller.abort();
      if (!cancelled)
        setStatus("Chargement trop long. Fermez puis rouvrez la carte.");
    }, 15000);

    async function load() {
      try {
        const L = await import("leaflet");
        const response = await fetch(file, { signal: controller.signal });
        if (!response.ok) throw new Error("Trace indisponible");
        const data = await response.json();
        if (cancelled || controller.signal.aborted) return;
        map = L.map(element, { scrollWheelZoom: false });

        // Zoom a la molette apres interaction volontaire
        map.on("click", () => {
          map?.scrollWheelZoom.enable();
        });

        map.on("mouseout", () => {
          map?.scrollWheelZoom.disable();
        });
        const standard = L.tileLayer(
          "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
          {
            referrerPolicy: "strict-origin-when-cross-origin",
            maxZoom: 19,
            attribution:
              '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          },
        );
        const topo = L.tileLayer(
          "https://tile.opentopomap.org/{z}/{x}/{y}.png",
          {
            maxNativeZoom: 17,
            maxZoom: 19,
            attribution:
              '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, SRTM | &copy; <a href="https://opentopomap.org">OpenTopoMap</a> (<a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA</a>)',
          },
        );

        // ======================================================
        // Fond cartographique adapté à l'environnement
        // ======================================================

        const defaultLayer = import.meta.env.DEV ? topo : standard;

        defaultLayer.addTo(map);

        L.geoJSON(data, {
          interactive: false,
          style: { color: "#ffffff", weight: 9, opacity: 1 },
        }).addTo(map);
        const trace = L.geoJSON(data, {
          style: { color: "#1565e8", weight: 5, opacity: 1 },
        }).addTo(map);
        const bounds = trace.getBounds();
        if (!bounds.isValid()) throw new Error("Trace vide");
        map.fitBounds(bounds, { padding: [20, 20], maxZoom: 15 });
        L.control
          .layers({ Standard: standard, Topographique: topo }, undefined, {
            position: "topright",
          })
          .addTo(map);
        const points: import("leaflet").LatLng[] = [];
        trace.eachLayer((layer) => {
          if (layer instanceof L.Polyline && !(layer instanceof L.Polygon)) {
            const collect = (
              items: ReturnType<import("leaflet").Polyline["getLatLngs"]>,
            ) => {
              for (const item of items) {
                if (Array.isArray(item)) collect(item);
                else points.push(item);
              }
            };
            collect(layer.getLatLngs());
          }
        });
        const start = points[0];
        const end = points[points.length - 1];
        if (start && end) {
          L.circleMarker(start, {
            radius: 8,
            color: "#fff",
            weight: 2,
            fillColor: "#398451",
            fillOpacity: 1,
          })
            .addTo(map)
            .bindPopup("Départ");
          L.circleMarker(end, {
            radius: start.equals(end) ? 4 : 8,
            color: "#fff",
            weight: 2,
            fillColor: "#b94a48",
            fillOpacity: 1,
          })
            .addTo(map)
            .bindPopup(start.equals(end) ? "Départ et arrivée" : "Arrivée");
        }
        slopeLayer.current = L.layerGroup().addTo(map);

        positionMarker.current = L.circleMarker([0, 0], {
          radius: 8,
          color: "#ffffff",
          weight: 3,
          fillColor: "#795422",
          fillOpacity: 0,
          opacity: 0,
          interactive: false,
        }).addTo(map);

        recenter.current = () =>
          map?.fitBounds(bounds, { padding: [20, 20], maxZoom: 15 });
        recenter.current();
        setReady(true);
        setStatus("");
      } catch (error) {
        if (!cancelled) {
          console.error("GpxMap:", error);
          try {
            map?.remove();
          } catch (cleanupError) {
            console.error("GpxMap cleanup:", cleanupError);
          }
          slopeLayer.current = null;
          positionMarker.current = null;
          map = undefined;
          recenter.current = null;
          setReady(false);
          setStatus(
            controller.signal.aborted
              ? "Chargement trop long. Fermez puis rouvrez la carte."
              : "Carte indisponible. Vous pouvez télécharger la trace GPX.",
          );
        }
      } finally {
        window.clearTimeout(timeout);
      }
    }
    void load();
    return () => {
      cancelled = true;
      slopeLayer.current = null;
      positionMarker.current = null;
      recenter.current = null;
      window.clearTimeout(timeout);
      controller.abort();
      try {
        map?.remove();
      } catch (error) {
        console.error("GpxMap cleanup:", error);
      }
    };
  }, [open, file, nearViewport]);

  // Coloration selon la pente moyenne entre deux points
  useEffect(() => {
    const layer = slopeLayer.current;

    if (!open || !ready || !layer) return;

    layer.clearLayers();

    if (!profile?.length) return;

    const segments = profile;
    let cancelled = false;

    async function addSlopes() {
      const L = await import("leaflet");

      if (cancelled || slopeLayer.current !== layer) return;

      for (const segment of segments) {
        for (let i = 1; i < segment.length; i++) {
          const before = segment[i - 1];
          const after = segment[i];

          const distance = (after[0] - before[0]) * 1000;

          if (distance <= 0) continue;

          const slope =
            Math.abs(after[1] - before[1]) / distance * 100;

          if (!Number.isFinite(slope)) continue;

          L.polyline(
            [
              [before[3], before[2]],
              [after[3], after[2]],
            ],
            {
              color: slopeColor(slope),
              weight: 5,
              opacity: 1,
              interactive: false,
              lineCap: "round",
            },
          ).addTo(layer!);
        }
      }

      positionMarker.current?.bringToFront();
    }

    void addSlopes();

    return () => {
      cancelled = true;
      layer.clearLayers();
    };
  }, [open, ready, profile, file]);

  // Synchronisation sans reconstruire la carte Leaflet
  useEffect(() => {
    const marker = positionMarker.current;

    if (!open || !ready || !marker) return;

    if (!selectedPoint) {
      marker.setStyle({ opacity: 0, fillOpacity: 0 });
      return;
    }

    const [, , longitude, latitude] = selectedPoint;

    marker.setLatLng([latitude, longitude]);
    marker.setStyle({ opacity: 1, fillOpacity: 1 });
    marker.bringToFront();
  }, [open, ready, selectedPoint]);

  return (
    <div className="gpx-map-panel">
      <button
        type="button"
        className="button button-gold"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {open ? "Masquer la carte" : "Explorer la carte"}
      </button>
      {open && (
        <>
          <div
            ref={container}
            className="gpx-map"
            role="region"
            aria-label="Carte interactive de randonnée"
          />
          {ready && (
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: "12px",
                marginTop: "12px",
              }}
            >
              <span style={{ fontSize: "13px" }}>
                <span style={{ color: "#398451" }} aria-hidden="true">
                  ●{" "}
                </span>
                Départ
              </span>
              <span style={{ fontSize: "13px" }}>
                <span style={{ color: "#b94a48" }} aria-hidden="true">
                  ●{" "}
                </span>
                Arrivée
              </span>
              <span style={{ fontSize: "13px" }}>
                <span style={{ color: "#795422" }} aria-hidden="true">
                  ●{" "}
                </span>
                Position sur le profil
              </span>
              <button
                type="button"
                className="button button-gold"
                onClick={() => recenter.current?.()}
              >
                Recentrer
              </button>
            </div>
          )}
          {ready && profile?.some((segment) => segment.length > 1) && (
            <div className="gpx-slope-legend">
              <p>Pente moyenne estimée</p>
              <div className="gpx-slope-scale">
                {[
                  ["#398451", "0–5 %"],
                  ["#a1a936", "5–10 %"],
                  ["#e5b43b", "10–15 %"],
                  ["#e58235", "15–25 %"],
                  ["#b94a48", "≥ 25 %"],
                ].map(([color, label]) => (
                  <span key={label}>
                    <i style={{ backgroundColor: color }} aria-hidden="true" />
                    {label}
                  </span>
                ))}
              </div>
            </div>
          )}
          <p role="status">
            {nearViewport ? status : "La carte se chargera automatiquement…"}
          </p>
        </>
      )}
    </div>
  );
}
