/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { expect } from '../fixtures/index';
import type { ISharedDrawingTakeoffEstimate } from '../fixtures/index';
import type { Estimates } from '../apis/estimates/estimates';
import type { Page } from '@playwright/test';
import { AllEstimatesPage } from '../pages/all-estimates.page';
import { EstimatePage } from '../pages/estimate.page';
import { GraphicalTakeoffCanvasPage } from '../pages/graphical-takeoff-canvas.page';
import { normalizeCellText, verifyAssemblyDetailChildren } from './audit-trail-assertions';
import type { ParentRowFingerprint } from '../pages/audit-trail-grid.page';

export interface GraphicalTakeoffFlowOptions {
  readonly page: Page;
  readonly estimatesApi: Estimates;
  readonly sharedDrawingTakeoffEstimate: ISharedDrawingTakeoffEstimate;
  readonly searchTerm: string;
  /** Caller-supplied canvas annotation step — differs per assembly type. */
  readonly annotate: (canvas: GraphicalTakeoffCanvasPage) => Promise<void>;
  /** Fingerprint without `description` — the helper fills that from `searchTerm`. */
  readonly fingerprint: Omit<ParentRowFingerprint, 'description'>;
  /** Returns true when an audit-trail API item matches the committed line item. */
  readonly matchAuditItem: (item: Record<string, unknown>) => boolean;
  readonly contextLabel: string;
}

export interface GraphicalTakeoffFlowResult {
  readonly createdLineItemId: string | undefined;
  readonly createdAnnotationGroupId: string | undefined;
}

/**
 * Shared flow for drawing-backed graphical assembly takeoff specs.
 * Covers navigate → search → annotate → commit → audit-trail verification.
 * Callers supply the annotation strategy and fingerprint; everything else
 * is identical between count-based and length-based takeoff specs.
 */
export async function runGraphicalTakeoffFlow(
  options: GraphicalTakeoffFlowOptions
): Promise<GraphicalTakeoffFlowResult> {
  const {
    page,
    estimatesApi,
    sharedDrawingTakeoffEstimate,
    searchTerm,
    annotate,
    fingerprint,
    matchAuditItem,
    contextLabel,
  } = options;
  const { estimateId } = sharedDrawingTakeoffEstimate;

  let createdLineItemId: string | undefined;
  let createdAnnotationGroupId: string | undefined;

  const estimate = await estimatesApi.getEstimate(estimateId);
  const estimateName = estimate.name;

  // Step 1: Navigate to the seeded drawing-bearing estimate.
  const allEstimatesPage = new AllEstimatesPage(page);
  await allEstimatesPage.goto();
  await allEstimatesPage.waitForEstimateRow(estimateName);
  await allEstimatesPage.goToEstimate(estimateName);
  await expect(page).toHaveURL(/graphical-takeoff|drawings/, { timeout: 60_000 });

  const estimatePage = new EstimatePage(page);
  // Step 2: Wait for NgRx store to settle before opening tabs.
  await estimatePage.waitForReady();

  // Step 3: Capture baseline audit trail row count — delta check avoids false-positive on shared estimates.
  const auditTrailBefore = await estimatePage.openAuditTrailTab();
  const rowCountBefore = await auditTrailBefore.itemDescriptionCells.count();

  // Steps 4-5: Open Assemblies tab → ensure Trimble Assemblies → search → select.
  const assembliesTab = await estimatePage.openAssembliesTab();
  await assembliesTab.ensureTrimbleAssembliesProvider();
  await assembliesTab.search(searchTerm);
  await assembliesTab.selectFirstResult();

  // Step 6: Click Takeoff.
  await assembliesTab.clickTakeoff();
  await expect(page).toHaveURL(/graphical-takeoff|drawings/, { timeout: 60_000 });

  // Steps 7-9: Canvas annotation (caller-supplied) and commit.
  const canvas = new GraphicalTakeoffCanvasPage(page);
  await canvas.waitForReady();
  await annotate(canvas);
  await canvas.commitViaContextMenu();

  // Steps 10-16: Audit trail polling and child-row verification.
  const auditTrail = await estimatePage.openAuditTrailTab();

  await expect
    .poll(async () => auditTrail.rowByDescription(searchTerm).count(), {
      timeout: 120_000,
      message:
        `[${contextLabel}] Audit trail parent row for ` +
        `"${searchTerm}" never appeared within 120 s after graphical commit.`,
    })
    .toBeGreaterThan(0);

  const findParentRowIndex = () => auditTrail.findParentRowIndex({ description: searchTerm, ...fingerprint });

  await expect
    .poll(async () => auditTrail.itemDescriptionCells.count(), { timeout: 60_000 })
    .toBeGreaterThanOrEqual(rowCountBefore + 1);

  let parentRowIndex = -1;
  await expect
    .poll(
      async () => {
        parentRowIndex = await findParentRowIndex();
        return parentRowIndex;
      },
      { timeout: 60_000 }
    )
    .toBeGreaterThanOrEqual(0);
  expect(
    parentRowIndex,
    `[${contextLabel}] Could not find a parent row matching the expected fingerprint.`
  ).toBeGreaterThanOrEqual(0);

  // Resolve line item id from audit trail API — orchestrator POST body carries no inline IDs.
  // Walk the full list and keep the LAST match. The API returns items oldest-first, so the
  // last match is the most recently created entry. This also ensures a stale item left by a
  // prior failed run on a shared drawing (where afterEach cleanup is best-effort) does not
  // shadow the newly-created entry.
  // NOTE: if the API ordering ever changes to newest-first, flip this to break on first match.
  const auditItems = await estimatesApi.getAuditTrailItems(estimateId);
  for (let i = 0; i < auditItems.length; i++) {
    const item = auditItems[i] as Record<string, unknown>;
    const desc = typeof item.itemDescription === 'string' ? normalizeCellText(item.itemDescription) : '';
    if (desc === normalizeCellText(searchTerm) && matchAuditItem(item) && typeof item.id === 'string' && item.id) {
      createdLineItemId = item.id;
      if (typeof item.annotationGroupId === 'string' && item.annotationGroupId) {
        createdAnnotationGroupId = item.annotationGroupId;
      }
      // No break — continue to the end so the last match wins (oldest-first ordering assumed).
    }
  }

  // Expand the row via the POM — expandRowByIndex handles the xpath ancestor climb.
  await auditTrail.expandRowByIndex(parentRowIndex);
  await expect(auditTrail.assemblyDetailRows).not.toHaveCount(0, { timeout: 30_000 });

  if (!createdLineItemId) {
    throw new Error(
      `[${contextLabel}] Cannot determine assemblyLineItemId — ` +
        `audit trail API lookup found no matching row. Cannot proceed with child-row verification.`
    );
  }

  const expansionChildren = (await estimatesApi.getAssemblyContents(estimateId, createdLineItemId)) as readonly Record<
    string,
    unknown
  >[];

  expect(Array.isArray(expansionChildren), `[${contextLabel}] Expansion GET response was not an array.`).toBe(true);
  expect(expansionChildren.length, `[${contextLabel}] Expansion GET returned zero children.`).toBeGreaterThan(0);

  await verifyAssemblyDetailChildren({ auditTrail, children: expansionChildren, contextLabel });

  return { createdLineItemId, createdAnnotationGroupId };
}
