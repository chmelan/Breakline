import { expect, test } from "@playwright/test";
import { bunkerList, dragOnField, dropBunker, fieldArea } from "./field";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(fieldArea(page)).toBeVisible();
});

test("Default field", async ({ page }) => {
  await expect(fieldArea(page)).toHaveAttribute("aria-label", /150 by 120 ft field, 10 ft grid/);
  await expect(bunkerList(page).getByRole("listitem")).toHaveCount(0);
});

test("Drop a bunker on the field", async ({ page }) => {
  await dropBunker(page, "Dorito", 12, 28);
  const items = bunkerList(page).getByRole("button");
  await expect(items).toHaveCount(2);
  await expect(items.first()).toHaveAccessibleName("Dorito, x 10 ft, y 30 ft, 0°");
  await expect(items.first()).toHaveAttribute("aria-pressed", "true");
});

test("Placing adds a twin across the 50", async ({ page }) => {
  await dropBunker(page, "Snake", 15, 20);
  await expect(
    bunkerList(page).getByRole("button", { name: "Snake, x 15 ft, y -20 ft, 180°" }),
  ).toBeVisible();
});

test("Drop outside the field", async ({ page }) => {
  // The canvas has a margin around the field; drop in its top-left corner.
  await page
    .getByRole("button", { name: "Add Dorito" })
    .dragTo(fieldArea(page), { targetPosition: { x: 4, y: 4 } });
  await expect(bunkerList(page).getByRole("listitem")).toHaveCount(0);
});

test("Moving a twin moves its partner", async ({ page }) => {
  await dropBunker(page, "Giant brick", 10, 30);
  await dragOnField(page, [10, 30], [20, 40]);
  await expect(
    bunkerList(page).getByRole("button", { name: /Giant brick, x 20 ft, y 40 ft/ }),
  ).toBeVisible();
  await expect(
    bunkerList(page).getByRole("button", { name: /Giant brick, x 20 ft, y -40 ft/ }),
  ).toBeVisible();
});

test("Moving a twin moves its partner: dragging the twin", async ({ page }) => {
  await dropBunker(page, "Giant brick", 10, 30);
  await dragOnField(page, [10, -30], [-20, -40]);
  await expect(
    bunkerList(page).getByRole("button", { name: /Giant brick, x -20 ft, y 40 ft/ }),
  ).toBeVisible();
});

test("Choosing in the list selects on the field", async ({ page }) => {
  await dropBunker(page, "Can", 10, 30);
  const twin = bunkerList(page).getByRole("button", { name: /y -30 ft/ });
  await twin.click();
  await expect(twin).toHaveAttribute("aria-pressed", "true");
  const id = await twin.getAttribute("data-id");
  await expect(fieldArea(page)).toHaveAttribute("data-selected-id", id ?? "missing");
});
