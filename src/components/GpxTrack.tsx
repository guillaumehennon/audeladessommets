import { useEffect, useRef, useState } from "react";
import GpxMap from "@/components/GpxMap";
import GpxElevation from "@/components/GpxElevation";
import type { GpxProfilePoint } from "@/components/GpxElevation";
import Icon from "@/components/SiteIcon";

type GpxStatistics = {
  distanceKm: number;
  ascentM: number | null;
  descentM: number | null;
  minElevationM: number | null;
  maxElevationM: number | null;
  profile: GpxProfilePoint[][];
};

type Props = {
  file: string;
  title: string;
  duration?: string;
};

const format = new Intl.NumberFormat("fr-FR", {
  maximumFractionDigits: 2,
});

function meters(value: number | null, prefix = "") {
  return value === null ? "—" : `${prefix}${format.format(value)} m`;
}

export default function GpxTrack({ file, title, duration }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [nearViewport, setNearViewport] = useState(false);

  useEffect(() => {
    const element = trackRef.current;
    if (!element) return;

    if (!("IntersectionObserver" in window)) {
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
      { rootMargin: "300px" }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  const [stats, setStats] = useState<GpxStatistics | null>(null);
  const [failed, setFailed] = useState(false);
  const [selectedPoint, setSelectedPoint] =
    useState<GpxProfilePoint | null>(null);

  useEffect(() => {
    if (!nearViewport) return;

    const controller = new AbortController();

    setStats(null);
    setSelectedPoint(null);
    setFailed(false);

    async function load() {
      try {
        const response = await fetch(`/gpx/${file}.stats.json`, {
          signal: controller.signal,
        });

        if (!response.ok) throw new Error("Statistiques indisponibles");

        const data: GpxStatistics = await response.json();

        if (!Number.isFinite(data.distanceKm) || !Array.isArray(data.profile)) {
          throw new Error("Statistiques invalides");
        }

        if (!controller.signal.aborted) setStats(data);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }

    void load();

    return () => controller.abort();
  }, [file, nearViewport]);

  const items = stats ? [
    { label: "Distance", value: `${format.format(stats.distanceKm)} km` },
    { label: "Dénivelé positif", value: meters(stats.ascentM, "+") },
    { label: "Dénivelé négatif", value: meters(stats.descentM, "−") },
    { label: "Altitude minimale", value: meters(stats.minElevationM) },
    { label: "Altitude maximale", value: meters(stats.maxElevationM) },
    ...(duration ? [{ label: "Durée", value: duration }] : []),
  ] : [];

  return (
    <div ref={trackRef} className="gpx-track" aria-label={`Itinéraire — ${title}`}>
      {stats ? (
        <div className="track-stats">
          {items.map((item) => (
            <div className="track-stat" key={item.label}>
              <strong>{item.value}</strong>
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      ) : (
        <p className="gpx-track-note" role="status">
          {failed
            ? "Statistiques momentanément indisponibles."
            : "Chargement des statistiques…"}
        </p>
      )}

      <GpxMap
        file={`/gpx/${file}.geojson`}
        selectedPoint={selectedPoint ?? stats?.profile[0]?.[0]}
        profile={stats?.profile}
      />

      {stats && (
        <GpxElevation
          key={file}
          profile={stats.profile}
          distance={stats.distanceKm}
          onPointChange={setSelectedPoint}
        />
      )}

      <a
        className="text-link track-download"
        href={`/gpx/${file}.gpx`}
        aria-label={`Télécharger le GPX — ${title}`}
        download
      >
        Télécharger le GPX
        <Icon name="download" />
      </a>

      <p className="gpx-track-note">
        Statistiques estimées à partir de la trace GPS.
      </p>
    </div>
  );
}
