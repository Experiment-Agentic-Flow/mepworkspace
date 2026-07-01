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

  if (!fs.existsSync(AUTH_FILE)) {
    if (pendingIds.length > 0) {
      console.warn(
        `[global-teardown] Auth file "${AUTH_FILE}" not found — skipping cleanup for ` +
          `${pendingIds.length} pending cost library id(s).`
      );
    } else {
      console.log("[global-teardown] Auth file not found — skipping cleanup scan.");
    }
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

    // 1. Delete pending cost libraries from runtime-ids.json (registered failures)
    console.log(
      `[global-teardown] Deleting ${pendingIds.length} pending cost library id(s)...`
    );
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

    // 2. Scan for leftover automation-created cost libraries (name prefix: "Automation CL Item")
    console.log("[global-teardown] Scanning for leftover automation cost libraries...");
    try {
      const allLibraries = await api.getAllCostLibraries();
      const automationLibraries = allLibraries.filter((lib) =>
        lib.name.startsWith("Automation CL Item")
      );

      if (automationLibraries.length === 0) {
        console.log(
          "[global-teardown] No leftover automation cost libraries found."
        );
      } else {
        console.log(
          `[global-teardown] Found ${automationLibraries.length} leftover automation cost library(ies). Deleting...`
        );
        for (const lib of automationLibraries) {
          await api
            .deleteCostLibrary(lib.id)
            .then(() =>
              console.log(
                `[global-teardown] Deleted leftover automation cost library: ${lib.name} (${lib.id})`
              )
            )
            .catch((e) =>
              console.warn(
                `[global-teardown] Failed to delete leftover library ${lib.id}: ` +
                  `${e instanceof Error ? e.message : String(e)}`
              )
            );
        }
      }
    } catch (e) {
      console.warn(
        `[global-teardown] Failed to scan for leftover cost libraries: ` +
          `${e instanceof Error ? e.message : String(e)}`
      );
    }
  } finally {
    await ctx.dispose();
  }

  console.log("[global-teardown] Cost library cleanup complete.");
}
