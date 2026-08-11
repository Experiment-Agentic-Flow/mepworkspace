/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: specs/est-mep-graphical-create-estimate-item-length-takeoff.md
// seed: src/tests/est-mep/drawing-seed.spec.ts

import { test, expect } from '../../fixtures/index';
import type { IEstimateLineItem } from '../../core/configuration/types';
import { AllEstimatesPage } from '../../pages/all-estimates.page';
import { EstimatePage } from '../../pages/estimate.page';
import { GraphicalTakeoffCanvasPage } from '../../pages/graphical-takeoff-canvas.page';
import { assertSingleAuditRowMatches, assertRowTextValuesForDescription } from '../../utils/audit-trail-assertions';
import { parseOrchestratorBody, tryParseOrchestratorJson } from '../../utils/parse-orchestrator-response';
import { generateRunId } from '../../utils/run-id';

/**
 * Two-step Create + Takeoff workflow for a length-based Estimate Item on a
 * drawing-bearing estimate.
 *
 * Unlike the atomic Create-and-Takeoff panel exercised in
 * `estimate-item-takeoff-length.spec.ts`, this scenario separates the two
 * operations:
 *
 *   1. **Create** — opens the _Create and Takeoff Estimate Item_ side panel,
 *      supplies a description and an initial length annotation (10), and
 *      commits via `POST /estimatelineitem/v1/{estimateId}/components/create`.
 *   2. **Takeoff** — selects the newly created line item in the Estimate Items
 *      grid, activates the graphical canvas length-annotation tool, draws a
 *      length segment on the canvas, and commits via the takeoff orchestrator
 *      (`POST /takeofforchestrators/takeofforchestrator/component-line-items`).
 *
 * The Estimate is provisioned with a calibrated drawing via the
 * `sharedDrawingTakeoffEstimate` worker fixture so the graphical canvas is
 * visible and the `drawingId` column carries the actual drawing name rather
 * than `"No drawing"`.
 *
 * After the two-step flow the audit-trail grid must contain **two rows** —
 * one from the Create commit (length=10) and one from the Takeoff commit
 * (canvas-derived positive length) — both with the same description and
 * the same pricing/labor values.
 */
const T = {
  urlRoute: 60_000,
  createResponse: 30_000,
  panelHidden: 15_000,
  orchestratorResponse: 90_000,
  auditRowGate: 120_000,
  lengthsPoll: 60_000,
} as const;

