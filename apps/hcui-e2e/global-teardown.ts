/**
 * @file global-teardown.ts
 *
 * Playwright global teardown — runs ONCE in the main process after all
 * test workers have finished (pass, fail, or interrupted via Playwright's
 * own timeout/--max-failures). This is more reliable than a worker-scoped
 * `finally` block because it executes at the process level and is invoked
 * by Playwright's own exit sequence, not by the individual test workers.
 *
 * Responsibilities
 * ----------------
 * 1. **Shared drawing-bearing estimate cleanup** — deletes the project,
 *    estimate, drawings and scales that were provisioned by
 *    `Drawing.seed.spec.ts` (HON-38503) and identified in the active
 *    environment JSON via:
 *      - `SharedDrawingTakeoffEstimateId`
 *      - `SharedDrawingTakeoffProjectId`
 *
 *    Cleanup order (matches the fixture teardown in `sharedTakeoffEstimate`):
 *      drawings (one by one, with scaleId from each drawing record) →
 *      scales →
 *      delete-all-estimates-for-project →
 *      project
 *
 *    Why here instead of the `sharedDrawingTakeoffEstimate` fixture's
 *    `finally` block?
 *      • A fixture `finally` block is tied to the WORKER process. If a
 *        developer presses Ctrl+C or a CI pipeline job is cancelled, the
 *        Node.js process receives SIGINT/SIGTERM and exits immediately —
 *        the `finally` block is bypassed entirely.
 *      • Playwright's global teardown runs as the main process winds down
 *        its own exit sequence, AFTER workers have been signalled to stop.
 *        It is therefore the last possible synchronous cleanup hook in the
 *        Playwright lifecycle and is the appropriate home for "must-delete"
 *        resource cleanup.
 *
 * 2. **Idempotent / best-effort** — every delete step is wrapped in a
 *    try/catch so a 404 (already deleted) or a network blip on one
 *    resource does not prevent subsequent resources from being cleaned up.
 *    Warnings are logged so the operator can spot orphaned resources at a
 *    glance in the run summary.
 *
 * Limitations
 * -----------
 * • A hard `kill -9` (SIGKILL) / OOM-kill / power cut will still bypass
 *   even this teardown. For those cases the pre-suite stale-data cleanup
 *   in `global-setup.ts` is the backstop (future work: HON-TODO).
 * • This teardown does NOT delete the IDs from the env JSON — they are
 *   source-controlled fields. The next seed run will detect a 404 on the
 *   stale ID and provision a fresh estimate automatically (the seed's
 *   idempotency guard falls through on GET 404).
 *
 * @see global-setup.ts         for credential resolution and auth-state init
 * @see src/fixtures/index.ts   for the `sharedDrawingTakeoffEstimate` fixture
 * @see src/tests/est-mep/Drawing.seed.spec.ts  for the one-time provisioning seed
 */

import { request as apiRequest } from "@playwright/test";
import { AUTH_FILE } from "./src/auth/constants";
import { extractBearerToken, extractUserId } from "./src/auth/token-helper";
import { Estimates } from "./src/apis/estimates/estimates";
import { Drawings } from "./src/apis/drawings/drawings";
import { Projects } from "./src/apis/projects/projects";
import * as fs from "fs";
import * as path from "path";

/**
 * Read the active env JSON directly (bypassing ConfigurationHelper's
 * in-memory cache which was populated before the suite ran). The fixture
 * may have written SharedDrawingTakeoffEstimateId / SharedDrawingTakeoffProjectId
 * into the env JSON DURING the run, so we must read from disk here to get
 * the latest values rather than whatever was cached at global-setup time.
 */
function readActiveEnvIds(): {
  estimateId: string | undefined;
  projectId: string | undefined;
  estimatesApiBaseUrl: string | undefined;
  projectsApiBaseUrl: string | undefined;
  baseUrl: string | undefined;
} {
  const configDir =
    process.env["PLAYWRIGHT_CONFIG_DIR"] ?? path.resolve(process.cwd(), "config");
  const appExecPath = path.resolve(configDir, "app-execution-env.json");

  // Read the active env JSON for API base URLs (always needed).
  let raw: Record<string, unknown> = {};
  if (fs.existsSync(appExecPath)) {
    const appExec = JSON.parse(fs.readFileSync(appExecPath, "utf-8")) as { executionEnvironment?: string };
    const envFile = appExec.executionEnvironment ?? "dev-env.json";
    const envPath = path.resolve(configDir, "environments", envFile);
    if (fs.existsSync(envPath)) {
      raw = JSON.parse(fs.readFileSync(envPath, "utf-8")) as Record<string, unknown>;
    }
  }

  // IDs: prefer the gitignored runtime temp file written by the fixture during
  // this run. It holds the IDs provisioned by provisionDrawingEstimateDirectly,
  // which are never written back to the committed env JSON.
  // Fall back to the env JSON IDs (used when the seed pre-populated them).
  const runtimePath = path.resolve(configDir, "environments", ".runtime-ids.json");
  let runtimeIds: Record<string, unknown> = {};
  if (fs.existsSync(runtimePath)) {
    try {
      runtimeIds = JSON.parse(fs.readFileSync(runtimePath, "utf-8")) as Record<string, unknown>;
      console.log(`[global-teardown] Reading provisioned IDs from runtime temp file: ${runtimePath}`);
    } catch {
      console.warn(`[global-teardown] Could not parse runtime temp file ${runtimePath} — falling back to env JSON IDs.`);
    }
  }

  const estimateId =
    (runtimeIds["SharedDrawingTakeoffEstimateId"] as string | undefined) ||
    (raw["SharedDrawingTakeoffEstimateId"] as string | undefined) ||
    undefined;
  const projectId =
    (runtimeIds["SharedDrawingTakeoffProjectId"] as string | undefined) ||
    (raw["SharedDrawingTakeoffProjectId"] as string | undefined) ||
    undefined;

  return {
    estimateId: estimateId || undefined,
    projectId: projectId || undefined,
    estimatesApiBaseUrl: (raw["EstimatesApiBaseUrl"] as string | undefined) || undefined,
    projectsApiBaseUrl: (raw["ProjectsApiBaseUrl"] as string | undefined) || undefined,
    baseUrl: (raw["BaseUrl"] as string | undefined) || undefined,
  };
}

