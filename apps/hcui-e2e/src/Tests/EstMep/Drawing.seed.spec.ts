/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

/**
 * @file Drawing.seed.spec.ts
 *
 * **One-time-per-environment** API seed for the Graphical Takeoff
 * foundation (HON-38503). Creates the single, persistent
 * **shared drawing-bearing estimate** that every graphical takeoff
 * scenario reuses via the `sharedDrawingTakeoffEstimate` fixture in
 * `Fixtures/index.ts` — same model as the non-graphical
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
 *     npx playwright test src/Tests/EstMep/Drawing.seed.spec.ts --grep @seed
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
 * Reads either `src/Assets/drawings/foundation-grid.pdf` or
 * `src/Assets/drawings/foundation-grid.png` (PDF wins if both exist).
 * The asset file is intentionally NOT tracked in git — drop one valid
 * single-page drawing there before running the seed. The Trimble
 * Conversion service accepts both formats; the seed derives
 * `incomingFormat` + `Content-Type` from the discovered extension.
 * See `src/Assets/drawings/README.md` for full requirements.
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

import { test } from "../../Fixtures/index";
import { Drawings } from "../../APIs/Drawings/Drawings";
import {
  DRAWING_STATUS_COMPLETE,
  NOT_SET_SCALE_ID,
  SCALE_TYPE_IMPERIAL,
} from "../../Core/Configuration/types";
import { AUTH_FILE } from "../../Auth/constants";
import {
  extractBearerToken,
  readConnectLicenseId,
  readUserApplicationSettings,
} from "../../Auth/token-helper";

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
  "Assets",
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
    `[Drawing.seed] No drawing asset found in "${DRAWING_ASSETS_DIR}".\n` +
      `Drop ONE of these files (single-page, any visual content; ` +
      `downstream tests don't inspect the visuals):\n` +
      CANDIDATE_FILENAMES.map((f) => `  - ${f}`).join("\n") +
      `\n` +
      `See apps/hcui-e2e/src/Assets/drawings/README.md for requirements.`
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
  screenUnitType: "Inches",
  screenUoM: {
    id: "uom-inches",
    name: "Inches",
    abbreviation: "In",
    isMetric: false,
  },
  drawingLength: 10,
  drawingUnitType: "Feet",
  drawingUoM: {
    id: "uom-feet",
    name: "Feet",
    abbreviation: "ft",
    isMetric: false,
  },
  category: "Imperial",
} as const;

/**
 * Best-effort JWT payload decoder. The conversion service writes the
 * `userId` field into its job-tracking row; we extract the Cognito
 * `sub` claim from the access token because the product code does the
 * same thing (`AuthenticateApi.userId$` resolves to the `sub` claim).
 *
 * NOT a security boundary — we never verify the signature here, this
 * is purely a one-way read of a token we already trust the auth fixture
 * to have validated.
 */
function decodeJwtSub(token: string): string {
  const parts = token.split(".");
  if (parts.length !== 3) {
    throw new Error(
      `[Drawing.seed] Expected a 3-part JWT, got ${parts.length} parts. ` +
        `The seed needs to extract the "sub" claim for the conversion ` +
        `service's userId field. Inspect the storageState if this trips.`
    );
  }
  const payloadBase64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
  const padded = payloadBase64 + "=".repeat((4 - (payloadBase64.length % 4)) % 4);
  const json = Buffer.from(padded, "base64").toString("utf-8");
  const parsed = JSON.parse(json) as { sub?: unknown };
  if (typeof parsed.sub !== "string" || parsed.sub.length === 0) {
    throw new Error(
      `[Drawing.seed] JWT payload had no "sub" claim. The conversion ` +
        `service requires a non-empty userId.`
    );
  }
  return parsed.sub;
}

