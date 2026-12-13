import { DEFAULT_FIELD, metresToFeet } from "@breakline/schema";
import { FieldGrid } from "./field-grid";

export default function Home() {
  const ft = (m: number) => Math.round(metresToFeet(m));
  return (
    <main className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-3xl font-bold tracking-tight">Breakline</h1>
      <p className="text-slate-600">
        Default field: {ft(DEFAULT_FIELD.length_m)} x {ft(DEFAULT_FIELD.width_m)} ft,{" "}
        {ft(DEFAULT_FIELD.grid_m)} ft grid.
      </p>
      <div className="inline-block overflow-hidden rounded-lg shadow">
        <FieldGrid />
      </div>
    </main>
  );
}
