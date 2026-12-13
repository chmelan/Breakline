import { addBunker, isOnField, moveBunker, snapPoint } from "@breakline/geometry";
import type { Layout } from "@breakline/schema";

export type FieldPoint = { x: number; y: number };

/**
 * Everything the editor knows. `layout` is the last committed layout; `draft` holds the layout
 * while a drag is in progress, so a whole drag commits as one change.
 */
export interface EditorState {
  layout: Layout;
  draft: Layout | null;
  selectedId: string | null;
}

export type EditorAction =
  | { type: "place"; ref: string; at: FieldPoint; free: boolean; ids: readonly [string, string] }
  | { type: "select"; id: string | null }
  | { type: "dragMove"; id: string; to: FieldPoint; free: boolean }
  | { type: "dragEnd" };

export const initialEditorState = (layout: Layout): EditorState => ({
  layout,
  draft: null,
  selectedId: null,
});

/** The layout to draw: the drag in progress if there is one, else the committed layout. */
export const viewLayout = (state: EditorState): Layout => state.draft ?? state.layout;

const snapUnlessFree = (p: FieldPoint, free: boolean, grid_m: number) =>
  free ? p : snapPoint(p, grid_m);

export const editorReducer = (state: EditorState, action: EditorAction): EditorState => {
  switch (action.type) {
    case "place": {
      // Check the drop point itself: snapping could pull a point just past the edge back on.
      if (!isOnField(action.at, state.layout.field)) return state;
      const at = snapUnlessFree(action.at, action.free, state.layout.field.grid_m);
      // Ids come in with the action so the reducer stays pure: one for the bunker, one for a twin.
      const ids = [...action.ids];
      const placed = addBunker(state.layout, { ref: action.ref, ...at }, () => ids.shift() ?? "");
      if (!placed) return state;
      return { ...state, layout: placed.layout, draft: null, selectedId: placed.id };
    }
    case "select":
      return { ...state, selectedId: action.id };
    case "dragMove": {
      const base = viewLayout(state);
      const to = snapUnlessFree(action.to, action.free, base.field.grid_m);
      return { ...state, draft: moveBunker(base, action.id, to), selectedId: action.id };
    }
    case "dragEnd":
      return state.draft ? { ...state, layout: state.draft, draft: null } : state;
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