test.describe('Graphical Create Estimate Item Length Takeoff (UI)', () => {
  // Canvas orchestrator is async (202); audit-trail rows can lag up to 120 s after commit.
  test.setTimeout(300_000);

  /** Captured from the initial create POST so afterEach can delete the line item. */
  let createdLineItemId: string | undefined;
  /** Captured from the canvas Takeoff orchestrator response (or resolved from audit trail API) for cleanup. */
  let takeoffLineItemId: string | undefined;
  /** Annotation group id for the canvas Takeoff — required to remove the canvas annotation on cleanup. */
  let takeoffAnnotationGroupId: string | undefined;
  /** Cached for cleanup so we do not have to re-resolve from the fixture. */
  let estimateIdForCleanup: string | undefined;

  test.beforeEach(() => {
    createdLineItemId = undefined;
    takeoffLineItemId = undefined;
    takeoffAnnotationGroupId = undefined;
    estimateIdForCleanup = undefined;
  });

  test.afterEach(async ({ estimatesApi }) => {
    // Create-step item has no canvas annotation group.
    if (createdLineItemId && estimateIdForCleanup) {
      try {
        await estimatesApi.deleteLineItem(estimateIdForCleanup, createdLineItemId);
      } catch (e) {
        console.warn(
          `[GraphicalCreateEstimateItemLengthTakeoff] Failed to delete Create line item ` +
            `${createdLineItemId} from estimate ${estimateIdForCleanup}: ` +
            `${e instanceof Error ? e.message : String(e)}`
        );
      }
    }
    // Canvas Takeoff item carries an annotation group that must be removed together.
    if (takeoffLineItemId && estimateIdForCleanup) {
      try {
        await estimatesApi.deleteLineItems(
          estimateIdForCleanup,
          [takeoffLineItemId],
          takeoffAnnotationGroupId ? [takeoffAnnotationGroupId] : []
        );
      } catch (e) {
        console.warn(
          `[GraphicalCreateEstimateItemLengthTakeoff] Failed to delete Takeoff line item ` +
            `${takeoffLineItemId} from estimate ${estimateIdForCleanup}: ` +
            `${e instanceof Error ? e.message : String(e)}`
        );
      }
    }
  });

  test('should show two audit-trail rows when a length-based estimate item is created and a separate canvas takeoff is performed', async ({
    page,
    estimatesApi,
    sharedDrawingTakeoffEstimate,
  }) => {
    estimateIdForCleanup = sharedDrawingTakeoffEstimate.estimateId;
    const drawingName = sharedDrawingTakeoffEstimate.drawingName;

    const description = `E2E-LengthTakeoff-${generateRunId()}`;
    const createLength = '10';
    const price = '20';
    const priceUnit = '100';
    const labor = '2';
    const laborUnit = '50';

    // Navigate to /all-estimates and open the drawing-bearing estimate.
    const allEstimatesPage = new AllEstimatesPage(page);
    await allEstimatesPage.goto();
    await allEstimatesPage.waitForEstimateRow(sharedDrawingTakeoffEstimate.estimateName);
    await allEstimatesPage.goToEstimate(sharedDrawingTakeoffEstimate.estimateName);

    const estimatePage = new EstimatePage(page);
    await estimatePage.waitForReady();

    // Drawing-bearing estimates route directly to /graphical-takeoff — no
    // "Continue without drawings" click needed.
    await expect(page).toHaveURL(/graphical-takeoff|drawings/, { timeout: T.urlRoute });

    // Open the Estimate Item tab.
    const itemsTab = await estimatePage.openEstimateItemsTab();

    // Register the create listener BEFORE any action that could
    // trigger the POST (race-prevention pattern).
    const createLineItemResponse = page.waitForResponse(
      (resp) =>
        /\/estimatelineitem\/v1\/[^/]+\/components\/create/.test(resp.url()) && resp.request().method() === 'POST',
      { timeout: T.createResponse }
    );

    // Click Create Item and fill the length-based form.
    const createPanel = await itemsTab.clickCreateItem();
    await createPanel.fillForm({
      description,
      measureType: 'length',
      length: createLength,
      price,
      priceUnit,
      labor,
      laborUnit,
    });

    // Commit the Create panel.
    await createPanel.clickCommit();

    const createResp = await createLineItemResponse;
    if (!createResp.ok()) {
      const body = await createResp.text().catch(() => '<unreadable body>');
      throw new Error(
        `[GraphicalCreateEstimateItemLengthTakeoff] POST /estimatelineitem/v1/.../components/create returned ` +
          `${createResp.status()} ${createResp.statusText()} — ${body}`
      );
    }
    const created = (await createResp.json()) as IEstimateLineItem;
    expect(
      created.id,
      'POST /estimatelineitem/v1/{estimateId}/components/create must return a line item id for cleanup'
    ).toBeTruthy();
    createdLineItemId = created.id;

    await expect(createPanel.panel).toBeHidden({ timeout: T.panelHidden });

    // Select the newly created row in the Estimate Items grid.
    await itemsTab.selectRow(description);

    // Click Takeoff to open the graphical takeoff panel.
    // In graphical mode the panel also activates the canvas length-annotation
    // tool. The returned TakeoffPanelPage is not used — canvas commit drives
    // the flow instead.
    await itemsTab.clickTakeoff();

    // Wait for the canvas and draw a length annotation.
    const takeoffCanvas = new GraphicalTakeoffCanvasPage(page);
    await takeoffCanvas.waitForReady();
    await takeoffCanvas.placeLengthAnnotation();

    // Register the orchestrator listener BEFORE canvas commit (race-prevention).
    // Canvas commit for a custom estimate item fires the component-line-items
    // orchestrator (POST .../component-line-items, 202 async) rather than
    // the direct /components/create path used by the non-canvas panel flow.
    const orchestratorResponse = page.waitForResponse(
      (resp) =>
        /\/takeofforchestrators\/takeofforchestrator\/component-line-items/.test(resp.url()) &&
        resp.request().method() === 'POST',
      { timeout: T.orchestratorResponse }
    );

    // Commit the length annotation via the canvas context menu.
    await takeoffCanvas.commitViaContextMenu();

    const orchResp = await orchestratorResponse;
    if (!orchResp.ok()) {
      const body = await orchResp.text().catch(() => '<unreadable body>');
      throw new Error(
        `[GraphicalCreateEstimateItemLengthTakeoff] Takeoff canvas commit orchestrator returned ` +
          `${orchResp.status()} ${orchResp.statusText()} — ${body}`
      );
    }
    const orchBody = await tryParseOrchestratorJson(orchResp);
    const { lineItemId: orchLineItemId, annotationGroupId: orchAnnotationGroupId } = parseOrchestratorBody(orchBody);
    if (orchLineItemId) takeoffLineItemId = orchLineItemId;
    if (orchAnnotationGroupId) takeoffAnnotationGroupId = orchAnnotationGroupId;

    // Open the Audit Trail tab and verify two rows.
    const auditTrail = await estimatePage.openAuditTrailTab();

    // Gate: both audit-trail rows must be present before asserting values.
    await expect
      .poll(async () => auditTrail.rowByDescription(description).count(), {
        timeout: T.auditRowGate,
        message:
          `[GraphicalCreateEstimateItemLengthTakeoff] Expected 2 audit-trail rows for "${description}" ` +
          `but they did not appear within 120 s.`,
      })
      .toBe(2);

    // Resolve IDs for cleanup from the audit trail API if the orchestrator
    // body did not return them inline (202 async bodies are often empty).
    if (!takeoffLineItemId) {
      const auditItems = await estimatesApi.getAuditTrailItems(estimateIdForCleanup!);
      for (const auditItem of auditItems as Record<string, unknown>[]) {
        const itemId = typeof auditItem['id'] === 'string' ? auditItem['id'] : '';
        if (!itemId || itemId === createdLineItemId) continue;
        const desc = typeof auditItem['itemDescription'] === 'string' ? auditItem['itemDescription'] : '';
        if (desc === description) {
          takeoffLineItemId = itemId;
          if (!takeoffAnnotationGroupId && typeof auditItem['annotationGroupId'] === 'string') {
            takeoffAnnotationGroupId = auditItem['annotationGroupId'] as string;
          }
          break;
        }
      }
    }
    if (!takeoffLineItemId) {
      test.info().annotations.push({
        type: 'warn',
        description:
          '[GraphicalCreateEstimateItemLengthTakeoff] takeoffLineItemId could not be resolved — takeoff line item may not be cleaned up.',
      });
    }

    // Verify text + numeric columns on the first matching row via the shared
    // utility. `origin` is omitted here — it is verified order-independently
    // across both rows below via assertRowTextValuesForDescription.
    await assertSingleAuditRowMatches(auditTrail, description, {
      text: {
        itemDescription: description,
        catalog: 'Estimate Items',
        catalogNumber: '',
        sizeString: '',
        'componentProperties.installationType': '',
        manufacturer: '',
        'componentProperties.material': '',
        'componentProperties.color': '',
        'componentProperties.finish': '',
      },
      numeric: {
        priceQuantity: Number(priceUnit),
        laborQuantity: Number(laborUnit),
        unitPrice: Number(price),
        labor: Number(labor),
      },
    });

    // Verify lengths across BOTH rows: row 1 (Create, panel input) has length=10;
    // row 2 (Takeoff, canvas annotation) has a canvas-derived positive length.
    const createLen = Number(createLength);
    await expect
      .poll(
        async () => {
          const lengths = await auditTrail.getLengthsForDescription(description);
          if (
            lengths.length !== 2 ||
            !lengths.includes(createLen) ||
            lengths.some((l) => l <= 0) ||
            lengths.every((l) => l === createLen)
          ) {
            return null;
          }
          return lengths;
        },
        {
          timeout: T.lengthsPoll,
          message:
            `[GraphicalCreateEstimateItemLengthTakeoff] Expected two length rows for "${description}" ` +
            `(one with length=${createLength} from Create, one canvas-derived > 0) ` +
            `but they did not appear within 60 s.`,
        }
      )
      .not.toBeNull();

    // Verify origin and drawingId across both rows (order-independent).
    await assertRowTextValuesForDescription(auditTrail, description, 'origin', ['Manual', 'Manual']);
    await assertRowTextValuesForDescription(auditTrail, description, 'drawingId', [drawingName, drawingName]);
  });
});
