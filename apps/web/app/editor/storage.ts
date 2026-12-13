import { emptyLayout, type Layout, parseLayout } from "@breakline/schema";
import type { Unit } from "./format";

export const LAYOUT_KEY = "breakline:layout";
export const UNIT_KEY = "breakline:unit";

/** The parts of window.localStorage this module uses, so tests can pass a stand-in. */
export type KeyValueStore = Pick<Storage, "getItem" | "setItem">;

/** Storage can throw (private browsing, a full quota, blocked cookies); treat that as empty. */
const read = (storage: KeyValueStore, key: string): string | null => {
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
};

const write = (storage: KeyValueStore, key: string, value: string) => {
  try {
    storage.setItem(key, value);
  } catch {
    // Saving is best effort: the layout stays on screen and can still be exported.
  }
};

/**
 * The layout saved in this browser, or an empty default field. `problem` explains why a saved
 * layout was thrown away, so the editor can tell the person.
 */
export const loadLayout = (storage: KeyValueStore): { layout: Layout; problem: string | null } => {
  const raw = read(storage, LAYOUT_KEY);
  if (raw === null) return { layout: emptyLayout(), problem: null };
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    json = undefined;
  }
  const result = parseLayout(json);
  if (result.ok) return { layout: result.layout, problem: null };
  const why =
    result.reason === "newer-version" ? " because it was made by a newer version of Breakline" : "";
  return {
    layout: emptyLayout(),
    problem: `Your saved layout could not be loaded${why}, so you're starting with an empty field.`,
  };
};

export const saveLayout = (storage: KeyValueStore, layout: Layout) =>
  write(storage, LAYOUT_KEY, JSON.stringify(layout));

export const loadUnit = (storage: KeyValueStore): Unit =>
  read(storage, UNIT_KEY) === "m" ? "m" : "ft";

export const saveUnit = (storage: KeyValueStore, unit: Unit) => write(storage, UNIT_KEY, unit);
