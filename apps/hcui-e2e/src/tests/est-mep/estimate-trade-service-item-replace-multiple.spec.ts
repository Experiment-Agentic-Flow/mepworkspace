/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { test, expect, DEFAULT_TOPAZ_COMPONENT_DISCOVERY_BASE_URL } from '../../fixtures/index';
import { AllEstimatesPage } from '../../pages/all-estimates.page';
import { AuditTrailGridPage } from '../../pages/audit-trail-grid.page';
import { EstimatePage } from '../../pages/estimate.page';
import { randomUUID } from 'crypto';
import { readConnectLicenseId, readUserApplicationSettings } from '../../auth/token-helper';
import { EstimateWithTakeoffItem } from '../../apis/estimates/estimateWithTakeoffItem';
import { cleanupReplaceEstimate } from '../../utils/estimate-replace-cleanup';

/**
 * Replace all identical Trade Service rows from audit trail in one action.
 *
 * The scenario creates multiple identical line items in the same estimate,
 * then triggers Replace from one selected row with "replace other identical"
 * enabled, and verifies all identical rows are replaced.
 */
test.describe('Audit trail - Trade Service Replace Item (Multiple identical instances)', () => {
  // Default 30s timeout is too short: the flow seeds multiple line items via
  // API, then drives UI takeoff, search, and replace-all-identical polling.
  test.describe.configure({ timeout: 300_000 });

  let createdLineItemIds: string[] = [];
  let estimateIdForCleanup: string | undefined;

  test.beforeEach(() => {
    createdLineItemIds = [];
    estimateIdForCleanup = undefined;
  });

  test.afterEach(async ({ estimatesApi }, testInfo) => {
    await cleanupReplaceEstimate(
      estimatesApi,
      testInfo,
      'ReplaceItemTradeServiceItemMultiple',
      estimateIdForCleanup,
      createdLineItemIds
    );

    createdLineItemIds = [];
    estimateIdForCleanup = undefined;
  });

  test('replace all identical Trade Service audit-trail rows when replace-all checkbox is enabled', async ({
    page,
    request,
    envConfig,
    sharedTakeoffEstimate,
    estimatesApi,
    authFilePath,
  }, testInfo) => {
    const searchTerm = envConfig.testData.tradeServiceCountCatalogNumber;
    const replaceSearchTerm = envConfig.testData.tradeServiceReplaceCatalogNumber;
    const topazContinentCode = envConfig.testData.tradeServiceTopazContinentCode;
    const topazTradeDiscipline = envConfig.testData.tradeServiceTopazTradeDiscipline;
    const takeoffCalls = envConfig.testData.tradeServiceTakeoffCalls;
    const count = 5;

    const licenseId = readConnectLicenseId(authFilePath);
    const { industry, region, tenant } = readUserApplicationSettings(authFilePath);
    const customerForestId = `MepWbsCustomerForest_${tenant}_${envConfig.environment}`;

    const estimateWithItemHelper = new EstimateWithTakeoffItem(
      request,
      estimatesApi.token,
      envConfig.estimatesApiBaseUrl ?? envConfig.projectsApiBaseUrl ?? envConfig.baseUrl,
      envConfig.topazComponentDiscoveryBaseUrl ?? DEFAULT_TOPAZ_COMPONENT_DISCOVERY_BASE_URL
    );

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
    const originalItemDescription = created.lineItem.itemDescription ?? '';
    createdLineItemIds = created.lineItems.map((lineItem) => lineItem.id);
    const expectedReplaceCount = created.lineItems.length;

    expect(originalItemDescription).toBeTruthy();

    const allEstimatesPage = new AllEstimatesPage(page);
    await allEstimatesPage.goto();
    await allEstimatesPage.waitForEstimateRow(created.estimate.name);
    await allEstimatesPage.goToEstimate(created.estimate.name);

    const estimatePage = new EstimatePage(page);
    await estimatePage.waitForReady();

    const auditTrail = await estimatePage.openAuditTrailTab();

    // Verify we have the identical seed rows before running replace-all.
    await expect
      .poll(
        async () => {
          const items = await estimatesApi.getAuditTrailItems(estimateIdForCleanup!);
          return (items as Record<string, unknown>[]).filter(
            (item) =>
              typeof item['itemDescription'] === 'string' &&
              AuditTrailGridPage.normalizeCellText(String(item['itemDescription'])) ===
                AuditTrailGridPage.normalizeCellText(originalItemDescription)
          ).length;
        },
        { timeout: 90_000 }
      )
      .toBe(expectedReplaceCount);

    await auditTrail.selectFirstRow();
    const replacePanel = await auditTrail.clickReplaceItem();

    await replacePanel.clickSearchTab();
    await replacePanel.ensureProvider('Trade Service');
    await replacePanel.search(replaceSearchTerm);
    await replacePanel.selectFirstResult();
    await replacePanel.verifySelectedReplacement(replaceSearchTerm);

    // Replace all identical instances from the audit trail.
    await replacePanel.setReplaceIdenticalItems(true);

    const replaceLineItemResponse = page.waitForResponse(
      (resp) =>
        /\/estimatelineitem\/v1\/[^/]+\/components\/replace/.test(resp.url()) && resp.request().method() === 'POST',
      { timeout: 60_000 }
    );

    await replacePanel.clickReplaceItem();

    const replaceResponse = await replaceLineItemResponse;
    if (!replaceResponse.ok()) {
      const body = await replaceResponse.text().catch(() => '<unreadable body>');
      throw new Error(
        `[ReplaceItemTradeServiceItemMultiple] POST /estimatelineitem/v1/.../components/replace ` +
          `returned ${replaceResponse.status()} ${replaceResponse.statusText()} — ${body}`
      );
    }

    let rawPayload: Record<string, unknown> | undefined;
    try {
      rawPayload = replaceResponse.request().postDataJSON() as Record<string, unknown>;
    } catch (e) {
      throw new Error(
        `[ReplaceItemTradeServiceItemMultiple] Could not parse replace request body as JSON: ${
          e instanceof Error ? e.message : String(e)
        }`
      );
    }
    expect(rawPayload, 'Replace request must carry a JSON body with a replacementComponent field').toBeTruthy();
    const replacementComponent = rawPayload?.['replacementComponent'];
    expect(replacementComponent, 'replacementComponent must be present in the replace request payload').toBeTruthy();
    expect(rawPayload?.['isReplaceAllInstances']).toBe(true);

    const rc = replacementComponent as Record<string, unknown>;
    expect(rc['itemDescription'], 'replacementComponent.itemDescription must be a non-empty string').toBeTruthy();

    await expect(replacePanel.openPanel).toBeHidden({ timeout: 15_000 });

    const normalizedReplacementDescription = AuditTrailGridPage.normalizeCellText(String(rc['itemDescription']));
    const normalizedOriginalDescription = AuditTrailGridPage.normalizeCellText(originalItemDescription);

    // Shared row verifier now supports bulk cardinality checks.
    await auditTrail.verifyRowAfterReplace(rc, {
      expectedCount: count,
      expectedRowCount: expectedReplaceCount,
      expectedReplaceCount,
      normalizedOriginalDescription,
      auditRowsFetcher: async () =>
        (await estimatesApi.getAuditTrailItems(estimateIdForCleanup!)) as Record<string, unknown>[],
      extraInvariants: { catalog: 'Trade Service' },
    });

    // UI-level verification: the audit-trail grid should no longer render
    // the original description.
    await expect
      .poll(async () => auditTrail.rowByDescription(originalItemDescription).count(), {
        timeout: 30_000,
      })
      .toBe(0);

    // Resolve replacement line-item ids for cleanup.
    try {
      const items = await estimatesApi.getAuditTrailItems(estimateIdForCleanup!);
      const rows = items as Record<string, unknown>[];
      createdLineItemIds = rows
        .filter((item) => {
          if (typeof item['itemDescription'] !== 'string') return false;
          return (
            AuditTrailGridPage.normalizeCellText(String(item['itemDescription'])) === normalizedReplacementDescription
          );
        })
        .map((item) => item['id'])
        .filter((id): id is string => typeof id === 'string' && id.length > 0);
    } catch (e) {
      // The pre-replace ids in `createdLineItemIds` no longer exist server-side
      // once the replace above succeeds, so retrying delete against them would
      // just produce a misleading recurring failure annotation. Clear the set —
      // teardown's deleteEstimate call still removes any leftover line items.
      createdLineItemIds = [];
      testInfo.annotations.push({
        type: 'warning',
        description: `[ReplaceItemTradeServiceItemMultiple] Failed to resolve replacement ids from audit-trail: ${
          e instanceof Error ? e.message : String(e)
        }. Skipping line-item delete; teardown will still delete the estimate.`,
      });
    }
  });
});
