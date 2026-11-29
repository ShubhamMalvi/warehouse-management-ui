
import { test, expect } from "@playwright/test";

test("login page displays correctly", async ({ page }) => {
  await page.goto("/login");

  await expect(
    page.getByRole("heading", { name: "Warehouse Management" })
  ).toBeVisible();

  await expect(
    page.getByLabel("Username")
  ).toBeVisible();

  await expect(
    page.getByLabel("Password")
  ).toBeVisible();

  await expect(
    page.getByRole("button", { name: "Sign In" })
  ).toBeVisible();
});

test("unauthenticated users are redirected to login", async ({ page }) => {
  await page.goto("/dashboard");

  await expect(page).toHaveURL(/\/login$/);

  await expect(
    page.getByRole("heading", { name: "Warehouse Management" })
  ).toBeVisible();
});
