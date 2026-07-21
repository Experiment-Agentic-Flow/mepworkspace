/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: specs/create-new-cost-library.md
// seed: src/tests/libraries/create-new-cost-library.seed.spec.ts

import { test, expect } from '../../fixtures/index';
import { CostLibrariesPage } from '../../pages/cost-libraries.page';
import { clearPendingCostLibraryCleanup, registerPendingCostLibraryCleanup } from '../../utils/save-runtime-ids';

test.setTimeout(90_000);

test.describe('Create New Cost Library', () => {
  let costLibraryName: string;
  let costLibraryId: string | null = null;

  test.beforeEach(() => {
    costLibraryName = CostLibrariesPage.generateUniqueName();
    costLibraryId = null;
  });

  test.afterEach(async ({ costLibrariesApi }) => {
    if (CostLibrariesPage.isValidCostLibraryId(costLibraryId)) {
      registerPendingCostLibraryCleanup(costLibraryId);
      try {
        await costLibrariesApi.deleteCostLibrary(costLibraryId);
        clearPendingCostLibraryCleanup(costLibraryId);
      } catch (e) {
        const safeId = costLibraryId.replace(/[^a-f0-9-]/g, '');
        expect
          .soft(
            null,
            `[afterEach] Failed to delete cost library "${safeId}": ${e instanceof Error ? e.message : String(e)}`
          )
          .toBeNull();
      }
    }
  });

  test('Create New Cost Library and verify it appears in the list', async ({ page }) => {
    const librariesPage = new CostLibrariesPage(page);
    await librariesPage.goto();

    await librariesPage.clickAddCostLibrary();
    await librariesPage.fillName(costLibraryName);
    await librariesPage.clickCreate();

    await librariesPage.waitForDetailPageNavigation();
    costLibraryId = librariesPage.extractCostLibraryIdFromUrl();
    expect(costLibraryId, 'Expected a valid UUID cost library ID in the URL').toBeTruthy();

    await librariesPage.waitForSpinnerHidden();
    await librariesPage.expectBreadcrumbName(costLibraryName);
    await librariesPage.clickSettings();
    await librariesPage.expectSettingsPanelName(costLibraryName);

    await librariesPage.goto();
    await librariesPage.expectLibraryCardVisible(costLibraryName);
  });
});
