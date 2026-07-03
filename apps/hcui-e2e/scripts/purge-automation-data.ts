#!/usr/bin/env node
/*!
 * Copyright (c) Trimble Inc. All rights reserved
 *
 * @file scripts/purge-automation-data.ts
 *
 * On-demand cleanup script.  Purges all automation-created projects and
 * estimates from the target environment without starting a full test run.
 *
 * Usage (from the apps/hcui-e2e directory):
 *   npx ts-node --project tsconfig.json scripts/purge-automation-data.ts
 *   npx nx run hcui-e2e:purge-automation-data
 *
 * Requirements:
 *   • A valid .auth/ProjectOwner.json must exist (run the suite at least once
 *     or call `global-setup.ts` directly to produce it).
 *   • The active environment must be configured in config/app-execution-env.json.
 *
 * What it deletes:
 *   Every estimate/project whose name starts with an automation-reserved prefix
 *   (see src/utils/automation-prefixes.ts for the authoritative list):
 *     - E2E-TakeoffSuite-*
 *     - E2E-SharedGraphicalTakeoff-*
 *     - Playwright E2E test *
 *     - E2E-CreateProject-*
 *
 * Safety:
 *   All deletes are idempotent — a 404 (already deleted) is treated as success
 *   and does NOT cause the script to exit with a non-zero code.  Only genuine
 *   network errors or 5xx responses are logged as failures.
 */

import { request as apiRequest } from "@playwright/test";
import * as fs from "fs";
import * as path from "path";
import { AUTH_FILE } from "../src/auth/constants";
import { extractBearerToken, extractUserId, readTokenExpiry } from "../src/auth/token-helper";
import { Estimates } from "../src/apis/estimates/estimates";
import { Projects } from "../src/apis/projects/projects";
import { purgeAutomationEstimates } from "../src/utils/purge-automation-estimates";

// ── Resolve API base URLs from active env JSON ──────────────────────────────
function resolveApiUrls(): {
  estimatesBase: string;
  projectsBase: string;
} {
  const configDir = path.resolve(process.cwd(), "config");
  const appExecPath = path.resolve(configDir, "app-execution-env.json");

  if (!fs.existsSync(appExecPath)) {
    throw new Error(
      `[purge-automation-data] config/app-execution-env.json not found. ` +
        `Run from the apps/hcui-e2e directory or set PLAYWRIGHT_CONFIG_DIR.`
    );
  }

  const appExec = JSON.parse(fs.readFileSync(appExecPath, "utf-8")) as {
    executionEnvironment?: string;
  };
  const envFile = appExec.executionEnvironment ?? "dev-env.json";
  const envPath = path.resolve(configDir, "environments", envFile);

  if (!fs.existsSync(envPath)) {
    throw new Error(
      `[purge-automation-data] Active env file "${envFile}" not found at ${envPath}.`
    );
  }

  const raw = JSON.parse(fs.readFileSync(envPath, "utf-8")) as Record<
    string,
    unknown
  >;
  const estimatesBase = (
    (raw["EstimatesApiBaseUrl"] as string | undefined) ??
    (raw["BaseUrl"] as string | undefined) ??
    ""
  ).replace(/\/$/, "");
  const projectsBase = (
    (raw["ProjectsApiBaseUrl"] as string | undefined) ??
    (raw["BaseUrl"] as string | undefined) ??
    ""
  ).replace(/\/$/, "");

  if (!estimatesBase) {
    throw new Error(
      `[purge-automation-data] Could not resolve EstimatesApiBaseUrl from ${envFile}.`
    );
  }

  console.log(`[purge-automation-data] Active env: ${envFile}`);
  console.log(`[purge-automation-data] EstimatesApiBaseUrl: ${estimatesBase}`);
  return { estimatesBase, projectsBase };
}

// ── Main ─────────────────────────────────────────────────────────────────────
async function main(): Promise<void> {
  console.log(
    `\n╔══════════════════════════════════════════════════════════╗`
  );
  console.log(
    `║         hcui-e2e — purge automation data                 ║`
  );
  console.log(
    `╚══════════════════════════════════════════════════════════╝\n`
  );

  if (!fs.existsSync(AUTH_FILE)) {
    throw new Error(
      `[purge-automation-data] Auth file "${AUTH_FILE}" not found.\n` +
        `Run the suite once (global-setup runs automatically on ` +
        `"npx playwright test") to generate a valid auth file.`
    );
  }

  // Warn early if the cached token is expired or will expire within 2 minutes.
  // An expired token causes listAllEstimates() to return a 401, which the
  // purge utility would then report as a failure. Re-running the test suite
  // (or npx playwright test --project=EstMep-ProjectOwner with no tests) will
  // trigger global-setup to do a fresh login and refresh the token.
  const TOKEN_WARN_BUFFER_MS = 2 * 60 * 1_000;
  const tokenExpiry = readTokenExpiry(AUTH_FILE);
  if (!tokenExpiry || tokenExpiry.getTime() - Date.now() < TOKEN_WARN_BUFFER_MS) {
    const expiryStr = tokenExpiry ? tokenExpiry.toISOString() : "(unreadable)";
    console.warn(
      `[purge-automation-data] ⚠ Auth token is expired or will expire within ` +
        `2 minutes (expiry: ${expiryStr}).\n` +
        `  listAllEstimates() will return a 401 and the purge will find nothing.\n` +
        `  To refresh: run "npx playwright test" (global-setup performs a fresh ` +
        `login) then re-run this script.`
    );
  }

  const token = extractBearerToken(AUTH_FILE);
  const userId = extractUserId(AUTH_FILE);
  const { estimatesBase, projectsBase } = resolveApiUrls();

  const ctx = await apiRequest.newContext();
  try {
    const estimatesApi = new Estimates(ctx, token, estimatesBase);
    const projectsApi = new Projects(ctx, token, projectsBase);

    const result = await purgeAutomationEstimates(
      estimatesApi,
      projectsApi,
      "[purge-automation-data]"
    );

    console.log(`\n[purge-automation-data] Done.`);
    console.log(`  Deleted: ${result.deleted}`);
    console.log(`  Failed:  ${result.failed}`);

    if (result.failed > 0) {
      console.warn(
        `[purge-automation-data] ${result.failed} delete call(s) failed. ` +
          `See warnings above for details.`
      );
      process.exit(1);
    }
  } finally {
    await ctx.dispose();
  }
}

main().catch((err) => {
  console.error(
    `[purge-automation-data] Fatal error: ` +
      `${err instanceof Error ? err.message : String(err)}`
  );
  process.exit(1);
});
