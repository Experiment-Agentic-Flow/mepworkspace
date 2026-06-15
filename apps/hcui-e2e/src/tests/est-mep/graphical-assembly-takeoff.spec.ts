/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: HON-38494 — Drawing-backed assembly takeoff using the shared
//       drawing-bearing estimate provisioned by drawing-seed.spec.ts
//       (HON-38503).
// seed: src/tests/est-mep/drawing-seed.spec.ts

import { test, expect } from "../../fixtures/index";
import type { IEstimateLineItem } from "../../core/configuration/types";
import { AllEstimatesPage } from "../../pages/all-estimates.page";
import { AuditTrailGridPage } from "../../pages/audit-trail-grid.page";
import { EstimatePage } from "../../pages/estimate.page";

/**
 * The count-based Trimble Assembly to search and take off.
 * Must exist in the Topaz catalog for the user's region/industry
 * (NA Electrical on the stg tenant the seed runs against).
 */
const SEARCH_TERM = '1 1/2" PVC in Slab - 3 #1 THHN Copper';

/* ─── Dynamic audit-trail row verifier ──────────────────────────────────────
 *
 * Verbatim copy of the module-scoped helper from
 * TrimbleAssembliesDrilldownTakeoff.spec.ts (HON-38420). Both parent and
 * child rows go through this verifier: it discovers every rendered
 * `data-test-field`, looks up each value on the API record (top-level or
 * dot-path), and applies a type-aware comparison.
 */

interface FieldDiff {
  readonly field: string;
  readonly apiValue: unknown;
  readonly cellText: string;
  readonly reason: string;
}

function getByPath(obj: Record<string, unknown>, path: string): unknown {
  return path.split(".").reduce<unknown>((acc, key) => {
    if (acc == null || typeof acc !== "object") return undefined;
    return (acc as Record<string, unknown>)[key];
  }, obj);
}

function flattenApiObject(
  obj: Record<string, unknown>
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  const visit = (value: unknown, prefix: string): void => {
    if (
      value == null ||
      typeof value !== "object" ||
      Array.isArray(value)
    ) {
      if (prefix !== "") out[prefix] = value;
      return;
    }
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      visit(v, prefix === "" ? k : `${prefix}.${k}`);
    }
  };
  visit(obj, "");
  return out;
}

function looksLikeNullOrZero(text: string): boolean {
  if (text === "") return true;
  const stripped = text.replace(/,/g, "");
  const num = Number(stripped);
  return Number.isFinite(num) && Math.abs(num) < 0.005;
}

interface DynamicVerifyOpts {
  readonly auditTrail: AuditTrailGridPage;
  readonly apiRecord: Record<string, unknown>;
  readonly scope: "parent" | "detail";
  readonly rowIdentifierValue: string;
  readonly skipFields?: ReadonlySet<string>;
  readonly derivedFields?: Record<
    string,
    (api: Record<string, unknown>) => unknown
  >;
  readonly preSnapshotCells?: Readonly<Record<string, string>>;
  readonly timeout?: number;
  readonly contextLabel: string;
}

