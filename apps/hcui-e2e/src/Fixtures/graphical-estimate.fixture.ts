/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

/**
 * @file graphical-estimate.fixture.ts
 *
 * Worker-scoped fixture that provisions a fresh graphical estimate
 * (project + estimate + drawing upload + scale calibration) via
 * pure-API calls at suite start and tears down everything at suite end.
 *
 * Lifecycle:
 *   Worker setup  → create project → create estimate → upload drawing
 *                   → wait for entity → create scale → apply scale
 *   Tests run     → all tests share the same { estimateId, projectId, drawingId }
 *   Worker teardown → delete drawing → delete scale → delete estimate → delete project
 *
 * Usage:
 *   import { test, expect } from "../../Fixtures/graphical-estimate.fixture";
 *   test("my test", async ({ graphicalEstimate, page }) => { ... });
 */

import * as fs from "fs";
import * as path from "path";
import { randomUUID } from "crypto";
import { request as apiRequest } from "@playwright/test";

import { test as base, expect } from "./index";
import { Projects } from "../APIs/Projects/Projects";
import { Estimates } from "../APIs/Estimates/Estimates";
import { Drawings } from "../APIs/Drawings/Drawings";
import { Layers } from "../APIs/Layers/Layers";
import {
  NOT_SET_SCALE_ID,
  SCALE_TYPE_IMPERIAL,
} from "../Core/Configuration/types";
import type { IDrawing, IScale } from "../Core/Configuration/types";
import { AUTH_FILE } from "../Auth/constants";
import {
  extractBearerToken,
  readConnectLicenseId,
  readUserApplicationSettings,
} from "../Auth/token-helper";

// ─── Drawing Asset Resolution ────────────────────────────────────────────────

const DRAWING_ASSETS_DIR = path.resolve(
  __dirname,
  "..",
  "Assets",
  "drawings"
);

const CANDIDATE_FILENAMES = ["foundation-grid.pdf", "foundation-grid.png"];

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
    `[graphicalEstimate] No drawing asset found in "${DRAWING_ASSETS_DIR}".\n` +
      `Drop one of: ${CANDIDATE_FILENAMES.join(", ")}`
  );
}

// ─── Scale Constant ──────────────────────────────────────────────────────────

