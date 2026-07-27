/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: specs/estimates/add-new-item-in-estimate.md
// seed: src/tests/estimates/create-estimate.seed.spec.ts

import { test, expect } from "../../fixtures/index";
import { EstimatesPage } from "../../pages/estimates.page";
import { EstimateSpreadsheetPage } from "../../pages/estimate-spreadsheet.page";
import { isUuid } from "../../utils/uuid";
import {
  clearPendingEstimateCleanup,
  registerPendingEstimateCleanup,
} from "../../utils/save-runtime-ids";

const ITEM_DATA = {
  code: '0012',
  description: 'Color renderings, matted, eye level, 1 building, 20" x 30", minimum',
  takeoffQuantity: '10',
  takeoffUnit: 'SF',
  laborHours: '100',
  laborRate: '20',
  subcontractorProductivity: '10',
  subcontractorUnitCost: '60',
  materialPrice: '200',
  equipmentHours: '60',
  equipmentRate: '12',
} as const;

/**
 * Grid column field names, as bound to the spreadsheet component
 * (header cell ids are rendered as `header{fieldName}` — see
 * libs/ecui/shared/spreadsheet/feature/src/lib/spreadsheet.component.html).
 * Cost field names verified against the label→field mapping in
 * libs/ecui/shared/estimates/feature/.../view/transition.spec.ts.
 */
const FIELDS = {
  code: 'code',
  description: 'description',
  takeoffQuantity: 'takeoffQuantity',
  takeoffUnit: 'takeoffUnit',
  laborHours: 'costItemsByCode.Labor.quantity',
  laborRate: 'costItemsByCode.Labor.rate',
  laborUnitCost: 'costItemsByCode.Labor.unitCost',
  laborTotal: 'costItemsByCode.Labor.total',
  subcontractorProductivity: 'costItemsByCode.Subcontractor.conversionByUnit',
  subcontractorHours: 'costItemsByCode.Subcontractor.quantity',
  subcontractorUnitCost: 'costItemsByCode.Subcontractor.unitCost',
  subcontractorTotal: 'costItemsByCode.Subcontractor.total',
  materialPrice: 'costItemsByCode.Material.rate',
  materialQuantity: 'costItemsByCode.Material.quantityAdjusted',
  materialUnitCost: 'costItemsByCode.Material.unitCost',
  materialTotal: 'costItemsByCode.Material.total',
  equipmentHours: 'costItemsByCode.Equipment.quantity',
  equipmentRate: 'costItemsByCode.Equipment.rate',
  equipmentUnitCost: 'costItemsByCode.Equipment.unitCost',
  equipmentTotal: 'costItemsByCode.Equipment.total',
  totalUnitCost: 'totalUnitCost',
  total: 'total',
} as const;

const EXPECTED_DERIVED = {
  laborUnitCost: 200,
  laborTotal: 2000,
  subcontractorHours: 100,
  subcontractorTotal: 600,
  materialQuantity: 10,
  materialUnitCost: 200,
  materialTotal: 2000,
  equipmentUnitCost: 72,
  equipmentTotal: 720,
  totalUnitCost: 532,
  total: 5320,
} as const;

function parseGridNumber(text: string): number {
  const parsed = Number(text.replace(/[^0-9.-]/g, ''));
  return Number.isFinite(parsed) ? parsed : NaN;
}

/**
 * Payload sent to POST /estimatedata/estimate.
 * Mirrors CreateMEPEstimateDto.initPayload(2000, "sqft") from the ECUI state layer.
 * customPayload format matches MEPEstimateCustomPayload.toString() output.
 */
const ADD_ESTIMATE_PAYLOAD = {
  laborUnits: 'Trimble Labor',
  contentLanguage: 'en',
  customPayload: JSON.stringify({
    misc: {},
    jobEstimate: { jobSize: 2000, jobUnit: 'sqft' },
    client: {},
    wbs: {},
  }),
} as const;

test.setTimeout(180_000);

