import {
  addBunker,
  deleteBunker,
  type FieldSize,
  isOnAxis,
  isOnField,
  mirrorPlacement,
  moveBunker,
  normaliseDegrees,
  resizeField,
  rotateBunker,
  setSymmetry,
  snapPoint,
  snapStep,
} from "@breakline/geometry";
import type { Layout, Symmetry } from "@breakline/schema";

export type FieldPoint = { x: number; y: number };

/** How many changes undo can step back through. */
export const HISTORY_LIMIT = 100;

/**
 * Everything the editor knows. `layout` is the current committed layout, `past` and `future` are
 * the undo and redo stacks (newest last in `past`, next-to-redo first in `future`). `draft` holds
 * the layout while a drag is in progress, so a whole drag commits as one change.
 */
export interface EditorState {
  past: Layout[];
  layout: Layout;
  future: Layout[];
  draft: Layout | null;
  selectedId: string | null;
  /** Why the last field resize was refused, until the next change. */
  fieldProblem: FieldProblem | null;
}

export type FieldProblem =
  | { reason: "invalid"; errors: string[] }
  | { reason: "blocked"; blocking: string[] };

type Step = -1 | 0 | 1;

/** Degrees one press of a rotate key or button turns a bunker. */
export const ROTATE_STEP = 15;

/** New ids travel in the action so the reducer stays pure: one for the bunker, one for a twin. */
type Ids = readonly [string, string];

export type EditorAction =
  | { type: "place"; ref: string; at: FieldPoint; free: boolean; ids: Ids }
  | { type: "placeNearCentre"; ref: string; ids: Ids }
  | { type: "select"; id: string | null }
  | { type: "dragMove"; id: string; to: FieldPoint; free: boolean }
  | { type: "dragEnd" }
  | { type: "rotateBy"; degrees: number }
  | { type: "rotateTo"; degrees: number }
  /** Move the selected bunker one snap step along field x and/or y. */
  | { type: "nudge"; dx: Step; dy: Step }
  | { type: "deleteSelected" }
  | { type: "setSymmetry"; symmetry: Symmetry }
  | { type: "resizeField"; size: FieldSize }
  /** Replace the whole layout as one undoable change: New layout, or an imported file. */
  | { type: "replaceLayout"; layout: Layout }
  | { type: "undo" }
  | { type: "redo" };

export const initialEditorState = (layout: Layout): EditorState => ({
  past: [],
  layout,
  future: [],
  draft: null,
  selectedId: null,
  fieldProblem: null,
});

/** The layout to draw: the drag in progress if there is one, else the committed layout. */
export const viewLayout = (state: EditorState): Layout => state.draft ?? state.layout;

export const canUndo = (state: EditorState): boolean => state.past.length > 0;
export const canRedo = (state: EditorState): boolean => state.future.length > 0;

const snapUnlessFree = (p: FieldPoint, free: boolean, grid_m: number) =>
  free ? p : snapPoint(p, grid_m);

const idSource = (ids: Ids) => {
  const queue = [...ids];
  return () => queue.shift() ?? "";
};

/** Keep the selection only if that bunker still exists. */
const keepSelection = (layout: Layout, id: string | null) =>
  id !== null && layout.bunkers.some((b) => b.id === id) ? id : null;

/** Layouts are small JSON documents, so comparing their JSON is a cheap, exact equality check. */
const sameLayout = (a: Layout, b: Layout) => a === b || JSON.stringify(a) === JSON.stringify(b);

/**
 * Record `next` as a new change: push the current layout onto undo and clear redo. A change that
 * changes nothing (a nudge into the edge, a drag back to where it started) is not recorded.
 */
const commit = (state: EditorState, next: Layout, selectedId = state.selectedId): EditorState => {
  if (sameLayout(next, state.layout))
    return { ...state, draft: null, selectedId, fieldProblem: null };
  return {
    past: [...state.past, state.layout].slice(-HISTORY_LIMIT),
    layout: next,
    future: [],
    draft: null,
    selectedId: keepSelection(next, selectedId),
    fieldProblem: null,
  };
};

/**
 * Where a keyboard-added bunker goes: the free snapped point on the home half nearest to one grid
 * square from the centre. "Free" means no bunker (or the twin it would get) lands within a snap step.
 */