test.describe("@seed Shared drawing-bearing estimate seed", () => {
  // The seed walks ten API calls in sequence with a 5-minute polling
  // budget on the convert-complete step. 600 s gives 60 s headroom.
  test.setTimeout(600_000);

  test("creates the shared drawing-bearing estimate", async ({
    projectsApi,
    estimatesApi,
    envConfig,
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
          `\n[Drawing.seed] Shared estimate already configured and reachable.\n` +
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
          `[Drawing.seed] Env config carries sharedDrawingTakeoffEstimateId="${envConfig.sharedDrawingTakeoffEstimateId}" ` +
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
        `[Drawing.seed] Drawing asset at "${asset.absolutePath}" is suspiciously ` +
          `small (${drawingBytes.length} bytes). Real PDFs / PNGs are at least a ` +
          `few KB. Replace the placeholder before re-running.`
      );
    }
    console.log(
      `[Drawing.seed] Using drawing asset "${asset.filename}" ` +
        `(${asset.extension.toUpperCase()}, ${drawingBytes.length} bytes, ` +
        `mime=${asset.mimeType}).`
    );

    const token = extractBearerToken(AUTH_FILE);
    const licenseId = readConnectLicenseId(AUTH_FILE);
    const userSettings = readUserApplicationSettings(AUTH_FILE);
    const userId = decodeJwtSub(token);

    // Reuse the same platform-services host the estimatesApi fixture
    // resolved against. The Drawings client lives on the same host.
    const apiBaseUrl =
      envConfig.estimatesApiBaseUrl ??
      envConfig.projectsApiBaseUrl ??
      envConfig.baseUrl;
    if (!apiBaseUrl) {
      throw new Error(
        `[Drawing.seed] No API base URL resolvable from envConfig. Set ` +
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
    const drawingsApi = new Drawings(ctx, token, apiBaseUrl);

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
    // Sent as `documentToConvert.documentId` and `beginConversion.drawingId`.
    // NOT the canonical Drawing.id — see Drawings.pollUntilNewDrawingComplete
    // for the slot-id vs drawing-id distinction.
    let slotId: string | undefined;
    // The canonical Drawing.id assigned by the backend; learnt from the
    // drawings-list endpoint via baseline-diff. Used for patchDrawingScale
    // and cleanup deleteDrawing — those operate on the entity id.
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
          "Shared graphical-takeoff project — owns the drawing-bearing estimate that every HON-38503+ canvas test reuses. Created by Drawing.seed.spec.ts. Safe to delete once env JSON is updated.",
        startDate: today.toISOString(),
        endDate: dueDate.toISOString(),
        licenseId,
      });
      if (!createdProject.id) {
        throw new Error(
          `[Drawing.seed] projectsApi.createProject succeeded but returned no id.`
        );
      }
      projectId = createdProject.id;
      console.log(`[Drawing.seed] step 1/7 — created project ${projectId}`);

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
          `[Drawing.seed] estimatesApi.createEstimate succeeded but returned no id. ` +
            `Payload: ${JSON.stringify(estimate)}`
        );
      }
      estimateId = estimate.id;
      console.log(`[Drawing.seed] step 2/7 — created estimate ${estimateId}`);

      // -----------------------------------------------------------------------
      // Step 3a: Baseline list snapshot — captures what (if anything) is
      // already attached to this freshly-created estimate BEFORE we
      // upload. If the listing reports any pre-existing drawings here,
      // that's important diagnostic info for the polling step below
      // (any drawing id we DIDN'T see in the baseline must be ours).
      // -----------------------------------------------------------------------
      const baselineDrawings = await drawingsApi.listDrawingsForEstimate(
        estimateId
      );
      console.log(
        `[Drawing.seed] step 3a/7 — baseline drawings on estimate ` +
          `${estimateId}: count=${baselineDrawings.length} ids=[` +
          baselineDrawings.map((d) => d.id).join(", ") +
          `]`
      );

      // -----------------------------------------------------------------------
      // Step 3b: Reserve the upload slot and stream the drawing blob up.
      //
      // The backend allocates the drawingId BEFORE the blob is uploaded
      // (the drawing record is created in `PendingUpload` state by the
      // GET /convert/upload call). saveDocumentToConvert + beginConversion
      // then transition it through the conversion pipeline.
      // -----------------------------------------------------------------------
      const [uploadEntry] = await drawingsApi.getNewUploads(1);
      slotId = uploadEntry.drawingId;
      await drawingsApi.putBlobToPresignedUrl(
        uploadEntry.uploadUrl,
        drawingBytes,
        asset.mimeType
      );
      console.log(
        `[Drawing.seed] step 3b/7 — uploaded ${asset.extension.toUpperCase()} ` +
          `(${drawingBytes.length} bytes) to slotId=${slotId}`
      );

      // -----------------------------------------------------------------------
      // Step 4: Register the DocumentToConvert against the estimate.
      // The product code dispatches `runScaleDetectionOption = No` (`0`)
      // unless the AI-scales feature flag is on; the seed forces No so
      // the post-conversion scale state is deterministic and we always
      // apply our own calibrated scale in step 6.
      // -----------------------------------------------------------------------
      await drawingsApi.saveDocumentToConvert({
        documentId: slotId,
        estimateId,
        scaleId: NOT_SET_SCALE_ID,
        // `null` (not "") for non-Connect uploads — matches the product
        // code's "add-drawings-without-connect" path. The conversion
        // service silently parks the job if this is an empty string.
        connectFileId: null,
        runScaleDetectionOption: 0,
        runTitleBlockExtraction: false,
      });
      console.log(`[Drawing.seed] step 4/7 — registered DocumentToConvert`);

      // -----------------------------------------------------------------------
      // Step 5: Kick off the conversion job + poll for a new drawing to
      // reach Complete. We DO NOT poll by `slotId` — the slot id is a
      // conversion-service token, not the canonical `Drawing.id` (the
      // backend assigns a fresh UUID for the entity and pushes the
      // pairing via SignalR `drawingCreated`). With an empty baseline
      // (freshly-created estimate), any new drawing in the listing is
      // ours.
      //
      // `incomingFormat` is derived from the asset extension so PDF
      // and PNG assets both work; `outputFormat: "svg;png"` matches
      // the product code (see
      // libs/shared/estimating/drawings/data-access/src/lib/services/trimble-conversion.service.ts:44-65).
      // `supportsPageReviews: true` matches the product browser-side
      // value (`pdfLoader.isSupported` is `true` for Chromium).
      // -----------------------------------------------------------------------
      const fileNameWithoutExt = asset.filename.replace(/\.[^.]+$/, "");
      await drawingsApi.beginConversion({
        drawingId: slotId,
        jobId: estimateId,
        incomingFormat: asset.extension,
        fileName: fileNameWithoutExt,
        outputFormat: "svg;png",
        dpi: 150,
        userId,
        supportsPageReviews: true,
      });
      console.log(
        `[Drawing.seed] step 5/7 — convert/begin dispatched ` +
          `(incomingFormat=${asset.extension}, slotId=${slotId}), ` +
          `polling for a new drawing to reach status=Complete (deadline 5 min)...`
      );
      const ready = await drawingsApi.pollUntilNewDrawingComplete(
        estimateId,
        baselineDrawings.map((d) => d.id),
        300_000,
        3_000
      );
      drawingId = ready.id;
      console.log(
        `[Drawing.seed] step 5/7 — conversion complete. ` +
          `canonical drawingId=${drawingId}`
      );

      // -----------------------------------------------------------------------
      // Step 6: Create the calibrated scale + apply it to the drawing.
      // Uses the canonical drawingId (from polling), NOT the slot id —
      // the Scale-patch endpoint operates on the Drawing entity id.
      // -----------------------------------------------------------------------
      const scale = await drawingsApi.createScale({ ...SEED_SCALE });
      scaleId = scale.id;
      await drawingsApi.patchDrawingScale(drawingId, scale);
      console.log(
        `[Drawing.seed] step 6/7 — created scale ${scaleId} (` +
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
          `[Drawing.seed] Drawing ${drawingId} disappeared from the list ` +
            `after scale was applied. Aborting before logging template ids.`
        );
      }
      if (!finalDrawing.scaleId || finalDrawing.scaleId === NOT_SET_SCALE_ID) {
        throw new Error(
          `[Drawing.seed] Drawing ${drawingId} still has scaleId="${finalDrawing.scaleId}" ` +
            `after patchDrawingScale succeeded. The PATCH may have raced ` +
            `the projection — try a manual GET /drawing/list to inspect.`
        );
      }
      console.log(`[Drawing.seed] step 7/7 — verified drawing has scaleId=${finalDrawing.scaleId}`);

      // -----------------------------------------------------------------------
      // Success: log the ids the operator must paste into env config.
      // -----------------------------------------------------------------------
      console.log(
        `\n` +
          `===============================================================\n` +
          `[Drawing.seed] SHARED ESTIMATE IDS\n` +
          `===============================================================\n` +
          `Paste these into the active environment JSON\n` +
          `(apps/hcui-e2e/src/Core/Configuration/environments/*.json):\n` +
          `\n` +
          `  "SharedDrawingTakeoffProjectId":  "${projectId}",\n` +
          `  "SharedDrawingTakeoffEstimateId": "${estimateId}"\n` +
          `\n` +
          `Drawing id (informational): ${drawingId}\n` +
          `Scale id   (informational): ${scaleId}\n` +
          `===============================================================\n`
      );
    } catch (e) {
      // Best-effort cleanup so a partial run doesn't litter the tenant.
      // Defensive ordering: drawing → scale → estimate → project.
      console.error(
        `[Drawing.seed] FAILED — attempting cleanup. Cause: ` +
          (e instanceof Error ? e.message : String(e))
      );
      if (drawingId) {
        await drawingsApi.deleteDrawing(drawingId).catch((err) =>
          console.warn(
            `[Drawing.seed] cleanup: deleteDrawing(${drawingId}) failed: ${err}`
          )
        );
      }
      if (scaleId) {
        await drawingsApi.deleteScale(scaleId).catch((err) =>
          console.warn(
            `[Drawing.seed] cleanup: deleteScale(${scaleId}) failed: ${err}`
          )
        );
      }
      if (estimateId) {
        await estimatesApi.deleteEstimate(estimateId).catch((err) =>
          console.warn(
            `[Drawing.seed] cleanup: deleteEstimate(${estimateId}) failed: ${err}`
          )
        );
      }
      if (projectId) {
        await projectsApi.deleteProject(projectId).catch((err) =>
          console.warn(
            `[Drawing.seed] cleanup: deleteProject(${projectId}) failed: ${err}`
          )
        );
      }
      throw e;
    } finally {
      await ctx.dispose();
    }
  });
});
