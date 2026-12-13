"use client";

import type { Symmetry } from "@breakline/schema";

export const SYMMETRY_LABELS: Record<Symmetry, string> = {
  "mirror-y": "Mirror across the 50",
  "mirror-x": "Mirror side to side",
  "rotate-180": "Rotate around the centre",
  none: "None",
};

interface ToolbarProps {
  symmetry: Symmetry;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onSymmetry: (symmetry: Symmetry) => void;
}

const buttonClass =
  "rounded border border-slate-300 bg-white px-2 py-1 text-sm hover:bg-slate-100 disabled:opacity-40";

/** Undo, redo and the layout's symmetry. */
export function Toolbar({ symmetry, canUndo, canRedo, onUndo, onRedo, onSymmetry }: ToolbarProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" className={buttonClass} disabled={!canUndo} onClick={onUndo}>
        Undo
      </button>
      <button type="button" className={buttonClass} disabled={!canRedo} onClick={onRedo}>
        Redo
      </button>
      <label className="ml-auto flex items-center gap-2 text-sm text-slate-700">
        Symmetry
        <select
          value={symmetry}
          onChange={(e) => onSymmetry(e.target.value as Symmetry)}
          className="rounded border border-slate-300 bg-white px-2 py-1"
        >
          {(Object.keys(SYMMETRY_LABELS) as Symmetry[]).map((s) => (
            <option key={s} value={s}>
              {SYMMETRY_LABELS[s]}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