test.describe('Add Item to Estimate', () => {
  test.describe.configure({ mode: 'serial' });

  let estimateName: string;
  let estimateId: string | null = null;

  test.beforeEach(() => {
    estimateName = EstimatesPage.generateUniqueName();
    estimateId = null;
  });

   test.afterEach(async ({ estimatesApi }) => {
    if (isUuid(estimateId)) {
      registerPendingEstimateCleanup(estimateId);
      try {
        await estimatesApi.deleteEstimate(estimateId);
        clearPendingEstimateCleanup(estimateId);
      } catch (e) {
        const safeId = estimateId.replace(/[^a-f0-9-]/g, '');
        const msg = `[afterEach] Failed to delete estimate "${safeId}": ${e instanceof Error ? e.message : String(e)}`;
        console.error(msg);
        expect.soft(false, msg).toBe(true);
      }
    }
  });

  test('Add new item, verify values, delete item row', async ({ page, estimatesApi, getLogin }) => {
    const spreadsheetPage = new EstimateSpreadsheetPage(page);
    const ownerEmail = getLogin('ProjectOwner').userName;

    // 1. Create estimate via API (POST /estimatedata/estimate — same endpoint as ECUI state layer)
    const estimate = await estimatesApi.addEstimate({
      name: estimateName,
      estimatorName: ownerEmail,
      ...ADD_ESTIMATE_PAYLOAD,
    });
    estimateId = estimate.id;
    expect(isUuid(estimateId), "Expected a valid UUID estimate ID from addEstimate").toBeTruthy();

    // 2. Navigate directly to the estimate spreadsheet using the known ID
    await page.goto(`/estimates/${estimateId}`);

    // 3. Wait for the spreadsheet page to fully load
    await spreadsheetPage.waitForLoad();

    let rowY = 0;
    await test.step('Click Add new and assert placeholder row', async () => {
      rowY = await spreadsheetPage.clickAddNewRowAndGetCenterY();
    });

    await test.step('Fill item cells per spec data', async () => {
      await spreadsheetPage.editCell(FIELDS.code, rowY, ITEM_DATA.code);
      await spreadsheetPage.editCell(FIELDS.description, rowY, ITEM_DATA.description);
      await spreadsheetPage.editCell(FIELDS.takeoffQuantity, rowY, ITEM_DATA.takeoffQuantity);
      await spreadsheetPage.editCell(FIELDS.takeoffUnit, rowY, ITEM_DATA.takeoffUnit);
      await spreadsheetPage.editCell(FIELDS.laborHours, rowY, ITEM_DATA.laborHours);
      await spreadsheetPage.editCell(FIELDS.laborRate, rowY, ITEM_DATA.laborRate);
      await spreadsheetPage.editCell(FIELDS.subcontractorProductivity, rowY, ITEM_DATA.subcontractorProductivity);
      await spreadsheetPage.editCell(FIELDS.subcontractorUnitCost, rowY, ITEM_DATA.subcontractorUnitCost);
      await spreadsheetPage.editCell(FIELDS.materialPrice, rowY, ITEM_DATA.materialPrice);
      await spreadsheetPage.editCell(FIELDS.equipmentHours, rowY, ITEM_DATA.equipmentHours);
      await spreadsheetPage.editCell(FIELDS.equipmentRate, rowY, ITEM_DATA.equipmentRate);

      // Scroll back to the leftmost columns so the assertions below see them.
      await spreadsheetPage.scrollColumnIntoView(FIELDS.code);
    });

    await test.step('Assert row values', async () => {
      // Scope assertions to the grid row that carries the item code —
      // page-wide text lookups can match unrelated chrome (e.g. "Default Views (10)").
      // NOTE: the Wijmo .wj-row wrapper reports zero size (cells are absolutely
      // positioned), so assert cell visibility + row text instead of row visibility.
      const itemRow = spreadsheetPage.rowByCode(ITEM_DATA.code);

      await expect(spreadsheetPage.codeCell(ITEM_DATA.code)).toBeVisible({ timeout: 30_000 });
      await expect(itemRow).toContainText(ITEM_DATA.description.slice(0, 30));
      await expect(itemRow).toContainText(ITEM_DATA.takeoffQuantity);
      await expect(itemRow).toContainText(ITEM_DATA.takeoffUnit);
    });

    await test.step('Assert calculated cells populated by ECUI', async () => {
      const assertComputed = async (field: string, expected: number): Promise<void> => {
        const text = await spreadsheetPage.readCellText(field, rowY);
        const actual = parseGridNumber(text);
        expect(actual, `Expected ${field} to parse as number. Raw cell text: "${text}"`).not.toBeNaN();
        expect(actual, `Unexpected value for ${field}. Raw cell text: "${text}"`).toBeCloseTo(expected, 2);
      };

      await assertComputed(FIELDS.laborUnitCost, EXPECTED_DERIVED.laborUnitCost);
      await assertComputed(FIELDS.laborTotal, EXPECTED_DERIVED.laborTotal);
      await assertComputed(FIELDS.subcontractorHours, EXPECTED_DERIVED.subcontractorHours);
      await assertComputed(FIELDS.subcontractorTotal, EXPECTED_DERIVED.subcontractorTotal);
      await assertComputed(FIELDS.materialQuantity, EXPECTED_DERIVED.materialQuantity);
      await assertComputed(FIELDS.materialUnitCost, EXPECTED_DERIVED.materialUnitCost);
      await assertComputed(FIELDS.materialTotal, EXPECTED_DERIVED.materialTotal);
      await assertComputed(FIELDS.equipmentUnitCost, EXPECTED_DERIVED.equipmentUnitCost);
      await assertComputed(FIELDS.equipmentTotal, EXPECTED_DERIVED.equipmentTotal);
      await assertComputed(FIELDS.totalUnitCost, EXPECTED_DERIVED.totalUnitCost);
      await assertComputed(FIELDS.total, EXPECTED_DERIVED.total);
    });

    await test.step('Delete row and verify it is removed', async () => {
      // Select the row by clicking its Code cell, then use the toolbar Delete
      // button (icon-button renders id="{itemId}Button" from ToolbarItem id).
      await spreadsheetPage.scrollColumnIntoView(FIELDS.code);
      await spreadsheetPage.selectRowByCode(ITEM_DATA.code);
      await expect(spreadsheetPage.deleteButton).toBeEnabled({ timeout: 15_000 });
      await spreadsheetPage.deleteSelectedRow();

      await expect(page.getByRole('gridcell', { name: ITEM_DATA.code, exact: true })).toHaveCount(0, {
        timeout: 30_000,
      });
    });
  });
});
