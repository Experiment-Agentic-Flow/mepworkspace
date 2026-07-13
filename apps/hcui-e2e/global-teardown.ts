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
 * 1. **Shared drawing-bearing estimate cleanup (defensive fallback)** —
 *    deletes the project, estimate, drawings, and scales that were
 *    provisioned during the run. Under normal execution the
 *    `sharedDrawingTakeoffEstimate` worker-fixture performs this cleanup
 *    at the end of its own suite and deletes `.runtime-ids.json` as a
 *    clean-environment signal. This Phase-1 block therefore acts as a
 *    last-resort safety net for force-cancelled jobs or catastrophic
 *    worker timeouts where the fixture's `finally` block did not run.
 *
 *    **Skip condition**: if `.runtime-ids.json` does not exist (the
 *    fixture already cleaned up), Phase 1 is a no-op — no API calls are
 *    made and the expensive delete loop is skipped entirely.
 *
 *    Cleanup order:
 *      scales → drawings → delete-all-estimates-for-project → project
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
import { purgeAutomationEstimates } from "./src/utils/purge-automation-estimates";
import { clearRuntimeIdsFile } from "./src/utils/save-env-ids";
import * as fs from "fs";
import * as path from "path";

/**
 * Read the active env JSON directly (bypassing ConfigurationHelper's
 * in-memory cache which was populated before the suite ran). The fixture
 * may have written SharedDrawingTakeoffEstimateId / SharedDrawingTakeoffProjectId
 * into the runtime-ids file DURING the run, so we must read from disk here to get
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

  // IDs: ONLY read from the gitignored runtime temp file written by the
  // fixture during this run. The env JSON fields (SharedDrawingTakeoff*)
  // are legacy seed values; using them as a teardown source would cause
  // spurious 404-laden delete attempts when the fixture's post-suite hook
  // already cleaned those resources up.
  //
  // If the file does not exist it means the fixture's own post-suite
  // teardown already ran successfully and cleared it — return undefined
  // IDs so globalTeardown's Phase-1 block is skipped entirely.
  const runtimePath = path.resolve(configDir, "environments", ".runtime-ids.json");
  if (!fs.existsSync(runtimePath)) {
    console.log(
      `[global-teardown] Runtime IDs file absent (${runtimePath}) — ` +
        `post-suite fixture cleanup already ran. Phase 1 will be skipped.`
    );
    return {
      estimateId: undefined,
      projectId: undefined,
      estimatesApiBaseUrl: (raw["EstimatesApiBaseUrl"] as string | undefined) || undefined,
      projectsApiBaseUrl: (raw["ProjectsApiBaseUrl"] as string | undefined) || undefined,
      baseUrl: (raw["BaseUrl"] as string | undefined) || undefined,
    };
  }

  let runtimeIds: Record<string, unknown> = {};
  try {
    runtimeIds = JSON.parse(fs.readFileSync(runtimePath, "utf-8")) as Record<string, unknown>;
    console.log(`[global-teardown] Reading provisioned IDs from runtime temp file: ${runtimePath}`);
  } catch {
    console.warn(
      `[global-teardown] Could not parse runtime temp file ${runtimePath} — Phase 1 will be skipped.`
    );
  }

  const estimateId = (runtimeIds["SharedDrawingTakeoffEstimateId"] as string | undefined) || undefined;
  const projectId = (runtimeIds["SharedDrawingTakeoffProjectId"] as string | undefined) || undefined;

  return {
    estimateId,
    projectId,
    estimatesApiBaseUrl: (raw["EstimatesApiBaseUrl"] as string | undefined) || undefined,
    projectsApiBaseUrl: (raw["ProjectsApiBaseUrl"] as string | undefined) || undefined,
    baseUrl: (raw["BaseUrl"] as string | undefined) || undefined,
  };
}

export default async function globalTeardown(): Promise<void> {
  if (!fs.existsSync(AUTH_FILE)) {
    console.warn(
      `[global-teardown] Auth file "${AUTH_FILE}" not found — skipping cleanup.`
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

  const { estimateId, projectId, estimatesApiBaseUrl, projectsApiBaseUrl, baseUrl } =
    readActiveEnvIds();

  const estimatesBase = (estimatesApiBaseUrl ?? baseUrl ?? "").replace(/\/$/, "");
  const projectsBase = (projectsApiBaseUrl ?? baseUrl ?? "").replace(/\/$/, "");

  if (!estimatesBase) {
    console.warn(`[global-teardown] No EstimatesApiBaseUrl resolvable — skipping cleanup.`);
    return;
  }

  const ctx = await apiRequest.newContext();
  try {
    const estimatesApi = new Estimates(ctx, token, estimatesBase);
    const drawingsApi = new Drawings(ctx, token, estimatesBase, userId);
    const projectsApi = new Projects(ctx, token, projectsBase);

    // ── Phase 1: Drawing-specific teardown (defensive fallback) ──────────
    // This block only runs when `.runtime-ids.json` still exists, meaning the
    // `sharedDrawingTakeoffEstimate` fixture's post-suite hook was bypassed
    // (Ctrl+C / CI job cancellation / worker SIGKILL). In a clean run, the
    // fixture deletes the runtime file itself and `readActiveEnvIds` returns
    // undefined IDs above, so this block is reached as a no-op.
    if (estimateId || projectId) {
      console.log(
        `[global-teardown] Phase 1 (fallback) — shared drawing estimate cleanup:\n` +
          `  estimateId = ${estimateId ?? "(not set)"}\n` +
          `  projectId  = ${projectId ?? "(not set)"}`
      );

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
        await estimatesApi
          .deleteAllEstimatesForProject(projectId)
          .catch((e) =>
            console.warn(
              `[global-teardown] deleteAllEstimatesForProject(${projectId}) failed: ` +
                `${e instanceof Error ? e.message : String(e)}`
            )
          );
        await projectsApi
          .deleteProject(projectId)
          .catch((e) =>
            console.warn(
              `[global-teardown] deleteProject(${projectId}) failed: ` +
                `${e instanceof Error ? e.message : String(e)}`
            )
          );
      }

      console.log(`[global-teardown] Phase 1 complete.`);
      // Clear the runtime file now that we've handled the fallback cleanup —
      // prevents global-setup from also attempting to delete these resources.
      clearRuntimeIdsFile();
    } else {
      console.log(`[global-teardown] Phase 1 — no shared drawing estimate IDs found; skipping.`);
    }

    // ── Phase 2: Full automation prefix sweep ─────────────────────────────
    // Sweeps ALL estimates visible to the automation user and deletes any
    // whose name matches an automation-reserved prefix. This is the catch-all
    // that handles:
    //   • sharedTakeoffEstimate whose fixture finally-block was skipped
    //     (worker force-killed between test retries)
    //   • create-estimate.spec.ts / create-project.spec.ts estimates whose
    //     afterEach hook ran but the delete call failed (e.g. expired token)
    //   • Any additional E2E-SharedGraphicalTakeoff-* estimates that the
    //     drawing fixture left behind
    // Already-deleted resources return 404, which is caught and ignored.
    console.log(`[global-teardown] Phase 2 — full automation prefix sweep…`);
    await purgeAutomationEstimates(estimatesApi, projectsApi, "[global-teardown]");
    console.log(`[global-teardown] Phase 2 complete.`);
  } finally {
    await ctx.dispose();
  }
}
