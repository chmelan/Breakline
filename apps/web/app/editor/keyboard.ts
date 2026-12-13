import type { EditorAction } from "./state";

/**
 * The editor action for a key press, or null if the key does nothing here.
 * Arrow keys follow the screen: right is +y (towards the far end), down is +x.
 */
export const actionForKey = (e: {
  key: string;
  shiftKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
}): EditorAction | null => {
  const mod = e.ctrlKey || e.metaKey;
  const key = e.key.toLowerCase();
  if (mod && key === "z") return { type: e.shiftKey ? "redo" : "undo" };
  if (mod && key === "y") return { type: "redo" };
  if (mod || e.altKey) return null;
  switch (key) {
    case "r":
      return { type: "rotateBy", degrees: e.shiftKey ? -15 : 15 };
    case "arrowright":
      return { type: "nudge", dx: 0, dy: 1 };
    case "arrowleft":
      return { type: "nudge", dx: 0, dy: -1 };
    case "arrowdown":
      return { type: "nudge", dx: 1, dy: 0 };
    case "arrowup":
      return { type: "nudge", dx: -1, dy: 0 };
    case "delete":
    case "backspace":
      return { type: "deleteSelected" };
    case "escape":
      return { type: "select", id: null };
    default:
      return null;
  }
};

/** Keys typed into a form field belong to that field, not the editor. */
export const isTypingTarget = (target: EventTarget | null): boolean =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));
