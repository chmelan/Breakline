"use client";

import type { Layout } from "@breakline/schema";
import { describeBunker, type Unit } from "./format";

interface BunkerListProps {
  layout: Layout;
  selectedId: string | null;
  unit: Unit;
  onSelect: (id: string) => void;
}

/** Every placed bunker as text, so the layout can be read and chosen without the canvas. */
export function BunkerList({ layout, selectedId, unit, onSelect }: BunkerListProps) {
  return (
    <section aria-labelledby="list-heading" className="space-y-2">
      <h2 id="list-heading" className="text-sm font-semibold text-slate-700">
        Placed ({layout.bunkers.length})
      </h2>
      {layout.bunkers.length === 0 && (
        <p className="text-sm text-slate-500">Drag a bunker from Bunkers onto the field.</p>
      )}
      <ol aria-label="Placed bunkers" className="space-y-1">
        {layout.bunkers.map((b) => (
          <li key={b.id}>
            <button
              type="button"
              data-id={b.id}
              aria-pressed={b.id === selectedId}
              onClick={() => onSelect(b.id)}
              className="w-full rounded px-2 py-1 text-left text-sm hover:bg-slate-100 aria-pressed:bg-amber-100"
            >
              {describeBunker(b, unit)}
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}