export default async function globalTeardown(): Promise<void> {
  const { estimateId, projectId, estimatesApiBaseUrl, projectsApiBaseUrl, baseUrl } =
    readActiveEnvIds();

  if (!estimateId && !projectId) {
    console.log(
      `[global-teardown] SharedDrawingTakeoffEstimateId / SharedDrawingTakeoffProjectId ` +
        `are empty in env config — nothing to clean up.`
    );
    return;
  }

  if (!fs.existsSync(AUTH_FILE)) {
    console.warn(
      `[global-teardown] Auth file "${AUTH_FILE}" not found — skipping cleanup.\n` +
        `  estimateId = ${estimateId ?? "(not set)"}\n` +
        `  projectId  = ${projectId ?? "(not set)"}`
    );
    return;
  }

  let token: string;
  let userId: string;
  try {
    token = extractBearerToken(AUTH_FILE);
    userId = extractUserId(AUTH_FILE);
  } catch (e) {
    console.warn(
      `[global-teardown] Could not read bearer token: ` +
        `${e instanceof Error ? e.message : String(e)}. Skipping cleanup.`
    );
    return;
  }

  // Two separate base URLs:
  //   estimatesBase — MEP services (drawings, scales, estimates)
  //   projectsBase  — Trimble Connect (project delete)
  // Using the wrong one for project delete always 404s.
  const estimatesBase = (estimatesApiBaseUrl ?? baseUrl ?? "").replace(/\/$/, "");
  const projectsBase = (projectsApiBaseUrl ?? baseUrl ?? "").replace(/\/$/, "");

  if (!estimatesBase) {
    console.warn(`[global-teardown] No EstimatesApiBaseUrl resolvable — skipping cleanup.`);
    return;
  }

  console.log(
    `[global-teardown] Cleaning up shared drawing estimate:\n` +
      `  estimateId = ${estimateId ?? "(not set)"}\n` +
      `  projectId  = ${projectId ?? "(not set)"}`
  );

  const ctx = await apiRequest.newContext();
  try {
    const estimatesApi = new Estimates(ctx, token, estimatesBase);
    const drawingsApi = new Drawings(ctx, token, estimatesBase, userId);
    const projectsApi = new Projects(ctx, token, projectsBase);

    if (estimateId) {
      let drawings: { id: string; scaleId?: string }[] = [];
      try {
        drawings = await drawingsApi.listDrawingsForEstimate(estimateId);
        console.log(
          `[global-teardown] Found ${drawings.length} drawing(s) on estimate ${estimateId}.`
        );
      } catch (e) {
        console.warn(
          `[global-teardown] listDrawingsForEstimate(${estimateId}) failed: ` +
            `${e instanceof Error ? e.message : String(e)}`
        );
      }
      for (const drawing of drawings) {
        if (drawing.scaleId && drawing.scaleId !== "Not Set") {
          await drawingsApi
            .deleteScale(drawing.scaleId)
            .catch((e) =>
              console.warn(
                `[global-teardown] deleteScale(${drawing.scaleId}) failed: ` +
                  `${e instanceof Error ? e.message : String(e)}`
              )
            );
        }
        await drawingsApi
          .deleteDrawing(drawing.id)
          .catch((e) =>
            console.warn(
              `[global-teardown] deleteDrawing(${drawing.id}) failed: ` +
                `${e instanceof Error ? e.message : String(e)}`
            )
          );
      }
    }

    if (projectId) {
      // deleteAllEstimatesForProject uses MEP services (estimatesBase)
      await estimatesApi
        .deleteAllEstimatesForProject(projectId)
        .catch((e) =>
          console.warn(
            `[global-teardown] deleteAllEstimatesForProject(${projectId}) failed: ` +
              `${e instanceof Error ? e.message : String(e)}`
          )
        );
      // deleteProject uses Trimble Connect (projectsBase) — NOT estimatesBase
      await projectsApi
        .deleteProject(projectId)
        .catch((e) =>
          console.warn(
            `[global-teardown] deleteProject(${projectId}) failed: ` +
              `${e instanceof Error ? e.message : String(e)}`
          )
        );
    }

    console.log(`[global-teardown] Shared drawing estimate cleanup complete.`);
  } finally {
    await ctx.dispose();
  }
}
