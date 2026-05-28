/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: specs/CreateNewCostLibrary.md

import { test, expect } from "../../core/configuration/fixtures";
import { loginToSite } from "../../auth/login-helper";
import { CostLibraries } from "../../apis/cost-libraries/cost-libraries";

test.setTimeout(90_000);

test.describe("Create New Cost Library", () => {
  let costLibraryName: string;
  let costLibraryId: string | null = null;

  test.beforeEach(() => {
    costLibraryName = `Automation Cl ${Date.now()}`;
    costLibraryId = null;
  });

  test.afterEach(async ({ page, request, envConfig }, testInfo) => {
    // Always attempt API cleanup regardless of test outcome
    if (costLibraryId) {
      try {
        // Extract bearer token from localStorage "mepauthenticate" entry
        const storageState = await page.context().storageState();
        let token = "";
        for (const origin of storageState.origins ?? []) {
          const entry = origin.localStorage.find((item) => item.name === "mepauthenticate");
          if (entry?.value) {
            const parsed = JSON.parse(entry.value) as { token?: { accessToken?: string } };
            token = parsed?.token?.accessToken ?? "";
            if (token) break;
          }
        }

        if (token) {
          const apiBaseUrl = envConfig.platformServicesApiBaseUrl ?? envConfig.baseUrl;
          const api = new CostLibraries(request, token, apiBaseUrl);
          await api.deleteCostLibrary(costLibraryId);
        } else {
          console.warn("[afterEach] Could not extract bearer token for API cleanup.");
        }
      } catch (e) {
        console.warn(
          `[afterEach] Failed to delete cost library "${costLibraryId}": ${e instanceof Error ? e.message : String(e)}`
        );
      }
    }
    if (testInfo.status === "passed" || testInfo.status === "skipped") {
      await page.close();
    }
  });

  test("Create New Cost Library and verify it appears in the list", async ({
    page,
    getLogin,
    envConfig,
  }) => {
    // Login
    const login = getLogin("ProjectOwner");
    await loginToSite(page, login, envConfig.baseUrl, envConfig.automationLogin ?? true);
    await page.locator("#content").waitFor({ state: "visible", timeout: 30_000 });

    // 1. Navigate to /libraries and wait for the page to fully render
    await page.goto("/libraries");
    await page.locator("#content").waitFor({ state: "visible" });

    // 2. Click the Add Cost Library button
    await page.getByRole("button", { name: "Add Cost Library" }).click();

    // 3. In the name field, enter "Automation Cl <timestamp>"
    await page.getByRole("textbox", { name: /name/i }).fill(costLibraryName);

    // 4. Submit/confirm the creation of the new cost library
    await page.getByRole("button", { name: /create|save|submit/i }).click();

    // Wait for navigation away from the create page to the detail page
    await page.waitForURL((url) => {
      const path = url.pathname;
      return path.includes("/libraries/costs/") && !path.endsWith("/create");
    });
    const idMatch = new URL(page.url()).pathname.match(/\/libraries\/costs\/([a-f0-9-]+)/);
    costLibraryId = idMatch?.[1] ?? null;

    // 5. Wait for any loading spinner to clear, then click Settings
    await page.locator(".spinner-container").waitFor({ state: "hidden", timeout: 30_000 });
    await page.locator('[title="Settings"]').click();

    // 6. Assert: The name displayed in the header matches the created name
    await expect(page.locator("#title-header-text")).toHaveText(costLibraryName);

    // 7. Assert: The page breadcrumb displays the cost library name
    await expect(page.locator("#bcrumb1")).toHaveText(costLibraryName);

    // 8. Navigate back to /libraries
    await page.goto("/libraries");
    await page.locator("#content").waitFor({ state: "visible" });

    // 9. Assert: A card with the cost library name is visible in the libraries list
    await expect(page.getByText(costLibraryName)).toBeVisible();
  });
});
