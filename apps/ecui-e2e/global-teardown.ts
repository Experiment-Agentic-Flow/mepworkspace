/**
 * @file global-teardown.ts
 *
 * Playwright global teardown — runs ONCE in the main process after all test
 * workers finish. Deletes resources by their registered IDs from
 * `config/environments/.runtime-ids.json`.
 *
 * Cleanup order:
 *   1. Estimates — IDs registered via `registerPendingEstimateCleanup()`
 *   2. Cost libraries — IDs registered via `registerPendingCostLibraryCleanup()`
 *
 * Why here instead of per-test afterEach?
 *   • A fixture `finally` block is tied to the WORKER process. If a
 *     developer presses Ctrl+C or a CI pipeline job is cancelled, the
 *     Node.js process receives SIGINT/SIGTERM and exits immediately —
 *     the `finally` block is bypassed entirely.
 *   • Playwright's global teardown runs as the main process winds down
 *     its own exit sequence, AFTER workers have been signalled to stop.
 *     It is therefore the last possible synchronous cleanup hook in the
 *     Playwright lifecycle and is the appropriate home for "must-delete"
 *     resource cleanup.
 *
 * @see src/utils/save-runtime-ids.ts
 * @see src/tests/libraries/create-new-cost-library.spec.ts
 * @see src/tests/estimates/create-estimate.spec.ts
 */

import { request as apiRequest } from "@playwright/test";
import * as fs from "fs";
import * as path from "path";
import { AUTH_FILE } from "./src/auth/constants";
import { extractBearerToken } from "./src/auth/token-helper";
import { CostLibraries } from "./src/apis/cost-libraries/cost-libraries";
import { Estimates } from "./src/apis/estimates/estimates";
import {
  readPendingCostLibraryCleanupIds,
  readPendingEstimateCleanupIds,
} from "./src/utils/save-runtime-ids";

const ALLOWED_API_HOSTS =
  /\.stage\.|\.stg\.|\b\.dev\.|\btest\.|localhost|\b(dev|stg|staging|test)-[^.]+\.trimbleplatform\.ninja$/i;

function readApiBaseUrl(): string | undefined {
  const configDir =
    process.env["PLAYWRIGHT_CONFIG_DIR"] ?? path.resolve(process.cwd(), "config");
  const appExecPath = path.resolve(configDir, "app-execution-env.json");

  if (!fs.existsSync(appExecPath)) {
    return undefined;
  }

  const appExec = JSON.parse(fs.readFileSync(appExecPath, "utf-8")) as {
    executionEnvironment?: string;
  };
  const envFile = appExec.executionEnvironment ?? "devEnv.json";
  const envPath = path.resolve(configDir, "environments", envFile);
  if (!fs.existsSync(envPath)) {
    return undefined;
  }

  const raw = JSON.parse(fs.readFileSync(envPath, "utf-8")) as {
    PlatformServicesApiBaseUrl?: string;
    BaseUrl?: string;
  };
  return raw.PlatformServicesApiBaseUrl ?? raw.BaseUrl;
}

export default async function globalTeardown(): Promise<void> {
  const pendingEstimateIds = readPendingEstimateCleanupIds();
  const pendingCostLibraryIds = readPendingCostLibraryCleanupIds();

  if (pendingEstimateIds.length === 0 && pendingCostLibraryIds.length === 0) {
    console.log("[global-teardown] No pending resource IDs to clean up.");
    return;
  }

  console.log(
    `[global-teardown] Pending cleanup: ${pendingEstimateIds.length} estimate(s), ` +
      `${pendingCostLibraryIds.length} cost library(ies).`
  );

  if (!fs.existsSync(AUTH_FILE)) {
    console.warn(
      `[global-teardown] Auth file "${AUTH_FILE}" not found — skipping cleanup.`
    );
    return;
  }

  const apiBaseUrl = readApiBaseUrl()?.replace(/\/$/, "");
  if (!apiBaseUrl) {
    console.warn("[global-teardown] Could not resolve PlatformServicesApiBaseUrl — skipping cleanup.");
    return;
  }

  const hostname = new URL(apiBaseUrl).hostname;
  if (!ALLOWED_API_HOSTS.test(hostname)) {
    console.warn(
      `[global-teardown] Hostname "${hostname}" is not a recognised non-production host — skipping cleanup.`
    );
    return;
  }

  let token: string;
  try {
    token = extractBearerToken(AUTH_FILE);
  } catch (e) {
    console.warn(
      `[global-teardown] Could not read bearer token: ` +
        `${e instanceof Error ? e.message : String(e)}. Skipping cleanup.`
    );
    return;
  }

  const ctx = await apiRequest.newContext();
  try {
    // ── 1. Estimates cleanup ───────────────────────────────────────────────
    if (pendingEstimateIds.length > 0) {
      const estimatesApi = new Estimates(ctx, token, apiBaseUrl);
      console.log(
        `[global-teardown] Deleting ${pendingEstimateIds.length} pending estimate(s)...`
      );
      for (const id of pendingEstimateIds) {
        await estimatesApi
          .deleteEstimate(id)
          .then(() =>
            console.log(`[global-teardown] Deleted estimate ${id}.`)
          )
          .catch((e) =>
            console.warn(
              `[global-teardown] deleteEstimate(${id}) failed: ` +
                `${e instanceof Error ? e.message : String(e)}`
            )
          );
      }
    }

    // ── 2. Cost libraries cleanup ──────────────────────────────────────────
    if (pendingCostLibraryIds.length > 0) {
      const costLibrariesApi = new CostLibraries(ctx, token, apiBaseUrl);
      console.log(
        `[global-teardown] Deleting ${pendingCostLibraryIds.length} pending cost library(ies)...`
      );
      for (const id of pendingCostLibraryIds) {
        await costLibrariesApi
          .deleteCostLibrary(id)
          .then(() =>
            console.log(`[global-teardown] Deleted cost library ${id}.`)
          )
          .catch((e) =>
            console.warn(
              `[global-teardown] deleteCostLibrary(${id}) failed: ` +
                `${e instanceof Error ? e.message : String(e)}`
            )
          );
      }
    }
  } finally {
    await ctx.dispose();
  }

  console.log("[global-teardown] Cleanup complete.");
}