async function verifyRowAgainstApi(opts: DynamicVerifyOpts): Promise<void> {
  const {
    auditTrail,
    apiRecord,
    scope,
    rowIdentifierValue,
    skipFields = new Set<string>(),
    derivedFields = {},
    timeout = 60_000,
    contextLabel,
    preSnapshotCells,
  } = opts;

  await expect
    .poll(
      async () =>
        (await auditTrail.getAllVisibleFieldsForGrid(scope)).length,
      {
        timeout: 30_000,
        message:
          `[${contextLabel}] The ${scope} audit-trail grid never rendered ` +
          `any columns within 30s.`,
      }
    )
    .toBeGreaterThan(0);

  const flatApi = flattenApiObject(apiRecord);
  for (const [field, deriveFn] of Object.entries(derivedFields)) {
    flatApi[field] = deriveFn(apiRecord);
  }

  const TOLERANCE = 0.005;
  let lastDiscoveredFields: readonly string[] = [];
  let lastEligibleFields: readonly string[] = [];
  let lastComparedFields: readonly string[] = [];
  let lastSkippedFields: readonly string[] = [];

  await expect
    .poll(
      async () => {
        const allFields = await auditTrail.getAllVisibleFieldsForGrid(scope);
        const fieldsToVerify = allFields.filter((f) => !skipFields.has(f));
        lastDiscoveredFields = allFields;
        lastEligibleFields = fieldsToVerify;
        const comparedThisIteration: string[] = [];
        const skippedThisIteration: string[] = [];

        const snapshot =
          preSnapshotCells !== undefined
            ? (preSnapshotCells as Record<string, string>)
            : scope === "parent"
            ? await auditTrail.getCellValuesForRow(
                rowIdentifierValue,
                fieldsToVerify
              )
            : await auditTrail.getDetailRowCellValuesForRow(
                rowIdentifierValue,
                fieldsToVerify
              );
        if (snapshot === null) return null;

        const diffs: FieldDiff[] = [];
        for (const field of fieldsToVerify) {
          const apiValue = Object.prototype.hasOwnProperty.call(flatApi, field)
            ? flatApi[field]
            : getByPath(apiRecord, field);
          const cellNorm = AuditTrailGridPage.normalizeCellText(
            snapshot[field] ?? ""
          );

          if (apiValue === undefined) {
            skippedThisIteration.push(field);
            continue;
          }
          if (Array.isArray(apiValue)) {
            skippedThisIteration.push(field);
            continue;
          }
          if (apiValue === null) {
            if (!looksLikeNullOrZero(cellNorm)) {
              diffs.push({
                field,
                apiValue,
                cellText: cellNorm,
                reason: "api-null-but-cell-nonzero",
              });
            }
            comparedThisIteration.push(field);
            continue;
          }
          if (typeof apiValue === "string") {
            const apiNorm = AuditTrailGridPage.normalizeCellText(apiValue);
            if (apiNorm !== cellNorm) {
              diffs.push({
                field,
                apiValue: apiNorm,
                cellText: cellNorm,
                reason: "string-mismatch",
              });
            }
            comparedThisIteration.push(field);
            continue;
          }
          if (typeof apiValue === "number") {
            const stripped = cellNorm.replace(/,/g, "");
            const cellNum = stripped === "" ? 0 : Number(stripped);
            if (
              !Number.isFinite(cellNum) ||
              Math.abs(apiValue - cellNum) > TOLERANCE
            ) {
              diffs.push({
                field,
                apiValue,
                cellText: cellNorm,
                reason: `number-mismatch (tolerance=${TOLERANCE})`,
              });
            }
            comparedThisIteration.push(field);
            continue;
          }
          skippedThisIteration.push(field);
        }
        lastComparedFields = comparedThisIteration;
        lastSkippedFields = skippedThisIteration;
        return diffs;
      },
      {
        timeout,
        message:
          `[${contextLabel}] Dynamic audit-trail row verification did not converge. ` +
          `The poll either returned null (row not resolvable) or a non-empty diff array.`,
      }
    )
    .toEqual([]);

  console.log(
    `[${contextLabel}] coverage: ` +
      `discovered=${lastDiscoveredFields.length}, ` +
      `eligible_after_skip_list=${lastEligibleFields.length}, ` +
      `compared_against_api=${lastComparedFields.length}, ` +
      `skipped_no_comparable_value=${lastSkippedFields.length} ` +
      `[${lastSkippedFields.join(", ") || "—"}], ` +
      `caller_skip_list=${[...skipFields].length} ` +
      `[${[...skipFields].join(", ")}]. ` +
      `Compared fields: ${lastComparedFields.join(", ")}.`
  );
}
/* ─── end dynamic verifier ──────────────────────────────────────────────── */

