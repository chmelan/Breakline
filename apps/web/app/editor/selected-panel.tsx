"use client";

import type { BunkerInstance } from "@breakline/schema";
import { useState } from "react";
import { bunkerName } from "./format";

export const ROTATE_STEP = 15;

interface SelectedPanelProps {
  bunker: BunkerInstance;
  onRotateBy: (degrees: number) => void;
  onRotateTo: (degrees: number) => void;
  onDelete: () => void;
}

const buttonClass = "rounded border border-slate-300 bg-white px-2 py-1 text-sm hover:bg-slate-100";

/** Controls for the selected bunker. Each one also has a keyboard shortcut. */
export function SelectedPanel({ bunker, onRotateBy, onRotateTo, onDelete }: SelectedPanelProps) {
  return (
    <section
      aria-labelledby="selected-heading"
      className="space-y-2 rounded border border-slate-200 p-2"
    >
      <h2 id="selected-heading" className="text-sm font-semibold text-slate-700">
        Selected: {bunkerName(bunker.ref)}
      </h2>
      {/* Re-mount the input whenever the rotation changes elsewhere, so it shows the new value. */}
      <RotationInput key={`${bunker.id}:${bunker.rot}`} rot={bunker.rot} onCommit={onRotateTo} />
      <div className="flex flex-wrap gap-1">
        <button
          type="button"
          className={buttonClass}
          onClick={() => onRotateBy(-ROTATE_STEP)}
          aria-keyshortcuts="Shift+R"
        >
          ⟲ {ROTATE_STEP}°
        </button>
        <button
          type="button"
          className={buttonClass}
          onClick={() => onRotateBy(ROTATE_STEP)}
          aria-keyshortcuts="R"
        >
          ⟳ {ROTATE_STEP}°
        </button>
        <button
          type="button"
          className={`${buttonClass} text-red-700`}
          onClick={onDelete}
          aria-keyshortcuts="Delete"
        >
          Delete
        </button>
      </div>
      <p className="text-xs text-slate-500">
        Keys: R / Shift+R rotate, arrows nudge, Delete removes, Ctrl+Z undoes.
      </p>
    </section>
  );
}

function RotationInput({ rot, onCommit }: { rot: number; onCommit: (degrees: number) => void }) {
  const [value, setValue] = useState(String(Math.round(rot)));
  const commit = () => {
    const n = Number(value);
    if (value.trim() !== "" && Number.isFinite(n)) onCommit(n);
    else setValue(String(Math.round(rot)));
  };
  return (
    <label className="flex items-center gap-2 text-sm">
      Rotation (degrees)
      <input
        type="number"
        step={ROTATE_STEP}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") commit();
        }}
        className="w-20 rounded border border-slate-300 px-2 py-1"
      />
    </label>
  );
}
