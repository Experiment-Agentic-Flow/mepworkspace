/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec:  — Drawing-backed assembly takeoff using the shared
//       drawing-bearing estimate provisioned by drawing-seed.spec.ts
//      .
// seed: src/tests/est-mep/drawing-seed.spec.ts

import { test } from '../../fixtures/index';
import { GraphicalTakeoffCanvasPage } from '../../pages/graphical-takeoff-canvas.page';
import { runGraphicalTakeoffFlow } from '../../utils/graphical-assembly-takeoff-helpers';

/**
 * The count-based Trimble Assembly to search and take off.
 * Must exist in the Topaz catalog for the user's region/industry
 * (NA Electrical on the stg tenant the seed runs against).
 *
 * Populated in `test.beforeAll` (not at module scope) so a missing/blank
 * `testData` key in the active environment JSON only fails THIS spec's
 * tests, rather than throwing while Playwright imports every matching spec
 * file during test discovery — which can abort collection for unrelated
 * spec files.
 */
let SEARCH_TERM: string;

test.describe(' — Drawing-backed Assembly Takeoff', () => {
  // 10-minute budget: the graphical-takeoff route can take up to 60 s for
  // the drawing background to load on first entry (conversion artefacts
  // are large). Canvas annotation + commit + audit-trail poll add another
  // ~90 s worst-case. The remaining headroom covers retried navigations.
  test.setTimeout(600_000);

  test.beforeAll(async ({ envConfig }) => {
    SEARCH_TERM = envConfig.testData.trimbleAssemblyNameCanvas;
  });

  let createdLineItemId: string | undefined;
  let createdAnnotationGroupId: string | undefined;
  let sharedEstimateId: string | undefined;

  test.beforeEach(() => {
    createdLineItemId = undefined;
    createdAnnotationGroupId = undefined;
    sharedEstimateId = undefined;
  });

  test.afterEach(async ({ estimatesApi }) => {
    if (createdLineItemId && sharedEstimateId) {
      try {
        await estimatesApi.deleteLineItems(
          sharedEstimateId,
          [createdLineItemId],
          createdAnnotationGroupId ? [createdAnnotationGroupId] : []
        );
      } catch (error) {
        test.info().annotations.push({
          type: 'warn',
          description:
            `[graphical-assembly-takeoff] afterEach cleanup failed — ` +
            `deleteLineItems(${createdLineItemId}) from estimate ${sharedEstimateId}: ${
              error instanceof Error ? error.message : String(error)
            }`,
        });
      }
    }
    createdLineItemId = undefined;
    createdAnnotationGroupId = undefined;
    sharedEstimateId = undefined;
  });

  test('should record a count-based assembly in the audit trail when taken off on a seeded drawing estimate', async ({
    page,
    estimatesApi,
    sharedDrawingTakeoffEstimate,
  }) => {
    sharedEstimateId = sharedDrawingTakeoffEstimate.estimateId;

    const result = await runGraphicalTakeoffFlow({
      page,
      estimatesApi,
      sharedDrawingTakeoffEstimate,
      searchTerm: SEARCH_TERM,
      // waitForCountTool() intentionally skipped — the assembly panel spinner
      // guarantees setCanvasTool(manualCountTakeoff) has already propagated.
      annotate: async (canvas: GraphicalTakeoffCanvasPage) => {
        await canvas.placeCountAnnotations(2);
      },
      fingerprint: {
        catalog: 'Trimble Assemblies',
        count: 2,
        requiresDrawing: true,
      },
      matchAuditItem: (item) => {
        const drawingId = typeof item.drawingId === 'string' ? item.drawingId : '';
        const assemblyCount = typeof item.assemblyCount === 'number' ? item.assemblyCount : -1;
        return drawingId !== '' && assemblyCount === 2;
      },
      contextLabel: 'graphical-assembly-takeoff',
    });

    createdLineItemId = result.createdLineItemId;
    createdAnnotationGroupId = result.createdAnnotationGroupId;
  });
});
