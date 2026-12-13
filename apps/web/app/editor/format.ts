import { type BunkerInstance, findBunker, metresToFeet } from "@breakline/schema";

/** Feet, rounded to one decimal, without a trailing ".0". */
export const feet = (m: number): string => `${Math.round(metresToFeet(m) * 10) / 10}`;

export const bunkerName = (ref: string): string => findBunker(ref)?.name ?? ref;

/** One line describing a placed bunker, used by the list and by screen readers. */
export const describeBunker = (b: Pick<BunkerInstance, "ref" | "x" | "y" | "rot">): string =>
  `${bunkerName(b.ref)}, x ${feet(b.x)} ft, y ${feet(b.y)} ft, ${Math.round(b.rot)}°`;
