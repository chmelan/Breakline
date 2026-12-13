"use client";

import { STANDARD_BUNKERS } from "@breakline/schema";

export const BUNKER_DRAG_TYPE = "application/x-breakline-bunker";

/** The standard library. Drag an entry onto the field to place it. */
export function Palette() {
  return (
    <section aria-labelledby="palette-heading" className="space-y-2">
      <h2 id="palette-heading" className="text-sm font-semibold text-slate-700">
        Bunkers
      </h2>
      <ul className="grid grid-cols-2 gap-1 lg:grid-cols-1">
        {STANDARD_BUNKERS.map((def) => (
          <li key={def.ref}>
            <button
              type="button"
              draggable
              aria-label={`Add ${def.name}`}
              onDragStart={(e) => {
                e.dataTransfer.setData(BUNKER_DRAG_TYPE, def.ref);
                e.dataTransfer.effectAllowed = "copy";
              }}
              className="w-full cursor-grab rounded border border-slate-300 bg-white px-2 py-1 text-left text-sm hover:bg-slate-100 active:cursor-grabbing"
            >
              {def.name}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
