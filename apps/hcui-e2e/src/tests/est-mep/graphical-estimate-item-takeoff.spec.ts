/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: specs/est-mep-estimate-item-takeoff-with-drawing.md
// seed: src/tests/est-mep/drawing-seed.spec.ts

import { test, expect } from "../../fixtures/index";
import { AllEstimatesPage } from "../../pages/all-estimates.page";
import { EstimatePage } from "../../pages/estimate.page";
import { generateRunId } from "../../utils/run-id";

/**
 * HON-38763 � Estimate Item Takeoff on a drawing-bearing estimate (UI),
 * with audit-trail row verification.
 *
 * The canvas commit dispatches TakeoffOrchestratorAction.generateLineItem which
 * calls POST /takeofforchestrators/takeofforchestrator/component-line-items (async 202).
 * This differs from the non-canvas panel flow (/estimatelineitem/v1/{id}/components/create).
 * We intercept the orchestrator endpoint and poll the audit trail for the row.
 */
test.describe("Graphical Estimate Item Takeoff on Drawing-Bearing Estimate (UI)", () => {
  test.setTimeout(300_000);

  let createdLineItemId: string | undefined;
  let createdAnnotationGroupId: string | undefined;
  let estimateIdForCleanup: string | undefined;

  test.beforeEach(() => {
    createdLineItemId = undefined;
    createdAnnotationGroupId = undefined;
    estimateIdForCleanup = undefined;
  });

  test.afterEach(async ({ estimatesApi }) => {
    if (createdLineItemId && estimateIdForCleanup) {
      try {
        await estimatesApi.deleteLineItems(
          estimateIdForCleanup,
          [createdLineItemId],
          createdAnnotationGroupId ? [createdAnnotationGroupId] : []
        );
      } catch (e) {
        console.error(
          `[GraphicalEstimateItemTakeoff] Failed to delete line item ` +
            `${createdLineItemId} from estimate ${estimateIdForCleanup}: ` +
            `${e instanceof Error ? e.message : String(e)}`
        );
      }
    }
    createdLineItemId = undefined;
    createdAnnotationGroupId = undefined;
    estimateIdForCleanup = undefined;
  });

  test("annotate count on drawing canvas and verify audit-trail row", async ({
    page,
    estimatesApi,
    sharedDrawingTakeoffEstimate,
  }) => {
    estimateIdForCleanup = sharedDrawingTakeoffEstimate.estimateId;
    const estimateId = sharedDrawingTakeoffEstimate.estimateId;

    const description = `E2E-LineItem-Drawing-${generateRunId()}`;
    const initialCount = "5";
    const price = "20";
    const priceUnit = "100";
    const labor = "2";
    const laborUnit = "50";

    // Step 2 � Navigate to the drawing-bearing estimate.
    const allEstimatesPage = new AllEstimatesPage(page);
    await allEstimatesPage.goto();
    await allEstimatesPage.waitForEstimateRow(
      sharedDrawingTakeoffEstimate.estimateName
    );
    await allEstimatesPage.goToEstimate(
      sharedDrawingTakeoffEstimate.estimateName
    );

    const estimatePage = new EstimatePage(page);
    await estimatePage.waitForReady();

    // Drawing-bearing estimates route directly to /graphical-takeoff.
    await expect(page).toHaveURL(/graphical-takeoff|drawings/, {
      timeout: 60_000,
    });

    // Step 3 � Open the Estimate Item tab, Create Item panel, fill form.
    const itemsTab = await estimatePage.openEstimateItemsTab();
    const createPanel = await itemsTab.clickCreateItem();

    await createPanel.fillForm({
      description,
      count: initialCount,
      price,
      priceUnit,
      labor,
      laborUnit,
    });

    // -------------------------------------------------------------------------
    // Step 4: Annotate on the canvas and right-click commit.
    //
    // After filling the Create Item form the canvas enters annotation mode.
    // Left-clicks place count-circle annotations. Right-click opens the
    // DevExtreme context menu with "Commit".
    //
    // The commit fires:
    //   POST /takeofforchestrators/takeofforchestrator/component-line-items (202)
    // NOT /estimatelineitem/v1/{id}/components/create (that is the non-canvas path).
    // -------------------------------------------------------------------------
    const canvasContainer = page.locator("#canvasContainer");
    await canvasContainer.waitFor({ state: "visible", timeout: 30_000 });
    const bbox = await canvasContainer.boundingBox();
    if (!bbox) {
      throw new Error(
        "[graphical-estimate-item-takeoff] #canvasContainer bounding box not found"
      );
    }

    // Wait for drawing background to load � toolbar loses .toolbar-disabled.
    await page
      .locator(".canvas-toolbar-controls:not(.toolbar-disabled)")
      .waitFor({ state: "visible", timeout: 60_000 });

    // Place count annotations (bypasses Fabric.js upper-canvas interception).
    // Offsets (+100, +150) place clicks well inside the drawing area, away from
    // toolbar buttons at the top edge and sidebar at the left edge. The exact
    // pixel values are not meaningful — they just need to land on the drawing
    // canvas background so Fabric.js registers a count-circle annotation.
    await page.mouse.click(bbox.x + 100, bbox.y + 100);
    await page.mouse.click(bbox.x + 150, bbox.y + 150);

    // Right-click to open the canvas context menu.
    await page.mouse.click(bbox.x + 150, bbox.y + 150, { button: "right" });

    const commitMenuItem = page.locator("#commitRunMenuItem");
    await commitMenuItem.waitFor({ state: "visible", timeout: 10_000 });

    // Register the orchestrator listener BEFORE clicking Commit
    // (race-prevention pattern � same as graphical-assembly-takeoff.spec.ts).
    const orchestratorResponse = page.waitForResponse(
      (resp) =>
        /\/takeofforchestrators\/takeofforchestrator\/component-line-items/.test(
          resp.url()
        ) && resp.request().method() === "POST",
      { timeout: 90_000 }
    );

    // Click Commit via native mouse (DevExtreme menus need full pointer sequence).
    const commitBbox = await commitMenuItem.boundingBox();
    if (!commitBbox) {
      throw new Error(
        "[graphical-estimate-item-takeoff] #commitRunMenuItem has no bounding box"
      );
    }
    await page.mouse.click(
      commitBbox.x + commitBbox.width / 2,
      commitBbox.y + commitBbox.height / 2
    );

    const orchResp = await orchestratorResponse;
    if (orchResp.status() !== 202 || !orchResp.ok()) {
      const body = await orchResp.text().catch(() => "<unreadable body>");
      throw new Error(
        `[GraphicalEstimateItemTakeoff] component-line-items orchestrator returned ` +
          `${orchResp.status()} ${orchResp.statusText()} � ${body}`
      );
    }

    // Log 202 body for diagnostics; capture inline IDs if present.
    let orchBody: Record<string, unknown> = {};
    try {
      orchBody = (await orchResp.json()) as Record<string, unknown>;
    } catch {
      // Empty or non-JSON 202 body � IDs not available inline.
    }
    console.log(
      `[graphical-estimate-item-takeoff] Orchestrator response: ${JSON.stringify(orchBody)}`
    );
    const rawId =
      orchBody?.id ?? orchBody?.lineItemId ?? orchBody?.estimateLineItemId;
    if (typeof rawId === "string" && rawId) createdLineItemId = rawId;
    const rawAnnotationGroupId = orchBody?.annotationGroupId;
    if (typeof rawAnnotationGroupId === "string" && rawAnnotationGroupId) {
      createdAnnotationGroupId = rawAnnotationGroupId;
    }

    // -------------------------------------------------------------------------
    // Step 5 � Verify the audit-trail grid was updated.
    // Orchestrator is async (202): poll until the row for our description appears.
    // -------------------------------------------------------------------------
    const auditTrail = await estimatePage.openAuditTrailTab();

    await expect
      .poll(
        async () => auditTrail.rowByDescription(description).count(),
        {
          timeout: 60_000,
          message:
            `[graphical-estimate-item-takeoff] Audit trail row for "${description}" ` +
            `never appeared within 60 s after canvas commit.`,
        }
      )
      .toBeGreaterThan(0);

    // Resolve line item id for cleanup from audit trail API if orchestrator
    // returned no id inline.
    if (!createdLineItemId) {
      console.log(
        `[graphical-estimate-item-takeoff] Orchestrator returned no id � ` +
          `resolving from audit trail API...`
      );
      const auditItems = await estimatesApi.getAuditTrailItems(estimateId);
      for (const item of auditItems as Record<string, unknown>[]) {
        const desc =
          typeof item["itemDescription"] === "string"
            ? item["itemDescription"]
            : "";
        if (desc === description && typeof item["id"] === "string" && item["id"]) {
          createdLineItemId = item["id"] as string;
          if (
            !createdAnnotationGroupId &&
            typeof item["annotationGroupId"] === "string"
          ) {
            createdAnnotationGroupId = item["annotationGroupId"] as string;
          }
          console.log(
            `[graphical-estimate-item-takeoff] Resolved id: "${createdLineItemId}"`
          );
          break;
        }
      }
    }

    // Assert the drawingId cell shows the drawing name (not "No drawing"),
    // confirming the canvas annotation was linked to the line item.
    const drawingIdCells = auditTrail.grid.locator('[data-test-field="drawingId"]');
    await expect
      .poll(
        async () => {
          const texts = await drawingIdCells.allInnerTexts();
          return texts.some((t) =>
            t.includes(sharedDrawingTakeoffEstimate.drawingName)
          );
        },
        { timeout: 15_000 }
      )
      .toBe(true);

    // Final visibility check � description row is present in the grid.
    await expect(
      auditTrail.rowByDescription(description).first()
    ).toBeVisible({ timeout: 10_000 });
  });
});