test.describe("HON-38494 — Drawing-backed Assembly Takeoff", () => {
  // 10-minute budget: the graphical-takeoff route can take up to 60 s for
  // the drawing background to load on first entry (conversion artefacts
  // are large). Canvas annotation + commit + audit-trail poll add another
  // ~90 s worst-case. The remaining headroom covers retried navigations.
  test.setTimeout(600_000);

  let createdLineItemId: string | undefined;
  let createdAnnotationGroupId: string | undefined;
  let sharedEstimateId: string | undefined;

  test.beforeEach(() => {
    createdLineItemId = undefined;
    createdAnnotationGroupId = undefined;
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
        console.error(
          `[graphical-assembly-takeoff] afterEach cleanup failed — `
            `deleteLineItems(${createdLineItemId}) from estimate ${sharedEstimateId}: ${
              error instanceof Error ? error.message : String(error)
            }`
        );
      }
    }
    createdLineItemId = undefined;
    createdAnnotationGroupId = undefined;
  });

  test("take off a count-based assembly on the seeded drawing estimate and verify audit trail", async ({
    page,
    estimatesApi,
    sharedDrawingTakeoffEstimate,
  }) => {
    // The sharedDrawingTakeoffEstimate fixture automatically provisions
    // the drawing seed if environment IDs are missing (HON-38489 pattern).
    // By the time we reach here, the fixture has ensured the IDs are set.
    sharedEstimateId = sharedDrawingTakeoffEstimate.estimateId;
    const projectId = sharedDrawingTakeoffEstimate.projectId;
    const estimateId = sharedDrawingTakeoffEstimate.estimateId;

    // Resolve the estimate name so we can locate it in the all-estimates grid.
    const estimate = await estimatesApi.getEstimate(estimateId);
    const estimateName = estimate.name;

    // -------------------------------------------------------------------------
    // Step 1: Navigate to the seeded drawing-bearing estimate.
    //
    // Because this estimate already has a converted drawing with a non-NoScale
    // scaleId, the drawings resolver auto-selects the first digital drawing
    // and routes to `graphical-takeoff`. The URL should land on
    // /graphical-takeoff (or /drawings as an intermediate) within 60 s.
    // -------------------------------------------------------------------------
    const allEstimatesPage = new AllEstimatesPage(page);
    await allEstimatesPage.goto();
    await allEstimatesPage.waitForEstimateRow(estimateName);
    await allEstimatesPage.goToEstimate(estimateName);

    // The estimate has a drawing → the resolver chain routes to graphical-takeoff.
    // Wait for the URL to confirm we landed on the graphical surface.
    await expect(page).toHaveURL(/graphical-takeoff|drawings/, { timeout: 60_000 });

    // -------------------------------------------------------------------------
    // Step 2–4: Open Assemblies tab → ensure Trimble Assemblies → search → select.
    // -------------------------------------------------------------------------
    const estimatePage = new EstimatePage(page);

    // Shared seeded estimate can already contain audit-trail history from
    // prior runs. Capture a baseline row count so post-commit verification
    // can assert a delta instead of assuming uniqueness by description.
    const auditTrailBefore = await estimatePage.openAuditTrailTab();
    const rowCountBefore = await auditTrailBefore.itemDescriptionCells.count();

    const assembliesTab = await estimatePage.openAssembliesTab();
    await assembliesTab.ensureTrimbleAssembliesProvider();
    await assembliesTab.search(SEARCH_TERM);
    await assembliesTab.selectFirstResult();

    // -------------------------------------------------------------------------
    // Step 5: Click Takeoff. This opens the assembly takeoff panel AND triggers
    // the canvas to enter "Draw new" annotation mode for graphical-takeoff.
    // -------------------------------------------------------------------------
    await assembliesTab.clickTakeoff();

    // Confirm we're still on the graphical-takeoff surface.
    await expect(page).toHaveURL(/graphical-takeoff|drawings/, { timeout: 60_000 });

    // -------------------------------------------------------------------------
    // Step 6: Annotate on the canvas and commit.
    //
    // The graphical-takeoff canvas uses Fabric.js layers. After clickTakeoff()
    // the canvas enters "Draw new" mode. Each left-click places a count-circle
    // annotation. Right-click opens the DevExtreme context menu with "Commit".
    // -------------------------------------------------------------------------
    const canvasContainer = page.locator("#canvasContainer");
    await canvasContainer.waitFor({ state: "visible", timeout: 30_000 });
    const bbox = await canvasContainer.boundingBox();
    if (!bbox) {
      throw new Error(
        "[graphical-assembly-takeoff] #canvasContainer bounding box not found"
      );
    }

    // Wait for the drawing background to finish loading — toolbar controls
    // lose `.toolbar-disabled` only after the background resolves.
    await page
      .locator(".canvas-toolbar-controls:not(.toolbar-disabled)")
      .waitFor({ state: "visible", timeout: 60_000 });

    // Place count annotations via native mouse clicks (bypasses Fabric.js
    // upper-canvas interception that blocks element.click()).
    await page.mouse.click(bbox.x + 100, bbox.y + 100);
    await page.mouse.click(bbox.x + 150, bbox.y + 150);

    // Right-click to open the canvas context menu.
    await page.mouse.click(bbox.x + 150, bbox.y + 150, { button: "right" });

    const commitMenuItem = page.locator("#commitRunMenuItem");
    await commitMenuItem.waitFor({ state: "visible", timeout: 10_000 });

    // Register the orchestrator response listener BEFORE clicking Commit.
    // The graphical assembly flow uses the async orchestrator endpoint (202).
    const orchestratorResponse = page.waitForResponse(
      (response) =>
        /\/takeofforchestrators\/takeofforchestrator\/assembly-line-item/.test(
          response.url()
        ) && response.request().method() === "POST",
      { timeout: 90_000 }
    );

    // Click Commit via native mouse to fire the full pointer-event sequence
    // (DevExtreme context menus require pointerdown/mousedown/mouseup).
    const commitBbox = await commitMenuItem.boundingBox();
    if (!commitBbox) {
      throw new Error(
        "[graphical-assembly-takeoff] #commitRunMenuItem has no bounding box"
      );
    }
    await page.mouse.click(
      commitBbox.x + commitBbox.width / 2,
      commitBbox.y + commitBbox.height / 2
    );

    // Await the orchestrator 202 response.
    const orchResp = await orchestratorResponse;
    if (orchResp.status() !== 202 && !orchResp.ok()) {
      const body = await orchResp.text().catch(() => "<unreadable body>");
      throw new Error(
        `[graphical-assembly-takeoff] Assembly-line-item orchestrator returned ` +
          `${orchResp.status()} ${orchResp.statusText()} — ${body}`
      );
    }

    // Extract line item and annotation group IDs from the orchestrator response.
    let orchBody: Record<string, unknown> = {};
    try {
      orchBody = (await orchResp.json()) as Record<string, unknown>;
    } catch {
      // Empty or non-JSON 202 body — IDs not available inline.
    }
    const rawId = orchBody?.id ?? orchBody?.lineItemId;
    if (typeof rawId === "string" && rawId) {
      createdLineItemId = rawId;
    }
    const rawAnnotationGroupId = orchBody?.annotationGroupId;
    if (typeof rawAnnotationGroupId === "string" && rawAnnotationGroupId) {
      createdAnnotationGroupId = rawAnnotationGroupId;
    }

    // -------------------------------------------------------------------------
    // Step 6b: Audit trail — parent row + child row verification.
    //
    // The orchestrator is async (202). The graphical takeoff differs from the
    // sync assembly POST in that no full IEstimateLineItem is returned inline.
    // Parent fields are asserted from known interaction values (origin, count,
    // catalog, drawingId). Children are verified dynamically against the
    // expansion GET response — same pattern as HON-38420
    // (TrimbleAssembliesDrilldownTakeoff.spec.ts).
    // -------------------------------------------------------------------------
    const auditTrail = await estimatePage.openAuditTrailTab();

    // Row-existence gate — poll until the parent row appears (saga is async).
    await expect
      .poll(
        async () => auditTrail.rowByDescription(SEARCH_TERM).count(),
        {
          timeout: 60_000,
          message:
            `[graphical-assembly-takeoff] Audit trail parent row for ` +
            `"${SEARCH_TERM}" never appeared within 60 s after graphical commit.`,
        }
      )
      .toBeGreaterThan(0);

    // Resolve the parent row by full row-signal match (NOT first description
    // match). Shared seeded estimates can have multiple rows with the same
    // description from prior runs, and getCellValuesForRow()/expandRowByDescription()
    // are first-match by description. We therefore lock onto the row that has
    // all expected parent characteristics for THIS graphical commit.
    const findParentRowIndex = async (): Promise<number> => {
      const normalize = AuditTrailGridPage.normalizeCellText;
      const descriptions = await auditTrail.itemDescriptionCells.allInnerTexts();
      const origins = await auditTrail.grid
        .locator('[data-test-field="origin"]')
        .allInnerTexts();
      const catalogs = await auditTrail.grid
        .locator('[data-test-field="catalog"]')
        .allInnerTexts();
      const counts = await auditTrail.grid
        .locator('[data-test-field="count"]')
        .allInnerTexts();
      const drawingIds = await auditTrail.grid
        .locator('[data-test-field="drawingId"]')
        .allInnerTexts();

      const rowCount = Math.min(
        descriptions.length,
        origins.length,
        catalogs.length,
        counts.length,
        drawingIds.length
      );
      for (let i = 0; i < rowCount; i++) {
        const description = normalize(descriptions[i]);
        const catalog = normalize(catalogs[i]);
        const drawingId = normalize(drawingIds[i]);
        const count = counts[i] === "" ? 0 : Number(counts[i].replace(/,/g, ""));

        if (
          description === normalize(SEARCH_TERM) &&
          catalog === "Trimble Assemblies" &&
          Number.isFinite(count) &&
          count === 2 &&
          drawingId !== "No drawing"
        ) {
          return i;
        }
      }
      return -1;
    };

    // Row-count delta — proves this run added a new event row even when
    // older rows with the same description exist in the shared estimate.
    await expect
      .poll(
        async () => auditTrail.itemDescriptionCells.count(),
        { timeout: 30_000 }
      )
      .toBeGreaterThanOrEqual(rowCountBefore + 1);

    // Parent row assertions and selection: wait until at least one row
    // satisfies all expected characteristics, then keep that index for
    // child-row expansion.
    await expect.poll(findParentRowIndex, { timeout: 60_000 }).toBeGreaterThanOrEqual(0);
    const parentRowIndex = await findParentRowIndex();
    expect(
      parentRowIndex,
      `[graphical-assembly-takeoff] Could not find a row matching ` +
        `description="${SEARCH_TERM}", catalog="Trimble Assemblies", ` +
        `count=2, drawingId!="No drawing".`
    ).toBeGreaterThanOrEqual(0);

    // -------------------------------------------------------------------------
    // Child-row verification (assembly detail expansion).
    //
    // Register the expansion GET listener BEFORE clicking expand so the
    // response is captured even if the expansion completes immediately
    // (HON-38228 race-prevention). The detail grid dispatches
    // GET /v2/assemblylineitem/records/get-assembly-contents on mount.
    // -------------------------------------------------------------------------
    const expansionGetResponsePromise = page.waitForResponse(
      (resp) =>
        /\/v2\/assemblylineitem\/records\/get-assembly-contents\b/.test(
          resp.url()
        ) && resp.request().method() === "GET",
      { timeout: 60_000 }
    );

    const targetCell = auditTrail.itemDescriptionCells.nth(parentRowIndex);
    const parentRow = targetCell.locator(
      "xpath=ancestor::tr[contains(@class, 'dx-data-row')][1]"
    );
    const expandCell = parentRow.locator(".dx-command-expand");
    await expect(expandCell).toBeVisible({ timeout: 5_000 });
    await expandCell.click();
    await expect(auditTrail.assemblyDetailGrid).toBeVisible({ timeout: 15_000 });

    const expansionResponse = await expansionGetResponsePromise;
    if (!expansionResponse.ok()) {
      const body = await expansionResponse
        .text()
        .catch(() => "<unreadable body>");
      throw new Error(
        `[graphical-assembly-takeoff] GET get-assembly-contents returned ` +
          `${expansionResponse.status()} ${expansionResponse.statusText()} — ${body}`
      );
    }

    // Deterministic cleanup key: the expansion GET URL carries
    // `assemblyLineItemId=<parentId>` for the expanded parent row.
    // Capture it when the orchestrator response body was empty.
    if (!createdLineItemId) {
      const expandedParentId = new URL(expansionResponse.url()).searchParams.get(
        "assemblyLineItemId"
      );
      if (expandedParentId) {
        createdLineItemId = expandedParentId;
      }
    }

    const expansionChildren = (await expansionResponse.json()) as readonly {
      readonly id?: unknown;
      readonly itemDescription?: unknown;
      readonly catalogNumber?: unknown;
      readonly sizeString?: unknown;
      readonly manufacturer?: unknown;
      readonly measureType?: unknown;
      readonly quantity?: unknown;
    }[];

    expect(
      Array.isArray(expansionChildren),
      `[graphical-assembly-takeoff] Expansion GET response was not an array. ` +
        `Body: ${JSON.stringify(expansionChildren).slice(0, 2000)}`
    ).toBe(true);

    expect(
      expansionChildren.length,
      `[graphical-assembly-takeoff] Expansion GET returned zero children — ` +
        `every Trimble assembly in the catalog has at least one component.`
    ).toBeGreaterThan(0);

    // `length` / `count` in the detail grid are derived from measureType +
    // quantity by the column definition — not direct top-level API fields.
    // Mirrors TrimbleAssembliesDrilldownTakeoff.spec.ts.
    const lengthCountDerivations: Record<
      string,
      (api: Record<string, unknown>) => unknown
    > = {
      length: (api) => {
        const m =
          typeof api.measureType === "string"
            ? api.measureType.toLowerCase()
            : "";
        return m === "length" && typeof api.quantity === "number"
          ? api.quantity
          : null;
      },
      count: (api) => {
        const m =
          typeof api.measureType === "string"
            ? api.measureType.toLowerCase()
            : "";
        return m === "count" && typeof api.quantity === "number"
          ? api.quantity
          : null;
      },
    };

    const detailSkipFields = new Set(["catalog", "priceOrigin", "drawingId"]);
    const detailSnapshot = await auditTrail.snapshotAllAssemblyDetailRows();

    // Positional cardinality — DOM rows must match API expansion count.
    expect(
      detailSnapshot.length,
      `[graphical-assembly-takeoff] Cardinality mismatch — expansion GET returned ` +
        `${expansionChildren.length} children but the detail grid rendered ` +
        `${detailSnapshot.length} rows.`
    ).toBe(expansionChildren.length);

    // Per-child dynamic verification — positional (not by description) to
    // handle assemblies with duplicate-description components correctly.
    for (let i = 0; i < expansionChildren.length; i++) {
      const child = expansionChildren[i];
      const domRow = detailSnapshot[i];
      const childDescription =
        typeof child.itemDescription === "string" ? child.itemDescription : "";
      expect(
        childDescription,
        `[graphical-assembly-takeoff] Expansion GET item at index ${i} is missing ` +
          `an itemDescription. id=${JSON.stringify(child.id)}`
      ).toBeTruthy();

      // Positional sanity: description at API index i must match grid row i.
      const expectedDescription =
        AuditTrailGridPage.normalizeCellText(childDescription);
      expect(
        domRow.itemDescription,
        `[graphical-assembly-takeoff:child[${i}]] Positional description mismatch — ` +
          `grid row ${i} renders "${domRow.itemDescription}" but API child ${i} has ` +
          `"${expectedDescription}". Sort-order drift between API and grid.`
      ).toBe(expectedDescription);

      await verifyRowAgainstApi({
        auditTrail,
        apiRecord: child as unknown as Record<string, unknown>,
        scope: "detail",
        rowIdentifierValue: childDescription,
        preSnapshotCells: domRow.cells,
        skipFields: detailSkipFields,
        derivedFields: lengthCountDerivations,
        contextLabel: `graphical-assembly-takeoff:child[index=${i},id=${
          typeof child.id === "string" ? child.id : "?"
        }]`,
      });
    }

    // -------------------------------------------------------------------------
    // Step 7: Delete the line item via API (cleanup).
    // -------------------------------------------------------------------------
    if (createdLineItemId) {
      await estimatesApi.deleteLineItems(
        estimateId,
        [createdLineItemId],
        createdAnnotationGroupId ? [createdAnnotationGroupId] : []
      );

      // Clear so afterEach doesn't double-delete.
      createdLineItemId = undefined;
      createdAnnotationGroupId = undefined;
    }
  });
});