export const nearestFreePoint = (layout: Layout): FieldPoint | null => {
  const { grid_m, width_m, length_m } = layout.field;
  const step = snapStep(grid_m);
  const target = { x: 0, y: -grid_m };
  const taken = (p: FieldPoint) =>
    // A bunker less than one snap step away counts as in the way (0.99 absorbs rounding).
    layout.bunkers.some((b) => Math.hypot(b.x - p.x, b.y - p.y) < step * 0.99);
  const takenTwin = (p: FieldPoint) => {
    const twin = mirrorPlacement({ ...p, rot: 0 }, layout.symmetry);
    return twin !== null && taken(twin);
  };
  const candidates: FieldPoint[] = [];
  for (let x = -width_m / 2; x <= width_m / 2 + 1e-9; x += step) {
    for (let y = -length_m / 2; y <= -step + 1e-9; y += step) {
      candidates.push(snapPoint({ x, y }, grid_m));
    }
  }
  const dist = (p: FieldPoint) => Math.hypot(p.x - target.x, p.y - target.y);
  candidates.sort((a, b) => dist(a) - dist(b));
  return (
    candidates.find(
      (p) =>
        isOnField(p, layout.field) &&
        !isOnAxis(p, layout.symmetry, grid_m) &&
        !taken(p) &&
        !takenTwin(p),
    ) ?? null
  );
};

const withSelected = (state: EditorState, fn: (layout: Layout, id: string) => Layout) => {
  const id = state.selectedId;
  if (id === null) return state;
  return commit(state, fn(state.layout, id));
};

export const editorReducer = (state: EditorState, action: EditorAction): EditorState => {
  switch (action.type) {
    case "place": {
      // Check the drop point itself: snapping could pull a point just past the edge back on.
      if (!isOnField(action.at, state.layout.field)) return state;
      const at = snapUnlessFree(action.at, action.free, state.layout.field.grid_m);
      const placed = addBunker(state.layout, { ref: action.ref, ...at }, idSource(action.ids));
      return placed ? commit(state, placed.layout, placed.id) : state;
    }
    case "placeNearCentre": {
      const at = nearestFreePoint(state.layout);
      if (!at) return state;
      const placed = addBunker(state.layout, { ref: action.ref, ...at }, idSource(action.ids));
      return placed ? commit(state, placed.layout, placed.id) : state;
    }
    case "select":
      return { ...state, selectedId: action.id };
    case "dragMove": {
      const base = viewLayout(state);
      const to = snapUnlessFree(action.to, action.free, base.field.grid_m);
      return { ...state, draft: moveBunker(base, action.id, to), selectedId: action.id };
    }
    case "dragEnd":
      return state.draft ? commit({ ...state, draft: null }, state.draft) : state;
    case "rotateBy":
      return withSelected(state, (layout, id) => {
        const current = layout.bunkers.find((b) => b.id === id);
        return current ? rotateBunker(layout, id, current.rot + action.degrees) : layout;
      });
    case "rotateTo":
      return withSelected(state, (layout, id) =>
        Number.isFinite(action.degrees)
          ? rotateBunker(layout, id, normaliseDegrees(action.degrees))
          : layout,
      );
    case "nudge":
      return withSelected(state, (layout, id) => {
        const current = layout.bunkers.find((b) => b.id === id);
        if (!current) return layout;
        const step = snapStep(layout.field.grid_m);
        return moveBunker(layout, id, {
          x: current.x + action.dx * step,
          y: current.y + action.dy * step,
        });
      });
    case "deleteSelected":
      return withSelected(state, deleteBunker);
    case "setSymmetry":
      return action.symmetry === state.layout.symmetry
        ? state
        : commit(state, setSymmetry(state.layout, action.symmetry));
    case "resizeField": {
      const { field } = state.layout;
      const { size } = action;
      // Compared by value: the schema may return the field's keys in another order.
      const unchanged =
        size.length_m === field.length_m &&
        size.width_m === field.width_m &&
        size.grid_m === field.grid_m;
      if (unchanged) return { ...state, fieldProblem: null };
      const result = resizeField(state.layout, size);
      if (result.ok) return commit(state, result.layout);
      const { ok: _ok, ...fieldProblem } = result;
      return { ...state, fieldProblem };
    }
    case "replaceLayout":
      return commit(state, action.layout, null);
    case "undo": {
      if (state.draft) return state; // finish the drag first
      const previous = state.past.at(-1);
      if (!previous) return state;
      return {
        past: state.past.slice(0, -1),
        layout: previous,
        future: [state.layout, ...state.future],
        draft: null,
        selectedId: keepSelection(previous, state.selectedId),
        fieldProblem: null,
      };
    }
    case "redo": {
      if (state.draft) return state;
      const [next, ...rest] = state.future;
      if (!next) return state;
      return {
        past: [...state.past, state.layout].slice(-HISTORY_LIMIT),
        layout: next,
        future: rest,
        draft: null,
        selectedId: keepSelection(next, state.selectedId),
        fieldProblem: null,
      };
    }
  }
};

/** Where a dragged bunker would end up if dropped at `to`: the same rules the reducer applies. */
export const resolveDrag = (
  state: EditorState,
  id: string,
  to: FieldPoint,
  free: boolean,
): FieldPoint => {
  const base = viewLayout(state);
  const moved = moveBunker(base, id, snapUnlessFree(to, free, base.field.grid_m));
  const b = moved.bunkers.find((x) => x.id === id);
  return b ? { x: b.x, y: b.y } : to;
};
