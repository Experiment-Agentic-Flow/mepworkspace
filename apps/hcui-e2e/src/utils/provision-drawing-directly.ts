/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import * as fs from "fs";
import * as path from "path";
import { randomUUID } from "crypto";
import {
  request as apiRequest,
  type APIRequestContext,
} from "@playwright/test";

import { Projects } from "../apis/projects/projects";
import { Estimates } from "../apis/estimates/estimates";
import { Drawings } from "../apis/drawings/drawings";
import {
  NOT_SET_SCALE_ID,
  SCALE_TYPE_IMPERIAL,
} from "../core/configuration/types";
import {
  extractBearerToken,
  extractUserId,
  readConnectLicenseId,
  readUserApplicationSettings,
} from "../auth/token-helper";
import { AUTH_FILE } from "../auth/constants";
import { saveDrawingEstimateIds, resolveActiveEnvPath } from "./save-env-ids";

/**
 * The scale applied to the seeded drawing.
 * 1 inch on screen = 10 feet in drawing (Imperial).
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

/**
 * Drawing asset directory and candidates (PDF preferred, PNG fallback).
 */
const DRAWING_ASSETS_DIR = path.resolve(
  process.cwd(),
  "src",
  "assets",
  "drawings"
);
const CANDIDATE_FILENAMES = ["foundation-grid.pdf", "foundation-grid.png"];

/**
 * Resolves the drawing asset on disk.
 * @throws {Error} If neither candidate exists.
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
    `[provision-drawing-directly] No drawing asset found in "${DRAWING_ASSETS_DIR}". ` +
      `Drop ONE of these files:\n` +
      CANDIDATE_FILENAMES.map((f) => `  - ${f}`).join("\n")
  );
}

/**
 * Directly provisions a drawing-bearing estimate using the Playwright API context.
 * This avoids spawning a subprocess (which can exit prematurely before scale calibration).
 *
 * Provisioning steps:
 *   1. Create Trimble Connect project
 *   2. Create estimate in the project
 *   3. Upload drawing (PDF or PNG)
 *   4. Wait for conversion to PNG/SVG
 *   5. Create Imperial scale (1 in = 10 ft)
 *   6. Apply scale to drawing via PATCH
 *   7. Verify scale was applied successfully
 *   8. Optionally save IDs to environment JSON (if autoSave=true)
 *
 * @param token - Bearer token from authenticated context
 * @param userId - User ID from authenticated context
 * @param projectsApiBaseUrl - Base URL for Projects API
 * @param estimatesApiBaseUrl - Base URL for Estimates/Drawings APIs
 * @param options - Optional config (autoSave: whether to write IDs to env JSON)
 * @returns {Promise<{projectId: string, estimateId: string}>}
 * @throws {Error} If any step fails or scale is not applied correctly.
 */
