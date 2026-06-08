/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: specs/add-cost-library-item.md
// seed: src/tests/libraries/add-cost-library-item.seed.spec.ts

import { test, expect } from "../../core/configuration/fixtures";
import { loginToSite } from "../../auth/login-helper";
import { extractBearerTokenFromPage } from "../../auth/token-helper";
import { CostLibraries } from "../../apis/cost-libraries/cost-libraries";

test.setTimeout(180_000);

test.describe("Add Item in Cost Library", () => {
  let costLibraryName: string;
  let costLibraryId: string | null = null;
  let costLibraryItemId: string | null = null;

  test.beforeEach(() => {
    costLibraryName = `Automation CL Item ${Date.now()}`;
    costLibraryId = null;
    costLibraryItemId = null;
  });

  test.afterEach(async ({ page, request, envConfig }, testInfo) => {
    // Always attempt API cleanup regardless of test outcome
    const token = await extractBearerTokenFromPage(page);
    if (!token) {
      console.warn("[afterEach] Could not extract bearer token for API cleanup.");
    } else {
      const apiBaseUrl = envConfig.platformServicesApiBaseUrl ?? envConfig.baseUrl;
      const api = new CostLibraries(request, token, apiBaseUrl);

      if (costLibraryId && costLibraryItemId) {
        try {
          await api.deleteCostLibraryItem(costLibraryId, costLibraryItemId);
        } catch (e) {
          console.warn(`[afterEach] Failed to delete item "${costLibraryItemId}": ${e instanceof Error ? e.message : String(e)}`);
        }
      }

      if (costLibraryId) {
        try {
          await api.deleteCostLibrary(costLibraryId);
        } catch (e) {
          console.warn(`[afterEach] Failed to delete library "${costLibraryId}": ${e instanceof Error ? e.message : String(e)}`);
        }
      }
    }

    // Only close the page on pass/skip — on failure Playwright needs the open
    // page to collect traces, videos, and screenshots after afterEach returns.
    if (testInfo.status === "passed" || testInfo.status === "skipped") {
      await page.close();
    }
  });

  test("Add item to Cost Library and verify all fields persist", async ({
    page,
    request,
    getLogin,
    envConfig,
  }) => {
    // ── Login ────────────────────────────────────────────────────────────────
    const login = getLogin("ProjectOwner");
    await loginToSite(page, login, envConfig.baseUrl, envConfig.automationLogin ?? true);
    await page.locator("#content").waitFor({ state: "visible", timeout: 30_000 });

    // ── 1. Navigate to /libraries ────────────────────────────────────────────
    await page.goto("/libraries");
    await page.locator("#content").waitFor({ state: "visible", timeout: 15_000 });

    // ── 2. Create Cost Library via API ───────────────────────────────────────
    const token = await extractBearerTokenFromPage(page);
    if (!token) throw new Error("[test] Could not extract bearer token after login.");
    const apiBaseUrl = envConfig.platformServicesApiBaseUrl ?? envConfig.baseUrl;
    const api = new CostLibraries(request, token, apiBaseUrl);
    costLibraryId = await api.createCostLibrary(costLibraryName);

    // ── 3. Navigate to the library detail page ───────────────────────────────
    await page.goto(`/libraries/costs/${costLibraryId}`);
    await page.locator(".spinner-container").waitFor({ state: "hidden", timeout: 30_000 });

    // ── 4 & 5. Click "Create" — form opens inline ────────────────────────────
    await page.getByRole("button", { name: /create/i }).click();
    await page.getByRole("textbox", { name: /item code/i }).waitFor({ state: "visible", timeout: 30_000 });

    // ── 6. Fill Item Code then Tab ───────────────────────────────────────────
    // Tab commits the code, triggers auto-save, generates item ID, and enables the form
    await page.getByRole("textbox", { name: /item code/i }).fill("0000");
    await page.keyboard.press("Tab");

    // The app has no /items/:id route — the URL stays at /libraries/costs/{libId}
    // throughout the item lifecycle. Item ID capture is deferred to the DOM below.

    // Wait for the form to become interactable (Description is a reliable gate)
    await expect(page.locator('[data-test-field="edit-item-description"]')).toBeEnabled({ timeout: 15_000 });

    // ── 7. Fill Description ──────────────────────────────────────────────────
    await page.locator('[data-test-field="edit-item-description"]').fill("Test Description for Pipe");
    await page.keyboard.press("Tab");

    // ── 8. Select Cost Types: Labor and Material ─────────────────────────────
    // Multi-select checkbox dropdown — open once, click both (dropdown stays open), Escape to close
    const costTypesBtn  = page.locator('[data-test-field="edit-item-costTypes-button"]');
    const costTypesList = page.locator('[data-test-field="edit-item-costTypes-list"]');
    await costTypesBtn.click();
    await costTypesList.waitFor({ state: "visible", timeout: 10_000 });
    await costTypesList.getByText("Labor",    { exact: true }).click();
    await costTypesList.getByText("Material", { exact: true }).click();
    await page.keyboard.press("Escape");

    // ── 9. Select Takeoff Unit = LF ──────────────────────────────────────────
    // Type-ahead input: click to open, type to filter, click the matching suggestion
    const takeoffInput = page.locator('[data-test-field="edit-item-takeoffUnit"]');
    const takeoffList  = page.locator('#item\\:\\:takeoffUnitDropDown');
    await takeoffInput.click();
    await takeoffList.waitFor({ state: "visible", timeout: 10_000 });
    await takeoffInput.fill("LF");
    // getByText traverses child elements and matches exactly "LF" (case-sensitive)
    await takeoffList.getByText("LF", { exact: true }).first().click();

    // Wait for the spinner to hide (auto-save of cost types + takeoff unit completes)
    await page.locator(".spinner-container").waitFor({ state: "hidden", timeout: 30_000 });

    // ── 10. Click the "Costs" tab to load cost rows ──────────────────────────
    // The Costs tab is enabled after the item is created (isNewRow = false).
    // Clicking it triggers the API to return cost items for the selected cost types,
    // which causes the Labor and Material input rows to render.
    //
    // NOTE: The tab uses the attribute "datatestfield" (no hyphens), which differs
    // from the "data-test-field" (hyphenated) convention used everywhere else.
    // This matches the actual DOM attribute emitted by the costs-tab host element.
    await page.locator('[datatestfield="costs-tab"]').click();

    // Wait for the first cost row input to become available.
    // Labor Productivity uses fieldName "conversionByUnit" → data-test-field="edit-item-cost-conversionByUnit"
    await page.locator('[data-test-field="edit-item-cost-conversionByUnit"]').waitFor({ state: "visible", timeout: 30_000 });

    // Extract item ID from the cost-row element ID attribute.
    // The app has no /items/:id route so the URL never changes; the element ID on every
    // cost-row input reliably encodes the item ID: "item:{itemId}:cost:{type}:{field}".
    if (!costLibraryItemId) {
      const inputId = await page
        .locator('[data-test-field="edit-item-cost-conversionByUnit"]')
        .getAttribute("id");
      const idMatch = inputId?.match(/^item:([^:]+):/);
      if (idMatch) costLibraryItemId = idMatch[1];
    }

    // Wait for all in-flight API requests (auto-saves from Cost Types + Takeoff Unit) to settle
    // before filling cost values — avoids a race condition where the API response resets Labor rows.
    await page.waitForLoadState("networkidle", { timeout: 15_000 }).catch((e: Error) => {
      console.warn("[test] networkidle timeout:", e.message);
    });

    // Scope cost-field locators to their respective cost-type rows to avoid
    // relying on DOM order when both Labor and Material share the "edit-item-cost-rate" attribute.
    // NOTE: The filter relies on the CSS class ".cost-row-label" — an implementation detail of
    // item-form-cost-row. If the component is restyled and the class renamed, replace with a
    // data-test attribute filter once one is available on the cost-row label element.
    const laborRow    = page.locator("item-form-cost-row").filter({ has: page.locator(".cost-row-label", { hasText: "Labor" }) });
    const materialRow = page.locator("item-form-cost-row").filter({ has: page.locator(".cost-row-label", { hasText: "Material" }) });

    // ── 11-12. Cost values: Labor Productivity/Rate and Material Price/Conversion ─
    // Use pressSequentially() so keydown/keyup events fire, keeping Angular's
    // hasChanges in sync (fill() skips those events causing silent value drops).
    // click() first so onFocus() → input.select() clears any existing content.
    //
    // Field order: Productivity BEFORE Rate / Price BEFORE Conversion.
    //   conversionFieldChange("conversionByUnit") transforms the field to "conversion"
    //   before creating the JSON Patch, so itemServiceUpdateSuccess("conversion", 5)
    //   sets costItem.conversion = 5. Because conversionByUnit is a getter that reads
    //   costItem.conversion, it also returns 5 automatically.
    //   When Rate is committed, recalcCostItem reads costItem.conversion = 5 and
    //   computes unitCost = 2 × 5 = 10. Same logic applies to Material.
    //     Labor:    unitCost = rate × conversion = 2 × 5  = 10.00
    //     Material: unitCost = rate × conversion = 20 × 5 = 100.00
    //
    // awaitCostPatch(pathSuffix) uses body-specific matching: it only resolves when
    // a PATCH response to costlibraries/items/ contains a JSON Patch op whose path
    // ends with the given suffix (e.g. '/conversion' matches "/costs/Labor/conversion"
    // but not "/costs/Labor/conversionByUnit"). Parsing postData as JSON Patch prevents
    // false matches from concurrent in-flight PATCHes that share a substring.
    //
    // waitForResponse() resolves on the CDP network event, which fires before the
    // browser dispatches the XHR load event into Angular's zone. flushAngularZone()
    // gives Angular 1000 ms to run the XHR load macrotask so that
    // itemServiceUpdateSuccess() updates costItem.conversion / costItem.rate before
    // the next field's recalculation reads those values.
    const PATCH_CONVERSION = '/conversion';
    const PATCH_RATE       = '/rate';

    const awaitCostPatch = (pathSuffix: string) =>
      page.waitForResponse(
        (res) => {
          if (
            res.request().method() !== "PATCH" ||
            !res.url().includes("costlibraries/items/") ||
            !res.ok()
          ) {
            return false;
          }
          try {
            const ops = JSON.parse(res.request().postData() ?? "[]") as Array<{ path: string }>;
            return ops.some((op) => op.path.endsWith(pathSuffix));
          } catch {
            return false;
          }
        },
        { timeout: 15_000 }
      );
    // 1000 ms comfortably covers the full macrotask cycle (XHR load → Angular zone
    // run → itemServiceUpdateSuccess → change detection) even on slow API responses.
    const flushAngularZone = () =>
      page.evaluate(() => new Promise<void>((r) => setTimeout(r, 1000)));

    // Labor Productivity = 5
    // conversionByUnit → conversionFieldChange transforms it to fieldName="conversion"
    // PATCH body: [{"op":"replace","path":"/costs/{code}/conversion","value":5}]
    await expect(laborRow.locator('[data-test-field="edit-item-cost-conversionByUnit"]')).toBeEditable({ timeout: 10_000 });
    await laborRow.locator('[data-test-field="edit-item-cost-conversionByUnit"]').click();
    await laborRow.locator('[data-test-field="edit-item-cost-conversionByUnit"]').pressSequentially("5");
    // Tab fires onFocusOut → valueChanged → HTTP PATCH; listener is active before Tab fires
    const [firstCostPatch] = await Promise.all([awaitCostPatch(PATCH_CONVERSION), page.keyboard.press("Tab")]);
    // Fallback: capture item ID from PATCH response URL if DOM extraction above failed.
    if (!costLibraryItemId) {
      const urlMatch = firstCostPatch.url().match(/costlibraries\/items\/([^/?]+)/);
      if (urlMatch) costLibraryItemId = urlMatch[1];
    }
    await flushAngularZone(); // wait for itemServiceUpdateSuccess → costItem.conversion = 5

    // Labor Rate = 2 — recalc: costItem.conversion = 5 → unitCost = 2 × 5 = 10
    // PATCH body: [{"op":"replace","path":"/costs/{code}/rate","value":2}, ...]
    await laborRow.locator('[data-test-field="edit-item-cost-rate"]').click();
    await laborRow.locator('[data-test-field="edit-item-cost-rate"]').pressSequentially("2");
    await Promise.all([awaitCostPatch(PATCH_RATE), page.keyboard.press("Tab")]);
    await flushAngularZone(); // wait for itemServiceUpdateSuccess → costItem.unitCost = 10

    // Material Price = 20 — recalc: costItem.conversion = 0 → unitCost = 0 (not yet)
    // PATCH body: [{"op":"replace","path":"/costs/{code}/rate","value":20}]
    await materialRow.locator('[data-test-field="edit-item-cost-rate"]').click();
    await materialRow.locator('[data-test-field="edit-item-cost-rate"]').pressSequentially("20");
    await Promise.all([awaitCostPatch(PATCH_RATE), page.keyboard.press("Tab")]);
    await flushAngularZone(); // wait for itemServiceUpdateSuccess → costItem.rate = 20

    // Material Conversion = 5 — recalc: costItem.rate = 20 → unitCost = 20 × 5 = 100
    // PATCH body: [{"op":"replace","path":"/costs/{code}/conversion","value":5}, ...]
    await materialRow.locator('[data-test-field="edit-item-cost-conversion"]').click();
    await materialRow.locator('[data-test-field="edit-item-cost-conversion"]').pressSequentially("5");
    await Promise.all([awaitCostPatch(PATCH_CONVERSION), page.keyboard.press("Tab")]);
    await flushAngularZone(); // wait for itemServiceUpdateSuccess → costItem.unitCost = 100

    // Guard: item ID should have been captured from the DOM above; warn if not.
    if (!costLibraryItemId) {
      console.warn(
        "[test] Could not extract costLibraryItemId from cost-row element ID. " +
        "The item will NOT be individually deleted by afterEach — the library delete will cascade."
      );
    }

    // ── Assertions on the item detail page ──────────────────────────────────

    await expect(page.locator('[data-test-field="edit-item-code"]')).toHaveValue("0000");
    await expect(page.locator('[data-test-field="edit-item-description"]')).toHaveValue("Test Description for Pipe");
    await expect(costTypesBtn).toContainText("Labor");
    await expect(costTypesBtn).toContainText("Material");
    await expect(takeoffInput).toHaveValue("LF");

    await expect(laborRow.locator('[data-test-field="edit-item-cost-conversionByUnit"]')).toHaveValue("5");
    await expect(laborRow.locator('[data-test-field="edit-item-cost-rate"]')).toHaveValue("2");
    await expect(materialRow.locator('[data-test-field="edit-item-cost-rate"]')).toHaveValue("20");
    await expect(materialRow.locator('[data-test-field="edit-item-cost-conversion"]')).toHaveValue("5");

    // Unit Cost is auto-calculated server-side when rate and conversion are both committed:
    //   Labor:    2 (rate) × 5 (conversionByUnit → conversion) = 10.00
    //   Material: 20 (price/rate) × 5 (conversion)             = 100.00
    // The API response updates the local model, which then propagates to the UI via costItemUpdated$.
    await expect(laborRow.locator('[data-test-field="edit-item-cost-unitCost"]')).toHaveValue("10.00", { timeout: 15_000 });
    await expect(materialRow.locator('[data-test-field="edit-item-cost-unitCost"]')).toHaveValue("100.00", { timeout: 15_000 });

    // ── Breadcrumb navigation back to library detail ─────────────────────────
    await page.locator("#bcrumb1").click();
    await page.locator(".spinner-container").waitFor({ state: "hidden", timeout: 30_000 });

    // Assert we are on the library detail page
    await expect(page).toHaveURL(new RegExp(`/libraries/costs/${costLibraryId}`));

    // ── Assertions in the library item list ─────────────────────────────────
    // The items list renders each row as a div with [data-test-id^="item-row:"].
    // Scope to the row that contains "0000" so the "LF" assertion cannot
    // accidentally match column headers or other rows.
    const itemRow = page.locator('[data-test-id^="item-row:"]').filter({ hasText: "0000" });
    await expect(itemRow.getByText("0000")).toBeVisible();
    await expect(itemRow.getByText("Test Description for Pipe")).toBeVisible();
    await expect(itemRow.getByText("LF", { exact: true })).toBeVisible();
  });
});
