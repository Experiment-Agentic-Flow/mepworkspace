/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

/**
<<<<<<<< HEAD:apps/hcui-e2e/src/tests/est-mep/drawing.seed.spec.ts
 * @file drawing.seed.spec.ts
========
 * @file drawing-seed.spec.ts
>>>>>>>> feature/HON-38494.a:apps/hcui-e2e/src/tests/est-mep/drawing-seed.spec.ts
 *
 * **One-time-per-environment** API seed for the Graphical Takeoff
 * foundation (HON-38503). Creates the single, persistent
 * **shared drawing-bearing estimate** that every graphical takeoff
 * scenario reuses via the `sharedDrawingTakeoffEstimate` fixture in
 * `fixtures/index.ts` — same model as the non-graphical
 * `sharedTakeoffEstimate`, except this one is provisioned by an
 * operator-invoked seed (rather than created fresh per worker)
 * because the underlying drawing upload + conversion pipeline is
 * expensive enough that we want to pay that cost exactly once per
 * environment.
 *
 * Not part of normal Playwright runs
 * ----------------------------------
 * This spec is tagged `@seed` and skipped by default. Run it explicitly:
 *
<<<<<<<< HEAD:apps/hcui-e2e/src/tests/est-mep/drawing.seed.spec.ts
 *     npx playwright test src/tests/est-mep/drawing.seed.spec.ts --grep @seed
========
 *     npx playwright test src/tests/est-mep/drawing-seed.spec.ts --grep @seed
>>>>>>>> feature/HON-38494.a:apps/hcui-e2e/src/tests/est-mep/drawing-seed.spec.ts
 *
 * After it completes successfully, the **SHARED ESTIMATE IDS section
 * of the console output** carries the values you must paste into the
 * active environment JSON's `SharedDrawingTakeoffEstimateId` and
 * `SharedDrawingTakeoffProjectId` fields. Once those land in env
 * config, downstream graphical takeoff specs run against this same
 * estimate — every test annotates, commits, and deletes only its own
 * line items + linked annotation groups at teardown (`Estimates.deleteLineItems`
 * accepts both lists in one atomic saga POST, identical to the
 * payload the audit-trail "Delete" button sends).
 *
 * What the seed creates
 * ---------------------
 *   1. Trimble Connect project (sized for a single estimate).
 *   2. Estimate inside that project (region/industry from the test
 *      user's application settings, same pattern as
 *      `sharedTakeoffEstimate`).
 *   3. LayersTree for the new estimate so the takeoff route resolver
 *      doesn't 404 when graphical tests open it.
 *   4. Drawing (uploaded as PDF or PNG, converted to SVG + PNG by the
 *      Trimble Conversion service, calibrated with a deterministic
 *      Imperial scale).
 *
 * What the seed deliberately does NOT do
 * --------------------------------------
 *   - It does **not** persist the resulting ids back into the env JSON
 *     automatically. The env JSON is committed source code; writing to
 *     it from a test would couple test execution to a source-control
 *     mutation. The operator copies the logged ids into env config by
 *     hand — same as the manual one-time setup for `*ApiBaseUrl`
 *     values.
 *   - It does **not** delete an existing shared estimate if one
 *     already exists in env config. If
 *     `SharedDrawingTakeoffEstimateId` is already set and the GET
 *     succeeds, the seed exits early without creating a duplicate. To
 *     rotate the shared estimate, delete the existing one via the UI
 *     or API first, clear the env JSON fields, then re-run.
 *
 * Drawing asset (PDF or PNG)
 * --------------------------
 * Reads either `src/assets/drawings/foundation-grid.pdf` or
 * `src/assets/drawings/foundation-grid.png` (PDF wins if both exist).
 * The asset file is intentionally NOT tracked in git — drop one valid
 * single-page drawing there before running the seed. The Trimble
 * Conversion service accepts both formats; the seed derives
 * `incomingFormat` + `Content-Type` from the discovered extension.
 * See `src/assets/drawings/README.md` for full requirements.
 *
 * Why a separate seed spec instead of a CLI script
 * ------------------------------------------------
 * The seed needs the same authenticated context, prod-host guard, and
 * platform-services URL resolution every other test uses. Running it
 * as a `.spec.ts` reuses the existing `loggedInContext` +
 * `estimatesApi` + worker-fixture machinery without re-implementing
 * any of it. The `@seed` tag keeps it out of normal CI runs so the
 * cost is only paid when the operator deliberately invokes it.
 */

