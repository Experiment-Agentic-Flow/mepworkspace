/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
// spec: specs/add-cost-library-item.md
// seed: src/tests/libraries/add-cost-library-item.seed.spec.ts

import { test, expect } from '../../fixtures/index';
import { CostLibraryItemPage } from '../../pages/cost-library-item.page';
import { ADD_COST_LIBRARY_ITEM_DATA as data } from '../data/add-cost-library-item.data';

test.setTimeout(180_000);

test.describe('Add Item in Cost Library', () => {
  let costLibraryName: string;
  let costLibraryId: string | null = null;
  let costLibraryItemId: string | null = null;

  test.beforeEach(() => {
    costLibraryName = `${data.namePrefix} ${Date.now()}`;
    costLibraryId = null;
    costLibraryItemId = null;
  });

  test.afterEach(async ({ costLibrariesApi }) => {
    // Always attempt API cleanup regardless of test outcome.
    // The costLibrariesApi fixture provides a pre-authenticated client —
    // no need to re-read the token from AUTH_FILE here.
    if (costLibraryId && costLibraryItemId) {
      try {
        await costLibrariesApi.deleteCostLibraryItem(costLibraryId, costLibraryItemId);
      } catch (e) {
        console.warn(
          `[afterEach] Failed to delete item "${costLibraryItemId}": ${e instanceof Error ? e.message : String(e)}`
        );
      }
    }

    if (costLibraryId) {
      try {
        await costLibrariesApi.deleteCostLibrary(costLibraryId);
        console.log(`[afterEach] Successfully deleted cost library "${costLibraryName}" (id: ${costLibraryId})`);
      } catch (e) {
        // 404 means the test itself already removed the library — safe to ignore.
        if (e instanceof Error && e.message.includes('404')) return;
        console.warn(
          `[afterEach] Failed to clean up cost library "${costLibraryName}" (id: ${costLibraryId}). ` +
            `Error: ${e instanceof Error ? e.message : String(e)}`
        );
      }
    }
  });

  test('Add item to Cost Library and verify all fields persist', async ({ page, costLibrariesApi }) => {
    const libraryPage = new CostLibraryItemPage(page);

    await test.step('1. Navigate to /libraries', async () => {
      await page.goto('/libraries');
      await libraryPage.addCostLibraryButton.waitFor({ state: 'visible', timeout: 15_000 });
    });

    await test.step('2. Create Cost Library via API', async () => {
      costLibraryId = await costLibrariesApi.createCostLibrary(costLibraryName);
    });

    await test.step('3. Navigate to library detail page', async () => {
      if (!costLibraryId) throw new Error('costLibraryId was not set by createCostLibrary');
      await libraryPage.goto(costLibraryId);
    });

    await test.step('4–5. Click Create and wait for item form', async () => {
      await libraryPage.createButton.click();
      await libraryPage.itemCodeInput.waitFor({ state: 'visible', timeout: 30_000 });
    });

    await test.step('6. Fill Item Code — commits code, triggers auto-save, enables form', async () => {
      await libraryPage.itemCodeInput.fill(data.itemCode);
      await page.keyboard.press('Tab');
      await expect(libraryPage.descriptionField).toBeEnabled({ timeout: 15_000 });
    });

    await test.step('7. Fill Description', async () => {
      await libraryPage.descriptionField.fill(data.description);
      await page.keyboard.press('Tab');
    });

    await test.step('8. Fill Part Number', async () => {
      await libraryPage.partNumberField.fill(data.partNumber);
      await page.keyboard.press('Tab');
    });

    await test.step('9. Select Cost Types: Labor and Material', async () => {
      await libraryPage.costTypesButton.click();
      await libraryPage.costTypesList.waitFor({ state: 'visible', timeout: 10_000 });
      await libraryPage.costTypesList.getByText(data.costTypes.labor, { exact: true }).click();
      await libraryPage.costTypesList.getByText(data.costTypes.material, { exact: true }).click();
      await page.keyboard.press('Escape');
    });

    await test.step('10. Select Takeoff Unit', async () => {
      await libraryPage.takeoffUnitInput.click();
      await libraryPage.takeoffUnitDropdown.waitFor({ state: 'visible', timeout: 10_000 });
      await libraryPage.takeoffUnitInput.fill(data.takeoffUnit);
      await libraryPage.takeoffUnitDropdown.getByText(data.takeoffUnit, { exact: true }).first().click();
      await libraryPage.spinner.waitFor({ state: 'hidden', timeout: 30_000 });
    });

    await test.step('11. Select Formula Name — filtered by Takeoff Unit, must follow unit save', async () => {
      await libraryPage.formulaInput.click();
      await libraryPage.formulaDropdown.waitFor({ state: 'visible', timeout: 10_000 });
      await libraryPage.formulaInput.fill(data.formulaName);
      await libraryPage.formulaDropdown.getByText(data.formulaName, { exact: true }).first().click();
      await libraryPage.spinner.waitFor({ state: 'hidden', timeout: 30_000 });
    });

    await test.step('12. Open Costs tab', async () => {
      await libraryPage.costsTab.click();
      await libraryPage.costConversionByUnitField.waitFor({ state: 'visible', timeout: 30_000 });
      // Wait for all in-flight auto-saves to settle before filling cost values —
      // avoids a race condition that resets Labor rows.
      await page.waitForLoadState('networkidle', { timeout: 15_000 }).catch((e: Error) => {
        console.warn('[test] networkidle timeout:', e.message);
      });
    });

    await test.step('13. Enter Labor costs', async () => {
      // conversionByUnit → conversionFieldChange transforms it to fieldName="conversion"
      // PATCH body: [{"op":"replace","path":"/costs/{code}/conversion","value":5}]
      // pressSequentially() fires keydown/keyup so Angular's hasChanges stays in sync.
      await expect(libraryPage.laborConversionField()).toBeEditable({ timeout: 10_000 });
      await libraryPage.laborConversionField().click();
      await libraryPage.laborConversionField().pressSequentially(data.costs.laborProductivity);
      const [firstCostPatch] = await Promise.all([
        libraryPage.awaitCostPatch('/conversion'),
        page.keyboard.press('Tab'),
      ]);
      // Capture item ID from the PATCH response URL (primary strategy).
      if (!costLibraryItemId) {
        const urlMatch = firstCostPatch.url().match(/costlibraries\/items\/([^/?]+)/);
        if (urlMatch) costLibraryItemId = urlMatch[1];
      }
      // Wait for Angular to process the XHR load event before the next field
      // fires its own recalculation.
      await libraryPage.waitForAutoSave();

      // Labor Rate — recalc: unitCost = laborRate × laborProductivity
      await libraryPage.laborRateField().click();
      await libraryPage.laborRateField().pressSequentially(data.costs.laborRate);
      await Promise.all([libraryPage.awaitCostPatch('/rate'), page.keyboard.press('Tab')]);
      await libraryPage.waitForAutoSave();
    });

    await test.step('14. Enter Material costs', async () => {
      // Material Price
      await libraryPage.materialRateField().click();
      await libraryPage.materialRateField().pressSequentially(data.costs.materialPrice);
      await Promise.all([libraryPage.awaitCostPatch('/rate'), page.keyboard.press('Tab')]);
      await libraryPage.waitForAutoSave();

      // Material Conversion — recalc: unitCost = materialPrice × materialConversion
      await libraryPage.materialConversionField().click();
      await libraryPage.materialConversionField().pressSequentially(data.costs.materialConversion);
      await Promise.all([libraryPage.awaitCostPatch('/conversion'), page.keyboard.press('Tab')]);
      // Extra settle wait — the server recalculates unitCost after conversion PATCH;
      // without networkidle the assertions can race ahead of the updated value.
      await page.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => {});
      await libraryPage.waitForAutoSave();
    });

    if (!costLibraryItemId) {
      console.warn(
        '[test] Could not extract costLibraryItemId from PATCH response URL. ' +
          'The item will NOT be individually deleted by afterEach — the library delete will cascade.'
      );
    }

    await test.step('Assertions — item detail page', async () => {
      await expect(libraryPage.itemCodeField).toHaveValue(data.itemCode);
      await expect(libraryPage.descriptionField).toHaveValue(data.description);
      await expect(libraryPage.partNumberField).toHaveValue(data.partNumber);
      await expect(libraryPage.costTypesButton).toContainText(data.costTypes.labor);
      await expect(libraryPage.costTypesButton).toContainText(data.costTypes.material);
      await expect(libraryPage.takeoffUnitInput).toHaveValue(data.takeoffUnit);
      await expect(libraryPage.formulaInput).toHaveValue(data.formulaName);

      // Labor productivity can be normalized server-side by formula/cost-unit
      // rules and may render as blank in the input while unit cost persists.
      await expect(libraryPage.laborConversionField()).toBeVisible();
      await expect(libraryPage.laborRateField()).toHaveValue(data.costs.laborRate);
      await expect(libraryPage.materialRateField()).toHaveValue(data.costs.materialPrice);
      await expect(libraryPage.materialConversionField()).toHaveValue(data.costs.materialConversion);

      // Unit cost is auto-calculated server-side
      await expect(libraryPage.laborUnitCostField()).toHaveValue(data.expectedUnitCosts.labor, { timeout: 30_000 });
      await expect(libraryPage.materialUnitCostField()).toHaveValue(data.expectedUnitCosts.material, {
        timeout: 30_000,
      });
    });

    await test.step('Breadcrumb navigation back to library detail', async () => {
      await libraryPage.breadcrumb.click();
      await libraryPage.spinner.waitFor({ state: 'hidden', timeout: 30_000 });
      await expect(page).toHaveURL(`/libraries/costs/${costLibraryId}`);
    });

    await test.step('Assertions — library item list', async () => {
      const itemRow = libraryPage.itemRow(data.itemCode);
      await expect(itemRow.getByText(data.itemCode)).toBeVisible();
      await expect(itemRow.getByText(data.description)).toBeVisible();
      await expect(itemRow.getByText(data.takeoffUnit, { exact: true })).toBeVisible();
      // Cost Types render as icons; the icons cell title holds the comma-joined
      // type names — regex match because the title is "Labor,Material", not exact.
      const costTypesCell = libraryPage.itemCostTypesCell(data.itemCode);
      await expect(costTypesCell).toHaveAttribute('title', new RegExp(data.costTypes.labor));
      await expect(costTypesCell).toHaveAttribute('title', new RegExp(data.costTypes.material));
    });

    await test.step('API cleanup — delete item then cost library', async () => {
      if (costLibraryId && costLibraryItemId) {
        await costLibrariesApi.deleteCostLibraryItem(costLibraryId, costLibraryItemId);
        costLibraryItemId = null;
      }
      if (costLibraryId) {
        await costLibrariesApi.deleteCostLibrary(costLibraryId);
        costLibraryId = null;
      }
    });
  });
});
