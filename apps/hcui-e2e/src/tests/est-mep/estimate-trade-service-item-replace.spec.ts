/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: specs/est-mep-estimate-trade-service-item-replace.md
// seed: src/tests/est-mep/estimate.seed.spec.ts

import { test, expect, DEFAULT_TOPAZ_COMPONENT_DISCOVERY_BASE_URL } from '../../fixtures/index';
import { AllEstimatesPage } from '../../pages/all-estimates.page';
import { AuditTrailGridPage } from '../../pages/audit-trail-grid.page';
import { EstimatePage } from '../../pages/estimate.page';
import { AUTH_FILE } from '../../auth/constants';
import { readConnectLicenseId, readUserApplicationSettings } from '../../auth/token-helper';
import { EstimateWithTakeoffItem } from '../../apis/estimates/estimateWithTakeoffItem';
import { randomUUID } from 'crypto';

/**
 * Replace a count-based Trade Service item from the audit trail via the
 * Replace Item slider panel.
 *
 * The test creates the line item through the takeoff API first, then opens
 * the audit-trail replace workflow, verifies the selected replacement row,
 * and confirms the replace request updates the audit-trail row. Cleanup runs
 * in afterEach so any created line item is removed even when the test fails.
 */

test.describe('Audit trail - Trade Service Replace Item (Single instance)', async () => {
  test.setTimeout(300_000);

  /** Captured from the line-item create POST so afterEach can delete them. */
  let createdLineItemIds: string[] = [];
  /** Cached for cleanup so we don't have to re-resolve from the fixture. */
  let estimateIdForCleanup: string | undefined;

  test.beforeEach(() => {
    // Reset cleanup state for each test run so afterEach only deletes the
    // line item(s) created by the current scenario.
    createdLineItemIds = [];
    estimateIdForCleanup = undefined;
  });

  await test.afterEach(async ({ estimatesApi }) => {
    if (createdLineItemIds.length > 0 && estimateIdForCleanup) {
      const uniqueIds = Array.from(new Set(createdLineItemIds.filter(Boolean)));
      try {
        await estimatesApi.deleteLineItems(estimateIdForCleanup, uniqueIds);
      } catch (e) {
        console.error(
          `[ReplaceItemTradeServiceItem] Failed to delete line item(s) ${uniqueIds.join(', ')} ` +
            `from estimate ${estimateIdForCleanup}: ${e instanceof Error ? e.message : String(e)}`
        );
      }
    }

    if (estimateIdForCleanup) {
      try {
        await estimatesApi.deleteEstimate(estimateIdForCleanup);
      } catch (e) {
        console.error(
          `[ReplaceItemTradeServiceItem] Failed to delete estimate ${estimateIdForCleanup}: ${
            e instanceof Error ? e.message : String(e)
          }`
        );
      }
    }

    createdLineItemIds = [];
    estimateIdForCleanup = undefined;
  });

  test('take off a count-based Trade Service item, select the audit-trail row and click Replace', async ({
    page,
    request,
    envConfig,
    sharedTakeoffEstimate,
    estimatesApi,
  }) => {
    const searchTerm = envConfig.testData.tradeServiceCountCatalogNumber;
    const replaceSearchTerm = envConfig.testData.tradeServiceReplaceCatalogNumber;
    const topazContinentCode = envConfig.testData.tradeServiceTopazContinentCode;
    const topazTradeDiscipline = envConfig.testData.tradeServiceTopazTradeDiscipline;
    const takeoffCalls = envConfig.testData.tradeServiceTakeoffCalls;
    const count = 5;

    const licenseId = readConnectLicenseId(AUTH_FILE);
    const { industry, region, tenant } = readUserApplicationSettings(AUTH_FILE);
    const customerForestId = `MepWbsCustomerForest_${tenant}_${envConfig.environment}`;

    // Reuse the authenticated `estimatesApi` fixture's token instead of
    // re-reading the on-disk AUTH_FILE to avoid race windows with other
    // workers that may refresh the file concurrently.
    const estimateWithItemHelper = new EstimateWithTakeoffItem(
      request,
      estimatesApi.token,
      envConfig.estimatesApiBaseUrl ?? envConfig.projectsApiBaseUrl ?? envConfig.baseUrl,
      envConfig.topazDiscoveryApiBaseUrl ?? DEFAULT_TOPAZ_COMPONENT_DISCOVERY_BASE_URL
    );
    // We create a fresh estimate for this test rather than reusing
    // sharedTakeoffEstimate directly — only its projectId/projectName are
    // pulled from the shared fixture (to takeoff into an existing project),
    // while the estimate itself is created (and torn down) per test run so
    // this scenario can't collide with other tests sharing that estimate
    const created = await estimateWithItemHelper.createEstimateWithTradeServiceItem({
      estimateName: `Estimate-${randomUUID()}`,
      projectId: sharedTakeoffEstimate.projectId,
      projectName: sharedTakeoffEstimate.projectName,
      licenseId,
      customerForestId,
      industry,
      region,
      tradeServiceItem: {
        catalogNumber: searchTerm,
        count,
        continentCode: topazContinentCode,
        tradeDiscipline: topazTradeDiscipline,
        takeoffCalls,
      },
    });

    estimateIdForCleanup = created.estimate.id;
    createdLineItemIds = created.lineItems.map((li) => li.id);

    // Navigate to the newly created estimate (loads fresh with the item already in DB)
    const allEstimatesPage = new AllEstimatesPage(page);
    await allEstimatesPage.goto();
    await allEstimatesPage.waitForEstimateRow(created.estimate.name);
    await allEstimatesPage.goToEstimate(created.estimate.name);

    const estimatePage = new EstimatePage(page);
    await estimatePage.waitForReady();

    // Open the Audit Trail tab and select the first created row.
    const auditTrail = await estimatePage.openAuditTrailTab();
    await auditTrail.selectFirstRow();

    // Click the Replace toolbar button — opens the Replace Item slider panel
    const replacePanel = await auditTrail.clickReplaceItem();

    // Search is the default replace dialog tab. Click it explicitly
    // in case the panel opened on a different toolbar item.
    await replacePanel.clickSearchTab();

    // Ensure the provider is set to Trade Service and search for a replacement.
    // TP7152 is a different count-based Trade Service item from the same
    // ElectricalNA catalog — using a distinct catalog number from TP7102
    // ensures verifyRowAfterReplace asserts a real component swap, not a
    // no-op replace against the same item.
    await replacePanel.ensureProvider('Trade Service');
    await replacePanel.search(replaceSearchTerm);

    // Select the first result as the replacement item
    await replacePanel.selectFirstResult();

    // Verify the Selected Replacement grid populated with the chosen item
    // before proceeding — guards against the grid not reflecting the
    // selection (e.g. a timing issue between the click and the NgRx
    // store update that feeds the grid's input binding).
    await replacePanel.verifySelectedReplacement(replaceSearchTerm);

    // Register the replace-POST listener BEFORE clicking Replace Item so
    // the listener is in place when the button fires the request
    // (same HON-38228 race-prevention pattern as the initial takeoff POST).
    // The replace endpoint is POST /estimatelineitem/v1/{estimateId}/components/replace.
    const replaceLineItemResponse = page.waitForResponse(
      (resp) =>
        /\/estimatelineitem\/v1\/[^/]+\/components\/replace/.test(resp.url()) && resp.request().method() === 'POST',
      { timeout: 60_000 }
    );

    // Click the Replace Item button to confirm
    await replacePanel.clickReplaceItem();

    // Validate the replace response
    // NOTE: POST /estimatelineitem/v1/.../components/replace returns an
    // empty body (the effect maps the response to a success action without
    // reading it — see estimate-takeoff.effects.ts replaceEstimateLineItem$).
    // Parsing with .json() would throw "Unexpected end of JSON input".
    // We assert ok() only; post-replace verification is done via the
    // audit trail grid below.
    const replaceResponse = await replaceLineItemResponse;
    if (!replaceResponse.ok()) {
      const body = await replaceResponse.text().catch(() => '<unreadable body>');
      throw new Error(
        `[ReplaceItemTradeServiceItem] POST /estimatelineitem/v1/.../components/replace ` +
          `returned ${replaceResponse.status()} ${replaceResponse.statusText()} — ${body}`
      );
    }

    // The request PAYLOAD has catalog fields nested under `replacementComponent`:
    //   { isReplaceAllInstances, estimateLineItemId, replacementComponent: { ... } }
    let rawPayload: Record<string, unknown> | undefined;
    try {
      rawPayload = replaceResponse.request().postDataJSON() as Record<string, unknown>;
    } catch (e) {
      throw new Error(
        `[ReplaceItemTradeServiceItem] Could not parse replace request body as JSON: ${
          e instanceof Error ? e.message : String(e)
        }`
      );
    }
    expect(rawPayload, 'Replace request must carry a JSON body with a replacementComponent field').toBeTruthy();
    expect(rawPayload?.['isReplaceAllInstances'], 'Replace request must target a single instance only').toBe(false);
    const rc = rawPayload?.['replacementComponent'];
    expect(rc, 'replacementComponent must be present in the replace request payload').toBeTruthy();
    const rcObj = rc as Record<string, unknown>;
    expect(rcObj['itemDescription'], 'replacementComponent.itemDescription must be a non-empty string').toBeTruthy();

    // The replace payload sends installationType/material flat on rc —
    // verifyRowAfterReplace uses BACKEND_TO_GRID_FIELD_AFTER_REPLACE which
    // maps them to componentProperties.* without any reshape needed here.

    // Wait for the Replace Item panel to close
    await expect(replacePanel.openPanel).toBeHidden({ timeout: 15_000 });

    // Verify the audit trail row now shows the replacement item.
    await auditTrail.verifyRowAfterReplace(rcObj, {
      expectedCount: count,
      extraInvariants: { catalog: 'Trade Service' },
    });

    // Resolve replacement line-item id from audit-trail for cleanup (the replace
    // POST returns an empty body so the server-assigned id may be unknown).
    // Resolve replacement line-item id from audit-trail for cleanup. This
    // block should not throw — failure to resolve the replacement id is an
    // operational cleanup issue rather than a test correctness failure.
    try {
      const auditItems = await estimatesApi.getAuditTrailItems(estimateIdForCleanup!);
      const normalize = AuditTrailGridPage.normalizeCellText;
      const targetDesc = normalize(String(rcObj['itemDescription']));
      const replacementItem = (auditItems as Record<string, unknown>[]).find((item) => {
        const apiDesc = typeof item['itemDescription'] === 'string' ? normalize(item['itemDescription']) : '';
        return apiDesc === targetDesc && typeof item['id'] === 'string' && item['id'];
      });

      if (replacementItem && typeof replacementItem['id'] === 'string' && replacementItem['id']) {
        createdLineItemIds = [replacementItem['id'] as string];
      } else {
        console.warn(
          `[ReplaceItemTradeServiceItem] Could not resolve replacement id from audit-trail for description="${targetDesc}". Cleanup will skip deleting the replacement.`
        );
        createdLineItemIds = [];
      }
    } catch (e) {
      console.warn(
        `[ReplaceItemTradeServiceItem] Failed to resolve replacement id from audit-trail: ${
          e instanceof Error ? e.message : String(e)
        }. Cleanup will skip deleting the replacement.`
      );
      createdLineItemIds = [];
    }
  });
});
