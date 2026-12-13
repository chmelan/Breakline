import { feetToMetres } from "@breakline/schema";
import type { Locator, Page } from "@playwright/test";
import { fieldToScreen } from "../app/editor/viewport";

/** The canvas wrapper, which exposes the scale it draws at so tests can aim at field positions. */
export const fieldArea = (page: Page): Locator => page.getByTestId("field");

/** Page coordinates of a field position given in feet from the centre (x across, y along). */
export const pagePoint = async (page: Page, xFt: number, yFt: number) => {
  const field = fieldArea(page);
  const box = await field.boundingBox();
  if (!box) throw new Error("field is not visible");
  const num = async (name: string) => Number(await field.getAttribute(name));
  const viewport = {
    scale: await num("data-px-per-m"),
    padding: await num("data-padding"),
    field: { width_m: await num("data-width-m"), length_m: await num("data-length-m"), grid_m: 1 },
  };
  const p = fieldToScreen({ x: feetToMetres(xFt), y: feetToMetres(yFt) }, viewport);
  return { x: box.x + p.x, y: box.y + p.y };
};

/** Position relative to the field element, for dragAndDrop's targetPosition. */
export const localPoint = async (page: Page, xFt: number, yFt: number) => {
  const box = await fieldArea(page).boundingBox();
  if (!box) throw new Error("field is not visible");
  const p = await pagePoint(page, xFt, yFt);
  return { x: p.x - box.x, y: p.y - box.y };
};

/** Drag a palette entry onto the field at a position in feet. */
export const dropBunker = async (page: Page, name: string, xFt: number, yFt: number) => {
  await page
    .getByRole("button", { name: `Add ${name}`, exact: true })
    .dragTo(fieldArea(page), { targetPosition: await localPoint(page, xFt, yFt) });
};

/** Drag with the mouse from one field position to another, in feet. */
export const dragOnField = async (page: Page, from: [number, number], to: [number, number]) => {
  const a = await pagePoint(page, ...from);
  const b = await pagePoint(page, ...to);
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move(b.x, b.y, { steps: 8 });
  await page.mouse.up();
};

export const bunkerList = (page: Page): Locator =>
  page.getByRole("list", { name: "Placed bunkers" });