import * as fs from "fs";
import * as path from "path";
import { randomUUID } from "crypto";

import { test } from "../../fixtures/index";
import { Drawings } from "../../apis/drawings/drawing";
import {
  NOT_SET_SCALE_ID,
  SCALE_TYPE_IMPERIAL,
} from "../../core/configuration/types";
import { AUTH_FILE } from "../../auth/constants";
import {
  extractBearerToken,
  extractUserId,
  readConnectLicenseId,
  readUserApplicationSettings,
} from "../../auth/token-helper";
import { AllEstimatesPage } from "../../pages/all-estimates.page";
import { saveDrawingEstimateIds, resolveActiveEnvPath } from "../../utils/save-env-ids";

/**
 * Directory the seed scans for the drawing asset.
 *
 * The Trimble Conversion service accepts both PDF and PNG as
 * `incomingFormat`. The seed prefers PDF (vector source, smaller
 * post-conversion artefacts), falling back to PNG. Whichever filename
 * exists first wins; both filenames are gitignored so dropping either
 * one is sufficient.
 */
const DRAWING_ASSETS_DIR = path.resolve(
  process.cwd(),
  "src",
  "assets",
  "drawings"
);

/** Candidate filenames, in priority order. */
const CANDIDATE_FILENAMES = ["foundation-grid.pdf", "foundation-grid.png"];

/**
 * Resolves the drawing asset on disk. Returns the absolute path,
 * the bare filename (stored verbatim in `originalFileName`), the
 * extension (passed to `beginConversion` as `incomingFormat`), and
 * the MIME type for the presigned PUT (`application/pdf` or
 * `image/png`).
 *
 * Throws a remediation error if neither candidate exists — the test
 * cannot proceed without a real drawing blob.
 */
function resolveDrawingAsset(): {
  absolutePath: string;
  filename: string;
  extension: "pdf" | "png";
  mimeType: "application/pdf" | "image/png";
} {
  for (const filename of CANDIDATE_FILENAMES) {
    const absolutePath = path.resolve(DRAWING_ASSETS_DIR, filename);
    if (fs.existsSync(absolutePath)) {
      const extension = filename.endsWith(".pdf") ? "pdf" : "png";
      const mimeType =
        extension === "pdf" ? "application/pdf" : "image/png";
      return { absolutePath, filename, extension, mimeType };
    }
  }
  throw new Error(
    `[drawing-seed] No drawing asset found in "${DRAWING_ASSETS_DIR}".\n` +
      `Drop ONE of these files (single-page, any visual content; ` +
      `downstream tests don't inspect the visuals):\n` +
      CANDIDATE_FILENAMES.map((f) => `  - ${f}`).join("\n") +
      `\n` +
      `See apps/hcui-e2e/src/assets/drawings/README.md for requirements.`
  );
}

/**
 * Imperial "1 inch on screen represents 10 feet in the drawing" scale.
 * Chosen deterministically so downstream test math is obvious: a
 * 100-pixel canvas line corresponds to 1000 ft of run. The actual
 * geometry doesn't matter for the smoke test — it just needs to be
 * NON-`NoScale` so the canvas-to-realworld translation in the
 * `DrawingsViewPage` POM has something to anchor against.
 */
const SEED_SCALE = {
  name: "FoundationTestScale-1in-eq-10ft",
  scaleType: SCALE_TYPE_IMPERIAL,
  screenLength: 1,
  screenUnitType: "Imperial_Inches",
  screenUoM: {
    id: "uom-inches",
    name: "Imperial_Inches",
    abbreviation: "In",
    isMetric: false,
  },
  drawingLength: 10,
  drawingUnitType: "Imperial_Feet",
  drawingUoM: {
    id: "uom-feet",
    name: "Imperial_Feet",
    abbreviation: "ft",
    isMetric: false,
  },
  category: "Imperial",
} as const;

