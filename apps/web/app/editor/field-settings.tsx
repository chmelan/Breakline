"use client";

import type { Layout } from "@breakline/schema";
import { type FormEvent, Fragment, useId, useState } from "react";
import { bunkerPlace, fromDisplay, toDisplay, type Unit } from "./format";
import type { FieldProblem } from "./state";
import { buttonClass } from "./ui";

type Size = Pick<Layout["field"], "length_m" | "width_m" | "grid_m">;

const FIELD_NAMES: Record<string, string> = {
  length_m: "Length",
  width_m: "Width",
  grid_m: "Grid",
};

/** Turn a refused resize into sentences a player can act on. */
const describeProblem = (problem: FieldProblem, layout: Layout, unit: Unit): string => {
  if (problem.reason === "blocked") {
    const places = layout.bunkers
      .filter((b) => problem.blocking.includes(b.id))
      .map((b) => bunkerPlace(b, unit));
    return `That size would leave ${places.join(", ")} off the field. Move or delete ${places.length === 1 ? "it" : "them"} first.`;
  }
  return problem.errors
    .map((e) => {
      const [path, ...rest] = e.split(": ");
      const name = path ? FIELD_NAMES[path] : undefined;
      return name ? `${name}: ${rest.join(": ")}` : e;
    })
    .join(" ");
};

interface FieldSettingsProps {
  layout: Layout;
  unit: Unit;
  problem: FieldProblem | null;
  onResize: (size: Size) => void;
  onUnit: (unit: Unit) => void;
}

/** The field's length, width and grid, and the unit everything is shown in. */
export function FieldSettings({ layout, unit, problem, onResize, onUnit }: FieldSettingsProps) {
  const { field } = layout;
  return (
    <section aria-labelledby="field-heading" className="space-y-2">
      <h2 id="field-heading" className="text-sm font-semibold text-slate-700">
        Field
      </h2>
      <fieldset className="flex gap-3 text-sm text-slate-700">
        <legend className="sr-only">Units</legend>
        {(
          [
            ["ft", "Feet"],
            ["m", "Metres"],
          ] as const
        ).map(([value, label]) => (
          <label key={value} className="flex items-center gap-1">
            <input
              type="radio"
              name="unit"
              value={value}
              checked={unit === value}
              onChange={() => onUnit(value)}
            />
            {label}
          </label>
        ))}
      </fieldset>
      {/* Remounting on a new size or unit resets the inputs to what the layout holds now. */}
      <SizeForm
        key={`${unit}:${field.length_m}:${field.width_m}:${field.grid_m}`}
        size={field}
        unit={unit}
        onResize={onResize}
      />
      {problem && (
        <p role="alert" className="text-sm text-red-700">
          {describeProblem(problem, layout, unit)}
        </p>
      )}
    </section>
  );
}

interface SizeFormProps {
  size: Size;
  unit: Unit;
  onResize: (size: Size) => void;
}

function SizeForm({ size, unit, onResize }: SizeFormProps) {
  const id = useId();
  const [values, setValues] = useState({
    length_m: String(toDisplay(size.length_m, unit)),
    width_m: String(toDisplay(size.width_m, unit)),
    grid_m: String(toDisplay(size.grid_m, unit)),
  });
  const submit = (e: FormEvent) => {
    e.preventDefault();
    // An empty or unreadable box becomes 0, which the schema refuses with a clear message.
    const metres = (v: string) => fromDisplay(Number(v) || 0, unit);
    onResize({
      length_m: metres(values.length_m),
      width_m: metres(values.width_m),
      grid_m: metres(values.grid_m),
    });
  };
  return (
    <form onSubmit={submit} className="grid grid-cols-[auto_1fr] items-center gap-x-2 gap-y-1">
      {(Object.keys(FIELD_NAMES) as (keyof Size)[]).map((key) => (
        <Fragment key={key}>
          <label htmlFor={`${id}-${key}`} className="text-sm text-slate-700">
            {FIELD_NAMES[key]}
          </label>
          <span className="flex items-center gap-1">
            <input
              id={`${id}-${key}`}
              type="number"
              inputMode="decimal"
              step="any"
              min="0"
              value={values[key]}
              onChange={(e) => setValues({ ...values, [key]: e.target.value })}
              className="w-20 rounded border border-slate-300 px-2 py-1"
            />
            <span className="text-xs text-slate-500">{unit}</span>
          </span>
        </Fragment>
      ))}
      <button type="submit" className={`${buttonClass} col-span-2 justify-self-start`}>
        Apply size
      </button>
    </form>
  );
}
