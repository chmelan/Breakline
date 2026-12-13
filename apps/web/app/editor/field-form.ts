import type { FieldSize } from "@breakline/geometry";
import { FIELD_MAX_M, type Layout } from "@breakline/schema";
import { bunkerPlace, distance, fromDisplay, toDisplay, type Unit } from "./format";
import type { FieldProblem } from "./state";

/** What the person sees in each box of the field size form. */
export type FormValues = Record<keyof FieldSize, string>;

export const FIELD_NAMES: Record<keyof FieldSize, string> = {
  length_m: "Length",
  width_m: "Width",
  grid_m: "Grid",
};

export const FIELD_KEYS = Object.keys(FIELD_NAMES) as (keyof FieldSize)[];

export const formValues = (size: FieldSize, unit: Unit): FormValues => ({
  length_m: String(toDisplay(size.length_m, unit)),
  width_m: String(toDisplay(size.width_m, unit)),
  grid_m: String(toDisplay(size.grid_m, unit)),
});

/**
 * The size to apply. A box the person left alone keeps the exact stored value, because the
 * box shows it rounded and converting it back would nudge the field by a fraction.
 * An empty or unreadable box becomes 0, which the schema refuses with a clear message.
 */
export const sizeFromForm = (values: FormValues, current: FieldSize, unit: Unit): FieldSize => {
  const shown = formValues(current, unit);
  const read = (key: keyof FieldSize) =>
    values[key] === shown[key] ? current[key] : fromDisplay(Number(values[key]) || 0, unit);
  return { length_m: read("length_m"), width_m: read("width_m"), grid_m: read("grid_m") };
};

/** Turn a refused resize into sentences a player can act on, in their display unit. */
export const describeFieldProblem = (
  problem: FieldProblem,
  tried: FieldSize,
  layout: Layout,
  unit: Unit,
): string[] => {
  if (problem.reason === "blocked") {
    const places = layout.bunkers
      .filter((b) => problem.blocking.includes(b.id))
      .map((b) => bunkerPlace(b, unit));
    const them = places.length === 1 ? "it" : "them";
    return [
      `That size would leave ${places.join(", ")} off the field. Move or delete ${them} first.`,
    ];
  }
  // Check the values directly rather than reading the schema's wording.
  const messages = FIELD_KEYS.flatMap((key) => {
    const value = tried[key];
    if (!(value > 0)) return [`${FIELD_NAMES[key]} must be more than 0.`];
    if (key !== "grid_m" && value > FIELD_MAX_M) {
      return [`${FIELD_NAMES[key]} can be at most ${distance(FIELD_MAX_M, unit)}.`];
    }
    return [];
  });
  return messages.length > 0 ? messages : problem.errors;
};
