"use client";

import { normaliseDegrees } from "@breakline/geometry";
import type { BunkerInstance } from "@breakline/schema";
import { useEffect, useState } from "react";
import { bunkerName } from "./format";
import { ROTATE_STEP } from "./state";
import { buttonClass } from "./ui";

type Step = -1 | 0 | 1;

interface SelectedPanelProps {
  bunker: BunkerInstance;
  onRotateBy: (degrees: number) => void;
  onRotateTo: (degrees: number) => void;
  onNudge: (dx: Step, dy: Step) => void;
  onDelete: () => void;
}

/** Controls for the selected bunker. Each one also has a keyboard shortcut. */
export function SelectedPanel({
  bunker,
  onRotateBy,
  onRotateTo,
  onNudge,
  onDelete,
}: SelectedPanelProps) {
  return (
    <section
      aria-labelledby="selected-heading"
      className="space-y-2 rounded border border-slate-200 p-2"
    >
      <h2 id="selected-heading" className="text-sm font-semibold text-slate-700">
        Selected: {bunkerName(bunker.ref)}
      </h2>
      <RotationInput id={bunker.id} rot={bunker.rot} onCommit={onRotateTo} />
      <div className="flex flex-wrap gap-1">
        <button
          type="button"
          className={buttonClass}
          onClick={() => onRotateBy(-ROTATE_STEP)}
          aria-label={`Rotate ${ROTATE_STEP} degrees anticlockwise`}
          aria-keyshortcuts="Shift+R"
        >
          ⟲ {ROTATE_STEP}°
        </button>
        <button
          type="button"
          className={buttonClass}
          onClick={() => onRotateBy(ROTATE_STEP)}
          aria-label={`Rotate ${ROTATE_STEP} degrees clockwise`}
          aria-keyshortcuts="R"
        >
          ⟳ {ROTATE_STEP}°
        </button>
        <button
          type="button"
          className={`${buttonClass} text-red-700`}
          onClick={onDelete}
          aria-keyshortcuts="Delete Backspace"
        >
          Delete
        </button>
      </div>
      <fieldset className="flex gap-1">
        <legend className="sr-only">Nudge one snap step</legend>
        <button
          type="button"
          className={buttonClass}
          aria-label="Nudge left"
          aria-keyshortcuts="ArrowLeft"
          onClick={() => onNudge(0, -1)}
        >
          ←
        </button>
        <button
          type="button"
          className={buttonClass}
          aria-label="Nudge up"
          aria-keyshortcuts="ArrowUp"
          onClick={() => onNudge(-1, 0)}
        >
          ↑
        </button>
        <button
          type="button"
          className={buttonClass}
          aria-label="Nudge down"
          aria-keyshortcuts="ArrowDown"
          onClick={() => onNudge(1, 0)}
        >
          ↓
        </button>
        <button
          type="button"
          className={buttonClass}
          aria-label="Nudge right"
          aria-keyshortcuts="ArrowRight"
          onClick={() => onNudge(0, 1)}
        >
          →
        </button>
      </fieldset>
      <p className="text-xs text-slate-500">
        Keys: R / Shift+R rotate, arrows nudge, Delete removes, Ctrl+Z (Cmd+Z on a Mac) undoes.
      </p>
    </section>
  );
}

function RotationInput({
  id,
  rot,
  onCommit,
}: {
  id: string;
  rot: number;
  onCommit: (degrees: number) => void;
}) {
  const [value, setValue] = useState(String(Math.round(rot)));
  // Show the new value when the rotation changes elsewhere (keys, buttons, undo, a new selection).
  // biome-ignore lint/correctness/useExhaustiveDependencies: id is a trigger, not a value read here
  useEffect(() => setValue(String(Math.round(rot))), [rot, id]);
  const commit = () => {
    const n = Number(value);
    if (value.trim() === "" || !Number.isFinite(n)) {
      setValue(String(Math.round(rot)));
      return;
    }
    setValue(String(Math.round(normaliseDegrees(n)))); // 370 shows as 10
    onCommit(n);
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