export async function provisionDrawingEstimateDirectly(
  token: string,
  userId: string,
  projectsApiBaseUrl: string,
  estimatesApiBaseUrl: string,
  options: { autoSave?: boolean; environment?: string } = {}
): Promise<{ projectId: string; estimateId: string }> {
  const { autoSave = true, environment = "dev" } = options;

  // Resolve drawing asset first (fail fast if not found).
  const asset = resolveDrawingAsset();
  const drawingBytes = fs.readFileSync(asset.absolutePath);

  if (drawingBytes.length < 100) {
    throw new Error(
      `[provision-drawing-directly] Drawing asset at "${asset.absolutePath}" ` +
        `is suspiciously small (${drawingBytes.length} bytes).`
    );
  }

  console.log(
    `[provision-drawing-directly] Using drawing asset "${asset.filename}" ` +
      `(${asset.extension.toUpperCase()}, ${drawingBytes.length} bytes).`
  );

  const licenseId = readConnectLicenseId(AUTH_FILE);
  const userSettings = readUserApplicationSettings(AUTH_FILE);

  const runId = `${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 6)}`;
  const projectName = `E2E-SharedGraphicalTakeoff-${runId}`;
  const estimateName = projectName;

  const today = new Date();
  const dueDate = new Date(today);
  dueDate.setFullYear(dueDate.getFullYear() + 1);
  const customerForestId = `MepWbsCustomerForest_${userSettings.tenant}_${environment}`;

  let projectId: string | undefined;
  let estimateId: string | undefined;
  let drawingId: string | undefined;
  let scaleId: string | undefined;

  // Create a single APIRequestContext for all API calls (no subprocess).
  const ctx = await apiRequest.newContext();

  try {
    const projectsApi = new Projects(ctx, token, projectsApiBaseUrl);
    const estimatesApi = new Estimates(ctx, token, estimatesApiBaseUrl);
    const drawingsApi = new Drawings(ctx, token, estimatesApiBaseUrl, userId);

    // -----------------------------------------------------------------------
    // Step 1: Create Trimble Connect project
    // -----------------------------------------------------------------------
    console.log(
      `[provision-drawing-directly] step 1/7 — creating project...`
    );
    const createdProject = await projectsApi.createProject({
      id: null,
      name: projectName,
      description:
        "Shared graphical-takeoff project — auto-provisioned by fixture. Safe to delete.",
      startDate: today.toISOString(),
      endDate: dueDate.toISOString(),
      licenseId,
    });
    if (!createdProject.id) {
      throw new Error(
        `[provision-drawing-directly] projectsApi.createProject succeeded but returned no id.`
      );
    }
    projectId = createdProject.id;
    console.log(
      `[provision-drawing-directly] step 1/7 — created project ${projectId}`
    );

    // -----------------------------------------------------------------------
    // Step 2: Create estimate in the project
    // -----------------------------------------------------------------------
    console.log(
      `[provision-drawing-directly] step 2/7 — creating estimate...`
    );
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
        `[provision-drawing-directly] estimatesApi.createEstimate succeeded but returned no id.`
      );
    }
    estimateId = estimate.id;
    console.log(
      `[provision-drawing-directly] step 2/7 — created estimate ${estimateId}`
    );

    // -----------------------------------------------------------------------
    // Step 3–5: Upload drawing + wait for conversion
    // -----------------------------------------------------------------------
    console.log(
      `[provision-drawing-directly] step 3/7 — uploading "${asset.filename}"...`
    );
    const slotId = await drawingsApi.uploadDrawing(
      estimateId,
      asset.absolutePath
    );
    console.log(
      `[provision-drawing-directly] step 4/7 — upload complete, slotId="${slotId}". ` +
        `Waiting for conversion (up to 5 min)...`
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
      `[provision-drawing-directly] step 5/7 — drawing converted: drawingId="${drawingId}"`
    );

    // -----------------------------------------------------------------------
    // Step 6: Create scale + apply to drawing
    // -----------------------------------------------------------------------
    console.log(
      `[provision-drawing-directly] step 6/7 — creating and applying scale...`
    );
    const scalePayload = {
      ...SEED_SCALE,
      name: `${SEED_SCALE.name}-${runId}`,
    };
    const scale = await drawingsApi.createScale(scalePayload);
    scaleId = scale.id;
    await drawingsApi.patchDrawingScale(drawingId, scale);
    console.log(
      `[provision-drawing-directly] step 6/7 — applied scale ${scaleId} to drawing ${drawingId}`
    );

    // -----------------------------------------------------------------------
    // Step 7: Verify scale was applied
    // -----------------------------------------------------------------------
    console.log(
      `[provision-drawing-directly] step 7/7 — verifying scale...`
    );
    const finalDrawings = await drawingsApi.listDrawingsForEstimate(
      estimateId
    );
    const finalDrawing = finalDrawings.find((d) => d.id === drawingId);

    if (!finalDrawing) {
      throw new Error(
        `[provision-drawing-directly] Drawing ${drawingId} disappeared ` +
          `after scale was applied.`
      );
    }

    if (!finalDrawing.scaleId || finalDrawing.scaleId === NOT_SET_SCALE_ID) {
      throw new Error(
        `[provision-drawing-directly] Drawing ${drawingId} has scaleId="${finalDrawing.scaleId}" ` +
          `after patchDrawingScale succeeded. Scale may not have been applied correctly.`
      );
    }

    console.log(
      `[provision-drawing-directly] step 7/7 — verified drawing has scaleId=${finalDrawing.scaleId}`
    );

    // -----------------------------------------------------------------------
    // Success: log and optionally auto-save IDs
    // -----------------------------------------------------------------------
    console.log(
      `\n` +
        `===============================================================\n` +
        `[provision-drawing-directly] PROVISIONED ESTIMATE IDS\n` +
        `===============================================================\n` +
        `ProjectId:   ${projectId}\n` +
        `EstimateId:  ${estimateId}\n` +
        `DrawingId:   ${drawingId}\n` +
        `ScaleId:     ${scaleId}\n` +
        `===============================================================\n`
    );

    if (autoSave) {
      try {
        const envPath = resolveActiveEnvPath();
        await saveDrawingEstimateIds(projectId, estimateId, envPath);
      } catch (saveError) {
        console.warn(
          `[provision-drawing-directly] Auto-save failed: ` +
            `${saveError instanceof Error ? saveError.message : String(saveError)}\n` +
            `Paste these IDs into your environment JSON manually:\n` +
            `  "SharedDrawingTakeoffProjectId":  "${projectId}",\n` +
            `  "SharedDrawingTakeoffEstimateId": "${estimateId}"`
        );
      }
    }

    return { projectId, estimateId };
  } finally {
    await ctx.dispose();
  }
}

/**
 * Provides a wrapper for fixture-style provisioning:
 * if estimateId and projectId are set, returns them immediately;
 * otherwise calls provisionDrawingEstimateDirectly to provision
 * and returns the provisioned IDs.
 */
export async function provisionDrawingEstimateIfMissing(
  existingEstimateId: string | undefined,
  existingProjectId: string | undefined
): Promise<{ estimateId: string; projectId: string }> {
  // If both IDs are already set, return them as-is.
  if (existingEstimateId && existingProjectId) {
    return {
      estimateId: existingEstimateId,
      projectId: existingProjectId,
    };
  }

  console.log(
    `[provision-drawing-estimate] IDs not set. Running direct provisioning...`
  );

  try {
    const token = extractBearerToken(AUTH_FILE);
    const userId = extractUserId(AUTH_FILE);

    // Note: In production, these base URLs would be resolved from envConfig.
    // For now, we rely on the fixture to pass them via its own envConfig resolution.
    // This function is called from the fixture, which has already resolved these URLs.
    // See fixtures/index.ts for the actual invocation.
    throw new Error(
      `[provision-drawing-estimate] This wrapper is deprecated. ` +
        `Use provisionDrawingEstimateDirectly() directly from the fixture.`
    );
  } catch (error) {
    const errorMsg =
      error instanceof Error ? error.message : String(error);
    throw new Error(
      `[provision-drawing-estimate] Failed to provision drawing estimate: ${errorMsg}`
    );
  }
}
