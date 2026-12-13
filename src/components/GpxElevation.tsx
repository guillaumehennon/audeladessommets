import { useState } from "react";
import type { PointerEvent } from "react";

export type GpxProfilePoint = [
  distance: number,
  elevation: number,
  longitude: number,
  latitude: number,
];

type Props = {
  profile: GpxProfilePoint[][];
  distance: number;
  onPointChange?: (point: GpxProfilePoint) => void;
};

const format = new Intl.NumberFormat("fr-FR", {
  maximumFractionDigits: 2,
});

export default function GpxElevation({
  profile,
  distance,
  onPointChange,
}: Props) {
  const [selected, setSelected] = useState(0);
  const points = profile.flat();

  if (points.length < 2 || distance <= 0) return null;

  const width = 640;
  const left = 55;
  const right = 610;
  const top = 18;
  const bottom = 175;

  const minimum = Math.min(...points.map((p) => p[1]));
  const maximum = Math.max(...points.map((p) => p[1]));

  const step = Math.max(
    50,
    Math.ceil((maximum - minimum) / 250) * 50,
  );

  const low = Math.floor(minimum / step) * step;
  const high = Math.max(
    low + step,
    Math.ceil(maximum / step) * step,
  );

  const x = (km: number) =>
    left + (km / distance) * (right - left);

  const y = (altitude: number) =>
    bottom - ((altitude - low) / (high - low)) * (bottom - top);

  const active = points[Math.min(selected, points.length - 1)];

  function select(index: number) {
    const next = Math.max(0, Math.min(points.length - 1, index));
    setSelected(next);
    onPointChange?.(points[next]);
  }

  function selectFromPointer(event: PointerEvent<SVGSVGElement>) {
    const svg = event.currentTarget;
    const matrix = svg.getScreenCTM();

    if (!matrix) return;

    const pointer = svg.createSVGPoint();
    pointer.x = event.clientX;
    pointer.y = event.clientY;

    const position = pointer.matrixTransform(matrix.inverse()).x;
    const km = (position - left) / (right - left) * distance;

    let nearest = 0;

    for (let i = 1; i < points.length; i++) {
      if (Math.abs(points[i][0] - km) < Math.abs(points[nearest][0] - km)) {
        nearest = i;
      }
    }

    select(nearest);
  }

  const ticks = Array.from(
    { length: Math.round((high - low) / step) + 1 },
    (_, i) => low + i * step,
  );

  return (
    <section className="gpx-elevation" aria-label="Profil altimétrique">
      <p className="gpx-section-title">Profil altimétrique</p>

      <div className="gpx-profile-values">
        <span>Distance : <strong>{format.format(active[0])} km</strong></span>
        <span>Altitude : <strong>{Math.round(active[1])} m</strong></span>
      </div>

      <svg
        viewBox={`0 0 ${width} 220`}
        className="gpx-profile-chart"
        role="img"
        aria-label="Courbe des altitudes selon la distance parcourue"
        onPointerDown={(event) => {
          if (event.pointerType !== "mouse") {
            event.currentTarget.setPointerCapture(event.pointerId);
          }

          selectFromPointer(event);
        }}
        onPointerMove={(event) => {
          if (
            event.pointerType !== "mouse" &&
            !event.currentTarget.hasPointerCapture(event.pointerId)
          ) return;

          selectFromPointer(event);
        }}
      >
        {ticks.map((altitude) => (
          <g key={altitude}>
            <line
              x1={left}
              x2={right}
              y1={y(altitude)}
              y2={y(altitude)}
              className="gpx-profile-grid"
            />
            <text x={left - 8} y={y(altitude) + 4} textAnchor="end">
              {altitude}
            </text>
          </g>
        ))}

        {profile.filter((segment) => segment.length > 1).map((segment, i) => {
          const line = segment.map((p) => `${x(p[0])},${y(p[1])}`).join(" ");
          const first = segment[0];
          const last = segment[segment.length - 1];

          return (
            <g key={i}>
              <polygon
                points={`${x(first[0])},${bottom} ${line} ${x(last[0])},${bottom}`}
                className="gpx-profile-area"
              />
              <polyline points={line} className="gpx-profile-line" />
            </g>
          );
        })}

        {Array.from({ length: 5 }, (_, i) => distance * i / 4).map((km) => (
          <text key={km} x={x(km)} y={bottom + 20} textAnchor="middle">
            {format.format(km)}
          </text>
        ))}

        <text x={(left + right) / 2} y={215} textAnchor="middle">
          Distance (km)
        </text>

        <text x={left} y={10}>Altitude (m)</text>

        <line
          x1={x(active[0])}
          x2={x(active[0])}
          y1={top}
          y2={bottom}
          className="gpx-profile-cursor"
        />

        <circle
          cx={x(active[0])}
          cy={y(active[1])}
          r={5}
          className="gpx-profile-point"
        />
      </svg>

      <input
        className="gpx-profile-slider"
        type="range"
        min={0}
        max={points.length - 1}
        step={1}
        value={Math.min(selected, points.length - 1)}
        onChange={(event) => select(Number(event.target.value))}
        aria-label="Explorer le profil altimétrique"
        aria-valuetext={`${format.format(active[0])} kilomètres, ${Math.round(active[1])} mètres`}
      />
    </section>
  );
}
