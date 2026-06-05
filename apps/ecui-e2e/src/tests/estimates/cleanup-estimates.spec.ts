/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

/**
 * @file cleanup-estimates.spec.ts
 *
 * On-demand cleanup spec that deletes all automation-created estimates whose
 * names match the pattern used by create-estimate.spec.ts:
 *
 *   "Estimate <13-digit-Unix-timestamp>"  →  /^Estimate \d{13}$/
 *
 * When to run
 * -----------
 * Run this spec manually after any interrupted test session that left orphaned
 * estimates behind:
 *
 *   npx playwright test src/tests/estimates/cleanup-estimates.spec.ts \
 *     --project="Estimates-ProjectOwner"
 *
 * Auto-cleanup
 * ------------
 * `create-estimate.spec.ts` also calls `deleteLeftoverEstimates()` from its own
 * test body (after login) so every run starts with a clean slate — no need to
 * run this spec manually before each test session.
 *
 * Implementation notes
 * --------------------
 * - Logs in via browser to obtain the bearer token (no saved auth file required
 *   for the Estimates project).
 * - Deletes estimates concurrently in batches of 5 to stay within API rate limits.
 * - Individual delete failures are logged but non-fatal; the final assertion
 *   surfaces any remaining leftovers as a soft failure.
 */

import { test, expect } from "../../core/configuration/fixtures";
import { loginToSite } from "../../auth/login-helper";
import { Estimates } from "../../apis/estimates/estimates";
import {
  AUTOMATION_ESTIMATE_NAME_RE,
  extractTokenFromPage,
  deleteLeftoverEstimates,
} from "./estimates-cleanup.helper";

test.setTimeout(120_000);

test.describe("Estimates cleanup", () => {
  test("delete all leftover automation estimates", async ({
    page,
    request,
    getLogin,
    envConfig,
  }) => {
    // 1. Login to obtain a valid bearer token (no saved auth file needed).
    const login = getLogin("ProjectOwner");
    await loginToSite(page, login, envConfig.baseUrl, envConfig.automationLogin ?? true);
    await page.locator("#content").waitFor({ state: "visible", timeout: 30_000 });

    // 2. Extract token from the browser session.
    const token = await extractTokenFromPage(page);
    expect(token, "Bearer token must be present after login").toBeTruthy();

    // 3. Build the API client and run cleanup.
    const apiBaseUrl = envConfig.platformServicesApiBaseUrl ?? envConfig.baseUrl;
    const api = new Estimates(request, token, apiBaseUrl);
    const deleted = await deleteLeftoverEstimates(api);

    console.log(`[cleanup] Done — deleted ${deleted} estimate(s).`);

    // Verify the environment is clean after the run.
    const remaining = (await api.listEstimates()).filter(
      (e) => typeof e.name === "string" && AUTOMATION_ESTIMATE_NAME_RE.test(e.name)
    );
    expect
      .soft(remaining.length, `${remaining.length} automation estimate(s) still remain after cleanup`)
      .toBe(0);
  });
});
