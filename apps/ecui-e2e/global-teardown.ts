/**
 * @file global-teardown.ts
 *
 * Playwright global teardown — runs ONCE in the main process after all test
 * workers finish. Deletes cost libraries registered in
 * `config/environments/.runtime-ids.json` when per-test afterEach cleanup
 * failed or the suite was interrupted (SIGINT bypasses worker finally blocks).
 *
 * @see src/utils/save-runtime-ids.ts
 * @see src/tests/libraries/create-new-cost-library.spec.ts
 */

import { request as apiRequest } from "@playwright/test";
import * as fs from "fs";
import * as path from "path";
import { AUTH_FILE } from "./src/auth/constants";
import { extractBearerToken } from "./src/auth/token-helper";
import { CostLibraries } from "./src/apis/cost-libraries/cost-libraries";
import { readPendingCostLibraryCleanupIds } from "./src/utils/save-runtime-ids";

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
  const pendingIds = readPendingCostLibraryCleanupIds();
  if (pendingIds.length === 0) {
    console.log("[global-teardown] No pending cost library cleanup ids — nothing to do.");
    return;
  }

  if (!fs.existsSync(AUTH_FILE)) {
    console.warn(
      `[global-teardown] Auth file "${AUTH_FILE}" not found — skipping cleanup for ` +
        `${pendingIds.length} pending cost library id(s).`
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

  console.log(
    `[global-teardown] Deleting ${pendingIds.length} pending cost library id(s)...`
  );

  const ctx = await apiRequest.newContext();
  try {
    const api = new CostLibraries(ctx, token, apiBaseUrl);
    for (const id of pendingIds) {
      await api
        .deleteCostLibrary(id)
        .then(() =>
          console.log(`[global-teardown] Deleted pending cost library ${id}.`)
        )
        .catch((e) =>
          console.warn(
            `[global-teardown] deleteCostLibrary(${id}) failed: ` +
              `${e instanceof Error ? e.message : String(e)}`
          )
        );
    }
  } finally {
    await ctx.dispose();
  }

  console.log("[global-teardown] Pending cost library cleanup complete.");
}
