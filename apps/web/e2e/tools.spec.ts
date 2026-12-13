import { expect, test } from "@playwright/test";
import { bunkerList, dropBunker, fieldArea } from "./field";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(fieldArea(page)).toBeVisible();
});

const item = (page: import("@playwright/test").Page, name: string | RegExp) =>
  bunkerList(page).getByRole("button", { name });

test("Add a bunker without a mouse", async ({ page }) => {
  await page.getByRole("button", { name: "Add Can", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(item(page, "Can, x 0 ft, y -10 ft, 0°")).toHaveAttribute("aria-pressed", "true");
  await expect(item(page, "Can, x 0 ft, y 10 ft, 180°")).toBeVisible();
});

test("Rotate in steps", async ({ page }) => {
  await dropBunker(page, "Dorito", 10, 30);
  await page.keyboard.press("r");
  await expect(item(page, "Dorito, x 10 ft, y 30 ft, 15°")).toBeVisible();
  await page.keyboard.press("Shift+R");
  await page.keyboard.press("Shift+R");
  await expect(item(page, "Dorito, x 10 ft, y 30 ft, 345°")).toBeVisible();
});

test("Set an exact rotation", async ({ page }) => {
  await dropBunker(page, "Dorito", 10, 30);
  const rotation = page.getByLabel("Rotation (degrees)");
  await rotation.fill("45");
  await rotation.press("Enter");
  await expect(item(page, "Dorito, x 10 ft, y 30 ft, 45°")).toBeVisible();
});

test("Nudge with arrow keys", async ({ page }) => {
  await dropBunker(page, "Dorito", 10, 30);
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowDown");
  await expect(item(page, "Dorito, x 15 ft, y 35 ft, 0°")).toBeVisible();
  await expect(item(page, "Dorito, x 15 ft, y -35 ft, 180°")).toBeVisible();
});

test("Delete", async ({ page }) => {
  await dropBunker(page, "Dorito", 10, 30);
  await page.keyboard.press("Delete");
  await expect(bunkerList(page).getByRole("listitem")).toHaveCount(0);
});

test("Undo and redo with the keyboard", async ({ page }) => {
  await dropBunker(page, "Dorito", 10, 30);
  await page.keyboard.press("r");
  await page.keyboard.press("ControlOrMeta+z");
  await expect(item(page, "Dorito, x 10 ft, y 30 ft, 0°")).toBeVisible();
  await page.keyboard.press("ControlOrMeta+Shift+z");
  await expect(item(page, "Dorito, x 10 ft, y 30 ft, 15°")).toBeVisible();
  await page.getByRole("button", { name: "Undo" }).click();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(bunkerList(page).getByRole("listitem")).toHaveCount(0);
});

test("Switching between symmetric modes repositions twins", async ({ page }) => {
  await dropBunker(page, "Dorito", 10, 30);
  await page.getByLabel("Symmetry").selectOption({ label: "Rotate around the centre" });
  await expect(item(page, "Dorito, x -10 ft, y -30 ft, 180°")).toBeVisible();
  // Undo still works while the picker has focus.
  await page.keyboard.press("ControlOrMeta+z");
  await expect(page.getByLabel("Symmetry")).toHaveValue("mirror-y");
  await expect(item(page, "Dorito, x 10 ft, y -30 ft, 180°")).toBeVisible();
});

test("Switching to none unlinks twins", async ({ page }) => {
  await dropBunker(page, "Dorito", 10, 30);
  await page.getByLabel("Symmetry").selectOption({ label: "None" });
  await item(page, "Dorito, x 10 ft, y 30 ft, 0°").click();
  await page.keyboard.press("Delete");
  await expect(bunkerList(page).getByRole("listitem")).toHaveCount(1);
});

test("Set an exact rotation: values wrap into 0 to 359", async ({ page }) => {
  await dropBunker(page, "Dorito", 10, 30);
  const rotation = page.getByLabel("Rotation (degrees)");
  await rotation.fill("370");
  await rotation.press("Enter");
  await expect(rotation).toHaveValue("10");
  await expect(rotation).toBeFocused();
  await expect(item(page, "Dorito, x 10 ft, y 30 ft, 10°")).toBeVisible();
});

test("Nudge with on-screen buttons", async ({ page }) => {
  await dropBunker(page, "Dorito", 10, 30);
  await page.getByRole("button", { name: "Nudge right" }).click();
  await expect(item(page, "Dorito, x 10 ft, y 35 ft, 0°")).toBeVisible();
});
