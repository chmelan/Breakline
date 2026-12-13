import { readFile } from "node:fs/promises";
import { CURRENT_SCHEMA_VERSION, emptyLayout } from "@breakline/schema";
import { expect, type Page, test } from "@playwright/test";
import { bunkerList, dropBunker, fieldArea } from "./field";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(fieldArea(page)).toBeVisible();
});

// Next.js adds an empty role="alert" route announcer, so match only alerts with text.
const alert = (page: Page) => page.getByRole("alert").filter({ hasText: /\S/ });
const items = (page: Page) => bunkerList(page).getByRole("listitem");
const item = (page: Page, name: string | RegExp) => bunkerList(page).getByRole("button", { name });

const setField = async (page: Page, length: string, width: string, grid = "10") => {
  await page.getByLabel("Length", { exact: true }).fill(length);
  await page.getByLabel("Width", { exact: true }).fill(width);
  await page.getByLabel("Grid", { exact: true }).fill(grid);
  await page.getByRole("button", { name: "Apply size" }).click();
};

test("Resize an empty field", async ({ page }) => {
  await setField(page, "180", "120");
  await expect(fieldArea(page)).toHaveAttribute("aria-label", /180 by 120 ft field/);
});

test("Resize that would strand a bunker", async ({ page }) => {
  await dropBunker(page, "Can", 0, 70);
  await setField(page, "120", "120");
  await expect(alert(page)).toContainText("Can (x 0 ft, y 70 ft)");
  await expect(fieldArea(page)).toHaveAttribute("aria-label", /150 by 120 ft field/);
});

test("Out of range values", async ({ page }) => {
  await setField(page, "0", "120");
  await expect(alert(page)).toContainText("Length");
  await expect(fieldArea(page)).toHaveAttribute("aria-label", /150 by 120 ft field/);
});

test("Switch to metres", async ({ page }) => {
  await dropBunker(page, "Dorito", 10, 30);
  await page.getByRole("radio", { name: "Metres" }).check();
  await expect(item(page, "Dorito, x 3.05 m, y 9.14 m, 0°")).toBeVisible();
  await expect(fieldArea(page)).toHaveAttribute("aria-label", /45.72 by 36.58 m field/);
  await expect(page.getByLabel("Length", { exact: true })).toHaveValue("45.72");
});

test("Reload keeps the layout", async ({ page }) => {
  await dropBunker(page, "Dorito", 10, 30);
  await page.getByLabel("Symmetry").selectOption({ label: "Rotate around the centre" });
  await page.getByRole("radio", { name: "Metres" }).check();
  await page.reload();
  await expect(item(page, "Dorito, x 3.05 m, y 9.14 m, 0°")).toBeVisible();
  await expect(page.getByLabel("Symmetry")).toHaveValue("rotate-180");
});

test("Corrupt saved data does not break the editor", async ({ page }) => {
  await page.evaluate(() => localStorage.setItem("breakline:layout", "{oops"));
  await page.reload();
  await expect(page.getByRole("status")).toContainText("could not be loaded");
  await expect(items(page)).toHaveCount(0);
});

test("New layout after confirming", async ({ page }) => {
  await dropBunker(page, "Dorito", 10, 30);
  await page.getByRole("button", { name: "New layout" }).click();
  await page.getByRole("button", { name: "Start a new layout" }).click();
  await expect(items(page)).toHaveCount(0);
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(items(page)).toHaveCount(2);
});

test("Export downloads valid JSON, and a valid file imports", async ({ page }) => {
  await dropBunker(page, "Snake", 15, 20);
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export" }).click();
  const file = await download;
  expect(file.suggestedFilename()).toMatch(/^breakline-layout-\d{4}-\d{2}-\d{2}\.json$/);
  const path = await file.path();
  const json = JSON.parse(await readFile(path, "utf8"));
  expect(json.bunkers).toHaveLength(2);

  await page.getByRole("button", { name: "New layout" }).click();
  await page.getByRole("button", { name: "Start a new layout" }).click();
  await expect(items(page)).toHaveCount(0);
  await page.getByLabel("Import a layout file").setInputFiles(path);
  await expect(item(page, "Snake, x 15 ft, y 20 ft, 0°")).toBeVisible();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(items(page)).toHaveCount(0);
});

test("Invalid file is rejected with reasons", async ({ page }) => {
  await dropBunker(page, "Dorito", 10, 30);
  const bad = {
    ...emptyLayout(),
    bunkers: [{ id: "c", ref: "std/can@1", x: 100, y: 0, rot: 0, mirrorOf: null }],
  };
  await page.getByLabel("Import a layout file").setInputFiles({
    name: "bad.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(bad)),
  });
  await expect(alert(page)).toContainText("bunker c is off the field");
  await expect(items(page)).toHaveCount(2);
});

test("File from a newer version is rejected", async ({ page }) => {
  const newer = { ...emptyLayout(), schemaVersion: CURRENT_SCHEMA_VERSION + 1 };
  await page.getByLabel("Import a layout file").setInputFiles({
    name: "newer.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(newer)),
  });
  await expect(alert(page)).toContainText("newer version");
});
