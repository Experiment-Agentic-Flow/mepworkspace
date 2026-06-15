/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import * as fs from "fs";
import * as path from "path";
import { randomUUID } from "crypto";
import { request as apiRequest } from "@playwright/test";
import type { APIRequestContext } from "@playwright/test";

import { Projects } from "../apis/projects/projects";
import { Estimates } from "../apis/estimates/estimates";
import { Drawings } from "../apis/drawings/drawing";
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

const DRAWING_ASSETS_DIR = path.resolve(
  process.cwd(),
  "src",
  "assets",
  "drawings"
);
const CANDIDATE_FILENAMES = ["foundation-grid.pdf", "foundation-grid.png"];

/**
 * Resolves the drawing asset on disk (PDF preferred, PNG fallback).
 * Throws if neither candidate exists.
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
    `[provisionDrawingEstimateDirectly] No drawing asset found in "${DRAWING_ASSETS_DIR}".\n` +
      `Drop ONE of these files (single-page):\n` +
      CANDIDATE_FILENAMES.map((f) => `  - ${f}`).join("\n") +
      `\nSee apps/hcui-e2e/src/assets/drawings/README.md for requirements.`
  );
}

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
 * Directly provisions a shared drawing-bearing estimate using API calls.
 * This is called by the fixture when IDs are missing — same logic as
 * drawing.seed.spec.ts but invoked directly without subprocess.
 *
 * Returns the provisioned project and estimate IDs, auto-saved to config.
 *
 * @internal — Experimental alternative to subprocess provisioning. Not yet wired into fixtures.
 * @throws {Error} If provisioning fails at any step.
 */
export async function provisionDrawingEstimateDirectly(
  projectsApiBaseUrl: string,
  estimatesApiBaseUrl: string
): Promise<{ projectId: string; estimateId: string }> {
  console.log(
    `[provisionDrawingEstimateDirectly] IDs not set. Provisioning shared estimate directly...`
  );

  const asset = resolveDrawingAsset();
  const drawingBytes = fs.readFileSync(asset.absolutePath);
  if (drawingBytes.length < 100) {
    throw new Error(
      `[provisionDrawingEstimateDirectly] Drawing asset too small (${drawingBytes.length} bytes)`
    );
  }

  const token = extractBearerToken(AUTH_FILE);
  const userId = extractUserId(AUTH_FILE);
  const licenseId = readConnectLicenseId(AUTH_FILE);
  const userSettings = readUserApplicationSettings(AUTH_FILE);

  const ctx = await apiRequest.newContext();
  const projectsApi = new Projects(ctx, token, projectsApiBaseUrl);
  const estimatesApi = new Estimates(ctx, token, estimatesApiBaseUrl);
  const drawingsApi = new Drawings(ctx, token, estimatesApiBaseUrl, userId);

  try {
    const envPath = resolveActiveEnvPath();
    const envJson = JSON.parse(fs.readFileSync(envPath, "utf-8")) as { Environment?: string };
    const environment = envJson.Environment ?? "dev";

    const runId = `${Date.now().toString(36)}-${Math.random()
      .toString(36)
      .slice(2, 6)}`;
    const projectName = `E2E-SharedGraphicalTakeoff-${runId}`;
    const estimateName = projectName;
    const today = new Date();
    const dueDate = new Date(today);
    dueDate.setFullYear(dueDate.getFullYear() + 1);
    const customerForestId = `MepWbsCustomerForest_${userSettings.tenant}_${environment}`;

    // Step 1: Create project
    console.log(`[provisionDrawingEstimateDirectly] Creating project...`);
    const createdProject = await projectsApi.createProject({
      id: null,
      name: projectName,
      description: "Auto-provisioned by fixture",
      startDate: today.toISOString(),
      endDate: dueDate.toISOString(),
      licenseId,
    });
    if (!createdProject.id) {
      throw new Error(`projectsApi.createProject returned no id`);
    }
    const projectId = createdProject.id;

    // Step 2: Create estimate
    console.log(`[provisionDrawingEstimateDirectly] Creating estimate...`);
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
      throw new Error(`estimatesApi.createEstimate returned no id`);
    }
    const estimateId = estimate.id;

    // Step 3-5: Upload drawing and wait for conversion
    console.log(
      `[provisionDrawingEstimateDirectly] Uploading drawing "${asset.filename}"...`
    );
    await drawingsApi.uploadDrawing(estimateId, asset.absolutePath);
    console.log(`[provisionDrawingEstimateDirectly] Upload complete. Waiting for conversion...`);
    const nameFragment = asset.filename.substring(
      0,
      asset.filename.lastIndexOf(".")
    );
    const convertedDrawing = await drawingsApi.waitForDrawing(
      estimateId,
      nameFragment,
      300_000
    );
    const drawingId = convertedDrawing.id;

    // Step 6: Create and apply scale
    console.log(
      `[provisionDrawingEstimateDirectly] Creating and applying scale...`
    );
    const scalePayload = {
      ...SEED_SCALE,
      name: `${SEED_SCALE.name}-${runId}`,
    };
    const scale = await drawingsApi.createScale(scalePayload);
    await drawingsApi.patchDrawingScale(drawingId, scale);

    // Step 7: Verify
    console.log(
      `[provisionDrawingEstimateDirectly] Verifying drawing and scale...`
    );
    const finalDrawings = await drawingsApi.listDrawingsForEstimate(estimateId);
    const finalDrawing = finalDrawings.find((d) => d.id === drawingId);
    if (
      !finalDrawing ||
      !finalDrawing.scaleId ||
      finalDrawing.scaleId === NOT_SET_SCALE_ID
    ) {
      throw new Error(`Scale was not applied correctly`);
    }

    // Step 8: Auto-save IDs to config
    console.log(
      `[provisionDrawingEstimateDirectly] Auto-saving IDs to environment config...`
    );
    try {
      const envPath = resolveActiveEnvPath();
      await saveDrawingEstimateIds(projectId, estimateId, envPath);
    } catch (saveErr) {
      console.warn(
        `[provisionDrawingEstimateDirectly] Auto-save failed: ` +
          `${saveErr instanceof Error ? saveErr.message : String(saveErr)}`
      );
    }

    console.log(
      `[provisionDrawingEstimateDirectly] ✓ Provisioning complete.\n` +
        `  SharedDrawingTakeoffProjectId:  "${projectId}"\n` +
        `  SharedDrawingTakeoffEstimateId: "${estimateId}"`
    );

    return { projectId, estimateId };
  } finally {
    await ctx.dispose();
  }
}
