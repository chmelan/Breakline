import { type BunkerInstance, feetToMetres, findBunker, metresToFeet } from "@breakline/schema";

/** The unit distances are shown in. Layouts always store metres. */
export type Unit = "ft" | "m";

/** A distance in metres as a number in the display unit, to two decimals. */
export const toDisplay = (m: number, unit: Unit): number => {
  const value = unit === "ft" ? metresToFeet(m) : m;
  return Math.round(value * 100) / 100;
};

/** A number typed in the display unit, back to metres. */
export const fromDisplay = (value: number, unit: Unit): number =>
  unit === "ft" ? feetToMetres(value) : value;

/** A distance with its unit, such as "150 ft" or "45.72 m". */
export const distance = (m: number, unit: Unit): string => `${toDisplay(m, unit)} ${unit}`;

export const bunkerName = (ref: string): string => findBunker(ref)?.name ?? ref;

/** One line describing a placed bunker, used by the list and by screen readers. */
const position = (b: Pick<BunkerInstance, "x" | "y">, unit: Unit): string =>
  `x ${distance(b.x, unit)}, y ${distance(b.y, unit)}`;

export const describeBunker = (
  b: Pick<BunkerInstance, "ref" | "x" | "y" | "rot">,
  unit: Unit,
): string => `${bunkerName(b.ref)}, ${position(b, unit)}, ${Math.round(b.rot)}°`;

/** A bunker's name and position, such as "Can (x 0 ft, y 70 ft)", for messages. */
export const bunkerPlace = (b: Pick<BunkerInstance, "ref" | "x" | "y">, unit: Unit): string =>
  `${bunkerName(b.ref)} (${position(b, unit)})`;
