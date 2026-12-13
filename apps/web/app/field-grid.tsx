import { DEFAULT_FIELD, metresToFeet } from "@breakline/schema";

/** Static preview of the default field. The interactive editor arrives in Phase 1. */
export function FieldGrid() {
  const { width_m, length_m, grid_m } = DEFAULT_FIELD;
  const scale = 12; // pixels per metre
  const w = width_m * scale;
  const h = length_m * scale;
  const cols = Math.round(width_m / grid_m);
  const rows = Math.round(length_m / grid_m);

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      width={w}
      height={h}
      role="img"
      aria-label={`${metresToFeet(length_m)} by ${metresToFeet(width_m)} foot field`}
    >
      <rect width={w} height={h} fill="#2f6b3a" />
      {Array.from({ length: cols + 1 }, (_, i) => (i * w) / cols).map((x) => (
        <line key={`c${x}`} x1={x} x2={x} y1={0} y2={h} stroke="#ffffff33" />
      ))}
      {Array.from({ length: rows + 1 }, (_, i) => (i * h) / rows).map((y) => (
        <line key={`r${y}`} y1={y} y2={y} x1={0} x2={w} stroke="#ffffff33" />
      ))}
      <line x1={0} x2={w} y1={h / 2} y2={h / 2} stroke="#ffffffaa" strokeWidth={2} />
    </svg>
  );
}