test.describe("@seed Shared drawing-bearing estimate seed", () => {
  // The seed walks ten API calls in sequence with a 15-minute polling
  // budget on the convert-complete step (the Trimble Conversion
  // service can be slow in dev — a multi-page asset can spend many
  // minutes per page). 1080 s gives 3 min headroom over the poll
  // deadline for the surrounding setup/teardown steps.
  test.setTimeout(1_080_000);

  test("creates the shared drawing-bearing estimate", async ({
    projectsApi,
    estimatesApi,
    envConfig,
    page,
  }) => {
    // -------------------------------------------------------------------------
    // Idempotency guard: if the env config already points at a usable
    // shared estimate, log the existing ids and exit. The operator can
    // rotate the shared estimate by clearing those fields first.
    // -------------------------------------------------------------------------
    if (
      envConfig.sharedDrawingTakeoffEstimateId &&
      envConfig.sharedDrawingTakeoffProjectId
    ) {
      try {
        const existing = await estimatesApi.getEstimate(
          envConfig.sharedDrawingTakeoffEstimateId
        );
        console.log(
          `\n[drawing-seed] Shared estimate already configured and reachable.\n` +
            `  sharedDrawingTakeoffEstimateId = "${envConfig.sharedDrawingTakeoffEstimateId}"\n` +
            `  sharedDrawingTakeoffProjectId  = "${envConfig.sharedDrawingTakeoffProjectId}"\n` +
            `  existing estimate name         = "${existing.name}"\n` +
            `  To rotate the shared estimate, delete the existing one ` +
            `via the UI/API, clear the two env-JSON fields, and re-run ` +
            `this seed.\n`
        );
        return;
      } catch (e) {
        console.warn(
          `[drawing-seed] Env config carries sharedDrawingTakeoffEstimateId="${envConfig.sharedDrawingTakeoffEstimateId}" ` +
            `but GET /estimate/${envConfig.sharedDrawingTakeoffEstimateId} failed (` +
            `${e instanceof Error ? e.message : String(e)}). ` +
            `Falling through to provision a fresh shared estimate.`
        );
      }
    }

    // -------------------------------------------------------------------------
    // Pre-flight: drawing asset must exist (PDF preferred, PNG fallback).
    // -------------------------------------------------------------------------
    const asset = resolveDrawingAsset();
    const drawingBytes = fs.readFileSync(asset.absolutePath);
    if (drawingBytes.length < 100) {
      throw new Error(
        `[drawing-seed] Drawing asset at "${asset.absolutePath}" is suspiciously ` +
          `small (${drawingBytes.length} bytes). Real PDFs / PNGs are at least a ` +
          `few KB. Replace the placeholder before re-running.`
      );
    }
    console.log(
      `[drawing-seed] Using drawing asset "${asset.filename}" ` +
        `(${asset.extension.toUpperCase()}, ${drawingBytes.length} bytes, ` +
        `mime=${asset.mimeType}).`
    );

    const token = extractBearerToken(AUTH_FILE);
    const userId = extractUserId(AUTH_FILE);
    const licenseId = readConnectLicenseId(AUTH_FILE);
    const userSettings = readUserApplicationSettings(AUTH_FILE);

    // Reuse the same platform-services host the estimatesApi fixture
    // resolved against. The Drawings client lives on the same host.
    const apiBaseUrl =
      envConfig.estimatesApiBaseUrl ??
      envConfig.projectsApiBaseUrl ??
      envConfig.baseUrl;
    if (!apiBaseUrl) {
      throw new Error(
        `[drawing-seed] No API base URL resolvable from envConfig. Set ` +
          `EstimatesApiBaseUrl in the active environment JSON.`
      );
    }

    // The `estimatesApi` fixture exposes its own request context; we
    // need the same one here because creating a fresh APIRequestContext
    // would race the storageState read inside the worker. Build a
    // Drawings client against the same path-prefix base.
    //
    // Implementation note: Playwright fixtures don't surface the
    // internal APIRequestContext to test code, but we DO have access
    // to `estimatesApi.request` indirectly because the Drawings
    // client is structurally compatible — both wrap the same
    // APIRequestContext + token + base URL pattern. To stay decoupled
    // from internal fields of the Estimates client, we build a fresh
    // APIRequestContext here. Playwright disposes test-level fixtures
    // before workers exit, so a per-test context is correct lifetime.
    const { request: apiRequest } = await import("@playwright/test");
    const ctx = await apiRequest.newContext();
    const drawingsApi = new Drawings(ctx, token, apiBaseUrl, userId);

    const runId = `${Date.now().toString(36)}-${Math.random()
      .toString(36)
      .slice(2, 6)}`;
    const projectName = `E2E-SharedGraphicalTakeoff-${runId}`;
    const estimateName = projectName;
    const today = new Date();
    const dueDate = new Date(today);
    dueDate.setFullYear(dueDate.getFullYear() + 1);
    const customerForestId = `MepWbsCustomerForest_${userSettings.tenant}_${envConfig.environment}`;

    let projectId: string | undefined;
    let estimateId: string | undefined;
    // The conversion-service slot id (format: `mep-{tenant}-{guid}`).
    // The canonical Drawing.id assigned by the backend; learnt via waitForDrawing.
    let drawingId: string | undefined;
    let scaleId: string | undefined;

    try {
      // -----------------------------------------------------------------------
      // Step 1: Create the Connect project (so the test user owns it).
      // -----------------------------------------------------------------------
      const createdProject = await projectsApi.createProject({
        id: null,
        name: projectName,
        description:
<<<<<<<< HEAD:apps/hcui-e2e/src/tests/est-mep/drawing.seed.spec.ts
          "Shared graphical-takeoff project — owns the drawing-bearing estimate that every HON-38503+ canvas test reuses. Created by drawing.seed.spec.ts. Safe to delete once env JSON is updated.",
========
          "Shared graphical-takeoff project — owns the drawing-bearing estimate that every HON-38503+ canvas test reuses. Created by drawing-seed.spec.ts. Safe to delete once env JSON is updated.",
>>>>>>>> feature/HON-38494.a:apps/hcui-e2e/src/tests/est-mep/drawing-seed.spec.ts
        startDate: today.toISOString(),
        endDate: dueDate.toISOString(),
        licenseId,
      });
      if (!createdProject.id) {
        throw new Error(
          `[drawing-seed] projectsApi.createProject succeeded but returned no id.`
        );
      }
      projectId = createdProject.id;
      console.log(`[drawing-seed] step 1/7 — created project ${projectId}`);

      // -----------------------------------------------------------------------
      // Step 2: Create the estimate inside the project.
      // -----------------------------------------------------------------------
      const estimate = await estimatesApi.createEstimate({
        transactionId: randomUUID(),
        isNewProject: false,
        correlationId: randomUUID(),
        customerForestId,
        projectId,
        newEstimate: {
          name: estimateName,
          estimateid: "",
          estimatorName: "Playwright",
          industry: userSettings.industry,
          region: userSettings.region,
          laborUnits: "Trimble Labor",
          availableLaborUnits: ["Trimble Labor"],
          mcaaLaborChosen: false,
          currency: "USD",
          status: "Draft",
          measurementSystem: "US customary units (feet, inches)",
          dueDate: null,
          version: 2,
          isDeleted: false,
          isModelBased: false,
          contentLanguage: "en",
          physicalDrawings: [],
          projectName,
        },
        projectName,
        trimbleConnectLicenseId: licenseId,
        options: { bidBreakdownsFeatureFlag: false },
      });
      if (!estimate?.id) {
        throw new Error(
          `[drawing-seed] estimatesApi.createEstimate succeeded but returned no id. ` +
            `Payload: ${JSON.stringify(estimate)}`
        );
      }
      estimateId = estimate.id;
      console.log(`[drawing-seed] step 2/7 — created estimate ${estimateId}`);

      // -----------------------------------------------------------------------
      // Steps 3–5: Pure-API upload + conversion pipeline.
      //
      // Pipeline: uploadDrawing (4-step) → waitForDrawing (polls pngPath)
      // -----------------------------------------------------------------------
      console.log(
        `[drawing-seed] step 3/7 — uploading "${asset.filename}" via API pipeline...`
      );
      const uploadedDrawingId = await drawingsApi.uploadDrawing(estimateId, asset.absolutePath);
      console.log(
<<<<<<<< HEAD:apps/hcui-e2e/src/tests/est-mep/drawing.seed.spec.ts
        `[Drawing.seed] step 4/7 — upload complete, drawingId="${uploadedDrawingId}". ` +
          `Waiting for conversion (polls drawing list, up to 5 min)...`
========
        `[drawing-seed] step 4/7 — upload complete, drawingId="${uploadedDrawingId}". ` +
          `Waiting for conversion (polls pngPath, up to 5 min)...`
>>>>>>>> feature/HON-38494.a:apps/hcui-e2e/src/tests/est-mep/drawing-seed.spec.ts
      );

      const nameFragment = asset.filename.substring(
        0,
        asset.filename.lastIndexOf(".")
      );
      const convertedDrawing = await drawingsApi.waitForDrawing(
        estimateId,
        nameFragment,
        300_000
      );
      drawingId = convertedDrawing.id;
      console.log(
        `[drawing-seed] step 5/7 — drawing converted: drawingId="${drawingId}", pngPath=<set>.`
      );

      // -----------------------------------------------------------------------
      // Step 6: Create the calibrated scale + apply it to the drawing.
      // Uses the canonical drawingId (from polling), NOT the slot id —
      // the Scale-patch endpoint operates on the Drawing entity id.
      // -----------------------------------------------------------------------
      const scalePayload = {
        ...SEED_SCALE,
        // Scale names must be unique per tenant — append the runId so
        // repeated seed invocations don't collide with leftover scales
        // from previous runs that weren't fully cleaned up.
        name: `${SEED_SCALE.name}-${runId}`,
      };
      console.log(
        `[drawing-seed] step 6/7 — createScale payload: ${JSON.stringify(scalePayload)}`
      );
      const scale = await drawingsApi.createScale(scalePayload);
      scaleId = scale.id;
      await drawingsApi.patchDrawingScale(drawingId, scale);
      console.log(
        `[drawing-seed] step 6/7 — created scale ${scaleId} (` +
          `1 ${SEED_SCALE.screenUoM.abbreviation} = ${SEED_SCALE.drawingLength} ${SEED_SCALE.drawingUoM.abbreviation}) ` +
          `and applied to drawing ${drawingId}.`
      );

      // -----------------------------------------------------------------------
      // Step 7: Verify the final state with one more list call. Confirms
      // the projection actually reflects the applied scale before the
      // seed exits.
      // -----------------------------------------------------------------------
      const finalDrawings = await drawingsApi.listDrawingsForEstimate(estimateId);
      const finalDrawing = finalDrawings.find((d) => d.id === drawingId);
      if (!finalDrawing) {
        throw new Error(
          `[drawing-seed] Drawing ${drawingId} disappeared from the list ` +
            `after scale was applied. Aborting before logging template ids.`
        );
      }
      if (!finalDrawing.scaleId || finalDrawing.scaleId === NOT_SET_SCALE_ID) {
        throw new Error(
          `[drawing-seed] Drawing ${drawingId} still has scaleId="${finalDrawing.scaleId}" ` +
            `after patchDrawingScale succeeded. The PATCH may have raced ` +
            `the projection — try a manual GET /drawing/list to inspect.`
        );
      }
      console.log(`[drawing-seed] step 7/7 — verified drawing has scaleId=${finalDrawing.scaleId}`);

      // -----------------------------------------------------------------------
      // Step 8: Auto-save the IDs to the active environment JSON.
      // This eliminates the manual "copy-paste IDs into env config" step.
      // -----------------------------------------------------------------------
      if (projectId && estimateId) {
        try {
          const envPath = resolveActiveEnvPath();
          await saveDrawingEstimateIds(projectId, estimateId, envPath);
        } catch (saveErr) {
          console.warn(
            `[Drawing.seed] Failed to resolve env path for auto-save: ` +
              `${saveErr instanceof Error ? saveErr.message : String(saveErr)}`
          );
          // Fall through — log the IDs manually so operator can copy-paste.
        }
      }

      // -----------------------------------------------------------------------
      // Success: log the ids (either auto-saved or for manual copy-paste).
      // -----------------------------------------------------------------------
      console.log(
        `\n` +
          `===============================================================\n` +
          `[drawing-seed] SHARED ESTIMATE IDS\n` +
          `===============================================================\n` +
<<<<<<<< HEAD:apps/hcui-e2e/src/tests/est-mep/drawing.seed.spec.ts
          `(These have been auto-saved to the environment JSON)\n` +
========
          `Paste these into the active environment JSON\n` +
          `(apps/hcui-e2e/config/environments/*.json):\n` +
>>>>>>>> feature/HON-38494.a:apps/hcui-e2e/src/tests/est-mep/drawing-seed.spec.ts
          `\n` +
          `  "SharedDrawingTakeoffProjectId":  "${projectId}",\n` +
          `  "SharedDrawingTakeoffEstimateId": "${estimateId}"\n` +
          `\n` +
          `Drawing id (informational): ${drawingId}\n` +
          `Scale id   (informational): ${scaleId}\n` +
          `===============================================================\n`
      );

      // -----------------------------------------------------------------------
      // Step 9: Navigate to the estimate detail page in the UI.
      // This opens the estimate in the browser, so the operator can
      // visually confirm the drawing-bearing estimate is ready.
      // -----------------------------------------------------------------------
      console.log(
<<<<<<<< HEAD:apps/hcui-e2e/src/tests/est-mep/drawing.seed.spec.ts
        `[Drawing.seed] step 9 — navigating to estimate detail page in the UI...`
========
        `[drawing-seed] step 8 — navigating to drawings page in the UI...`
>>>>>>>> feature/HON-38494.a:apps/hcui-e2e/src/tests/est-mep/drawing-seed.spec.ts
      );
      const allEstimates = new AllEstimatesPage(page);
      await allEstimates.goto();
      await allEstimates.goToEstimate(estimateName);

      // Verify the estimate page loaded (check for Audit Trail tab).
      await page
        .locator("#estimateTakeoffAuditTrail")
        .waitFor({ state: "visible", timeout: 60_000 });

      console.log(
<<<<<<<< HEAD:apps/hcui-e2e/src/tests/est-mep/drawing.seed.spec.ts
        `[Drawing.seed] ✓ Seed complete. Estimate is loaded and ready in the UI.\n` +
        `[Drawing.seed] The next test run will use the provisioned IDs (already saved to env config).\n` +
        `[Drawing.seed] No login or provisioning needed for subsequent runs.`
========
        `[drawing-seed] Drawings page loaded. Drawing visible in the grid.`
>>>>>>>> feature/HON-38494.a:apps/hcui-e2e/src/tests/est-mep/drawing-seed.spec.ts
      );

    } catch (e) {
      // Best-effort cleanup so a partial run doesn't litter the tenant.
      // Defensive ordering: drawing → scale → estimate → project.
      console.error(
        `[drawing-seed] FAILED — attempting cleanup. Cause: ` +
          (e instanceof Error ? e.message : String(e))
      );
      if (drawingId) {
        await drawingsApi.deleteDrawing(drawingId).catch((err) =>
          console.warn(
            `[drawing-seed] cleanup: deleteDrawing(${drawingId}) failed: ${err}`
          )
        );
      }
      if (scaleId) {
        await drawingsApi.deleteScale(scaleId).catch((err) =>
          console.warn(
            `[drawing-seed] cleanup: deleteScale(${scaleId}) failed: ${err}`
          )
        );
      }
      if (estimateId) {
        await estimatesApi.deleteEstimate(estimateId).catch((err) =>
          console.warn(
            `[drawing-seed] cleanup: deleteEstimate(${estimateId}) failed: ${err}`
          )
        );
      }
      if (projectId) {
        await projectsApi.deleteProject(projectId).catch((err) =>
          console.warn(
            `[drawing-seed] cleanup: deleteProject(${projectId}) failed: ${err}`
          )
        );
      }
      throw e;
    } finally {
      await ctx.dispose();
    }
  });
});
