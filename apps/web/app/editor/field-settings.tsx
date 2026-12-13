"use client";

import type { FieldSize } from "@breakline/geometry";
import type { Layout } from "@breakline/schema";
import { type FormEvent, Fragment, useId, useState } from "react";
import {
  describeFieldProblem,
  FIELD_KEYS,
  FIELD_NAMES,
  formValues,
  sizeFromForm,
} from "./field-form";
import type { Unit } from "./format";
import type { FieldProblem } from "./state";
import { buttonClass } from "./ui";

const UNITS = [
  ["ft", "Feet"],
  ["m", "Metres"],
] as const;

interface FieldSettingsProps {
  layout: Layout;
  unit: Unit;
  problem: FieldProblem | null;
  onResize: (size: FieldSize) => void;
  onUnit: (unit: Unit) => void;
}

/** The field's length, width and grid, and the unit everything is shown in. */
export function FieldSettings({ layout, unit, problem, onResize, onUnit }: FieldSettingsProps) {
  const { field } = layout;
  const unitName = useId();
  // The size last tried, so a refusal can say which box is wrong.
  const [tried, setTried] = useState<FieldSize>(field);
  const resize = (size: FieldSize) => {
    setTried(size);
    onResize(size);
  };
  return (
    <section aria-labelledby="field-heading" className="space-y-2">
      <h2 id="field-heading" className="text-sm font-semibold text-slate-700">
        Field
      </h2>
      <fieldset className="flex gap-3 text-sm text-slate-700">
        <legend className="sr-only">Units</legend>
        {UNITS.map(([value, label]) => (
          <label key={value} className="flex items-center gap-1">
            <input
              type="radio"
              name={unitName}
              value={value}
              checked={unit === value}
              onChange={() => onUnit(value)}
            />
            {label}
          </label>
        ))}
      </fieldset>
      {/* Remounting on a new size or unit resets the boxes to what the layout holds now. */}
      <SizeForm
        key={`${unit}:${field.length_m}:${field.width_m}:${field.grid_m}`}
        size={field}
        unit={unit}
        onResize={resize}
      />
      {problem && (
        <div role="alert">
          <ul className="space-y-1 text-sm text-red-700">
            {describeFieldProblem(problem, tried, layout, unit).map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

interface SizeFormProps {
  size: FieldSize;
  unit: Unit;
  onResize: (size: FieldSize) => void;
}

function SizeForm({ size, unit, onResize }: SizeFormProps) {
  const id = useId();
  const [values, setValues] = useState(() => formValues(size, unit));
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onResize(sizeFromForm(values, size, unit));
  };
  return (
    <form onSubmit={submit} className="grid grid-cols-[auto_1fr] items-center gap-x-2 gap-y-1">
      {FIELD_KEYS.map((key) => (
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