const SEED_SCALE = {
  name: "E2E-GraphicalScale-1in-eq-10ft",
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

// ─── JWT Helper ──────────────────────────────────────────────────────────────

function decodeJwtSub(token: string): string {
  const parts = token.split(".");
  if (parts.length !== 3) {
    throw new Error(
      `[graphicalEstimate] Expected a 3-part JWT, got ${parts.length} parts.`
    );
  }
  const payloadBase64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
  const padded =
    payloadBase64 + "=".repeat((4 - (payloadBase64.length % 4)) % 4);
  const json = Buffer.from(padded, "base64").toString("utf-8");
  const parsed = JSON.parse(json) as { sub?: unknown };
  if (typeof parsed.sub !== "string" || parsed.sub.length === 0) {
    throw new Error(
      `[graphicalEstimate] JWT payload had no "sub" claim.`
    );
  }
  return parsed.sub;
}

// ─── Default Layers API Host ─────────────────────────────────────────────────

const DEFAULT_LAYERS_API_BASE_URL =
  "https://org-api.us-east-1.stage.connect.trimble.com";

// ─── Fixture Output Interface ────────────────────────────────────────────────

export interface IGraphicalEstimate {
  readonly projectId: string;
  readonly estimateId: string;
  readonly estimateName: string;
  readonly drawingId: string;
  readonly scaleId: string;
  readonly drawing: IDrawing;
  readonly scale: IScale;
}

// ─── Fixture Definition ──────────────────────────────────────────────────────

export const test = base.extend<
  // No additional per-test fixtures
  Record<string, never>,
  // Worker-scoped fixtures
  { graphicalEstimate: IGraphicalEstimate }
>({
  graphicalEstimate: [
    async (
      { loggedInContext: _loggedInContext, envConfig },
      use
    ) => {
      const token = extractBearerToken(AUTH_FILE);
      const licenseId = readConnectLicenseId(AUTH_FILE);
      const userSettings = readUserApplicationSettings(AUTH_FILE);
      const userId = decodeJwtSub(token);

      const apiBaseUrl =
        envConfig.estimatesApiBaseUrl ??
        envConfig.projectsApiBaseUrl ??
        envConfig.baseUrl;

      const projectsApiBaseUrl =
        envConfig.projectsApiBaseUrl ?? envConfig.baseUrl;

      const layersApiBaseUrl =
        envConfig.layersApiBaseUrl ?? DEFAULT_LAYERS_API_BASE_URL;

      const ctx = await apiRequest.newContext();
      const projectsApi = new Projects(ctx, token, projectsApiBaseUrl);
      const estimatesApi = new Estimates(ctx, token, apiBaseUrl);
      const drawingsApi = new Drawings(ctx, token, apiBaseUrl);

      const runId = `${Date.now().toString(36)}-${Math.random()
        .toString(36)
        .slice(2, 6)}`;
      const estimateName = `E2E-GraphicalTakeoff-${runId}`;
      const projectName = estimateName;
      const today = new Date();
      const dueDate = new Date(today);
      dueDate.setFullYear(dueDate.getFullYear() + 1);
      const customerForestId = `MepWbsCustomerForest_${userSettings.tenant}_${envConfig.environment}`;
      const layersForestId = `MepLayersCustomerForest_${userSettings.tenant}_${envConfig.environment}`;

      let projectId: string | undefined;
      let estimateId: string | undefined;
      let drawingId: string | undefined;
      let scaleId: string | undefined;
      let drawingResult: IDrawing | undefined;
      let scaleResult: IScale | undefined;

      try {
        // Step 1: Create project
        const createdProject = await projectsApi.createProject({
          id: null,
          name: projectName,
          description:
            "E2E graphical takeoff — created per suite run, auto-deleted at teardown.",
          startDate: today.toISOString(),
          endDate: dueDate.toISOString(),
          licenseId,
        });
        if (!createdProject.id) {
          throw new Error(
            `[graphicalEstimate] createProject returned no id.`
          );
        }
        projectId = createdProject.id;
        console.log(
          `[graphicalEstimate] Created project ${projectId}`
        );

        // Step 2: Create estimate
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
            `[graphicalEstimate] createEstimate returned no id.`
          );
        }
        estimateId = estimate.id;
        console.log(
          `[graphicalEstimate] Created estimate ${estimateId}`
        );

        // Step 3: Create LayersTree (required for takeoff route resolver)
        const layersApi = new Layers(
          ctx,
          token,
          layersApiBaseUrl,
          layersForestId
        );
        try {
          const existing = await layersApi.getLayersTree(estimateId);
          if (!existing) {
            await layersApi.createLayersTree(estimateId, userSettings.tenant);
          }
        } catch (e) {
          throw new Error(
            `[graphicalEstimate] Failed to provision LayersTree: ` +
              `${e instanceof Error ? e.message : String(e)}`
          );
        }

        // Step 4: Upload drawing via pure-API pipeline
        const asset = resolveDrawingAsset();
        const drawingBytes = fs.readFileSync(asset.absolutePath);
        console.log(
          `[graphicalEstimate] Uploading "${asset.filename}" (${drawingBytes.length} bytes)`
        );

        // 4a: Baseline snapshot
        const baselineDrawings =
          await drawingsApi.listDrawingsForEstimate(estimateId);

        // 4b: Get upload slot
        const [uploadSlot] = await drawingsApi.getNewUploads(1);
        const slotId = uploadSlot.drawingId;

        // 4c: PUT blob to presigned URL
        await drawingsApi.putBlobToPresignedUrl(
          uploadSlot.uploadUrl,
          drawingBytes,
          asset.mimeType
        );

        // 4d: Register document
        await drawingsApi.saveDocumentToConvert({
          documentId: slotId,
          estimateId,
          scaleId: NOT_SET_SCALE_ID,
          connectFileId: null,
          runScaleDetectionOption: 0,
          runTitleBlockExtraction: false,
        });

        // 4e: Begin conversion
        const fileNameWithoutExt = asset.filename.substring(
          0,
          asset.filename.lastIndexOf(".")
        );
        await drawingsApi.beginConversion({
          drawingId: slotId,
          jobId: estimateId,
          incomingFormat: asset.extension,
          fileName: fileNameWithoutExt,
          outputFormat: "svg;png",
          dpi: 150,
          userId,
          supportsPageReviews: false,
        });

        // 4f: Wait for drawing entity to appear (30s budget)
        const baselineIds = new Set(baselineDrawings.map((d) => d.id));
        let newDrawing: (typeof baselineDrawings)[0] | undefined;
        const entityDeadline = Date.now() + 30_000;
        while (Date.now() < entityDeadline) {
          const current =
            await drawingsApi.listDrawingsForEstimate(estimateId);
          newDrawing = current.find((d) => !baselineIds.has(d.id));
          if (newDrawing) break;
          await new Promise((r) => setTimeout(r, 2_000));
        }
        if (!newDrawing) {
          throw new Error(
            `[graphicalEstimate] No drawing entity appeared within 30s.`
          );
        }
        drawingId = newDrawing.id;
        console.log(
          `[graphicalEstimate] Drawing entity found: ${drawingId}`
        );

        // Step 5: Create scale and apply to drawing
        const scalePayload = {
          ...SEED_SCALE,
          name: `${SEED_SCALE.name}-${runId}`,
        };
        const scale = await drawingsApi.createScale(scalePayload);
        scaleId = scale.id;
        await drawingsApi.patchDrawingScale(drawingId, scale);
        scaleResult = scale;
        console.log(
          `[graphicalEstimate] Scale ${scaleId} applied to drawing ${drawingId}`
        );

        // Step 6: Verify final state
        const finalDrawings =
          await drawingsApi.listDrawingsForEstimate(estimateId);
        const finalDrawing = finalDrawings.find((d) => d.id === drawingId);
        if (
          !finalDrawing ||
          !finalDrawing.scaleId ||
          finalDrawing.scaleId === NOT_SET_SCALE_ID
        ) {
          throw new Error(
            `[graphicalEstimate] Drawing scale verification failed.`
          );
        }
        drawingResult = finalDrawing;

        console.log(
          `[graphicalEstimate] Setup complete — project=${projectId}, ` +
            `estimate=${estimateId}, drawing=${drawingId}, scale=${scaleId}`
        );
      } catch (e) {
        // Best-effort cleanup on setup failure
        if (drawingId) {
          await drawingsApi.deleteDrawing(drawingId).catch(() => {});
        }
        if (scaleId) {
          await drawingsApi.deleteScale(scaleId).catch(() => {});
        }
        if (estimateId) {
          await estimatesApi.deleteEstimate(estimateId).catch(() => {});
        }
        if (projectId) {
          await projectsApi.deleteProject(projectId).catch(() => {});
        }
        await ctx.dispose();
        throw e;
      }

      if (!projectId || !estimateId || !drawingId || !scaleId || !drawingResult || !scaleResult) {
        await ctx.dispose();
        throw new Error(
          `[graphicalEstimate] BUG: setup completed but missing required fields.`
        );
      }

      // ── Yield to tests ────────────────────────────────────────────────────
      try {
        await use({
          projectId,
          estimateId,
          estimateName,
          drawingId,
          scaleId,
          drawing: drawingResult,
          scale: scaleResult,
        });
      } finally {
        // ── Teardown: delete everything ─────────────────────────────────────
        console.log(
          `[graphicalEstimate] Teardown — deleting drawing, scale, estimate, project...`
        );
        if (drawingId) {
          await drawingsApi.deleteDrawing(drawingId).catch((e) =>
            console.warn(
              `[graphicalEstimate] deleteDrawing failed: ${e instanceof Error ? e.message : String(e)}`
            )
          );
        }
        if (scaleId) {
          await drawingsApi.deleteScale(scaleId).catch((e) =>
            console.warn(
              `[graphicalEstimate] deleteScale failed: ${e instanceof Error ? e.message : String(e)}`
            )
          );
        }
        await estimatesApi
          .deleteEstimate(estimateId)
          .catch((e) =>
            console.warn(
              `[graphicalEstimate] deleteEstimate failed: ${e instanceof Error ? e.message : String(e)}`
            )
          );
        await projectsApi
          .deleteProject(projectId)
          .catch((e) =>
            console.warn(
              `[graphicalEstimate] deleteProject failed: ${e instanceof Error ? e.message : String(e)}`
            )
          );
        await ctx.dispose();
      }
    },
    { scope: "worker" },
  ],
});

export { expect };
