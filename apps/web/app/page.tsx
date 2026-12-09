import { DEFAULT_FIELD, metresToFeet } from "@breakline/schema";
import { FieldGrid } from "./field-grid";

export default function Home() {
  const ft = (m: number) => Math.round(metresToFeet(m));
  return (
    <main>
      <h1>Breakline</h1>
      <p>
        Default field: {ft(DEFAULT_FIELD.length_m)} x {ft(DEFAULT_FIELD.width_m)} ft,{" "}
        {ft(DEFAULT_FIELD.grid_m)} ft grid.
      </p>
      <FieldGrid />
    </main>
  );
}
