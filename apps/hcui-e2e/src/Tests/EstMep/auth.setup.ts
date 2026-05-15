/**
 * @deprecated — THIS FILE IS DEAD CODE. It is never executed.
 *
 * `auth.setup.ts` was originally the `EstMep-setup` Playwright project that ran
 * as a setup dependency before `EstMep-ProjectOwner` specs. That architecture has
 * been replaced: authentication is now handled entirely in `global-setup.ts`, which
 * Playwright invokes once in the main process before spawning any workers.
 *
 * What supersedes it:
 *   global-setup.ts → ensureAuthState() — performs the same headless login,
 *   freshness check (readTokenExpiry), and storageState write to
 *   .auth/ProjectOwner.json before any test worker starts.
 *
 * testMatch note:
 *   The `EstMep-ProjectOwner` project uses `testMatch: /EstMep[\/].*\.spec\.ts/`
 *   which does NOT match `auth.setup.ts` (no `.spec.` segment). This file is
 *   therefore never picked up or run by Playwright.
 *
 * To permanently remove this file:
 *   git rm src/Tests/EstMep/auth.setup.ts
 */

/**
 * @file auth.setup.ts
 *
 * EstMep authentication setup — part of Playwright's "setup project" pattern.
 *
 * This file is NOT a regular test. It is matched exclusively by the
 * `EstMep-setup` project in playwright.config.ts and runs as a dependency
 * step before any `EstMep-ProjectOwner` spec files execute.
 *
 * What it does:
 *   1. Checks whether a fresh Cognito session already exists on disk
 *      (.auth/ProjectOwner.json). If it does, the login is skipped entirely,
 *      saving ~10–20 s per run.
 *   2. If no fresh session exists, it performs a full Cognito login using
 *      credentials resolved by Phase 2 (Azure App Config + Key Vault via the
 *      `getLogin` fixture).
 *   3. Saves the resulting browser storage state (cookies + localStorage) to
 *      .auth/ProjectOwner.json so that all parallel EstMep workers can reuse
 *      the same session without logging in again.
 *
 * Session caching behaviour:
 *   - Default max age: 4 hours (Cognito tokens typically last several hours).
 *   - Override max age:  set PLAYWRIGHT_AUTH_MAX_AGE_HOURS=<number> env var.
 *   - Force fresh login: set PLAYWRIGHT_FORCE_REAUTH=1 env var (useful in CI
 *     when a token may have been invalidated mid-pipeline).
 *
 * Freshness caveat:
 *   The session age is based on the auth file's last-modified timestamp, NOT
 *   the actual Cognito token expiry. A re-deployment or forced logout can
 *   invalidate the session while the file still appears fresh. Always set
 *   PLAYWRIGHT_FORCE_REAUTH=1 in CI pipelines to guarantee a clean session.
 *
 * The .auth/ folder is gitignored — session files are never committed.
 *
 * @see playwright.config.ts          EstMep-setup / EstMep-ProjectOwner projects
 * @see src/Auth/login-helper.ts      Cognito login flow
 * @see src/Core/Configuration/fixtures.ts  getLogin / envConfig fixtures
 */

import * as fs from "fs";
import { test as setup } from "../../Core/Configuration/fixtures";
import { loginToSite } from "../../Auth/login-helper";
import { AUTH_FILE } from "../../Auth/constants";
import { readTokenExpiry } from "../../Auth/token-helper";
import { AllEstimatesPage } from "../../Pages/all-estimates.page";

/**
 * Minimal shape of a Playwright storageState JSON file.
 * Defined here so the reuse-branch code is fully typed without `as any`.
 * Matches the subset of fields that `page.context().addCookies()` and
 * `page.addInitScript()` actually consume.
 */
interface StorageStateFile {
  cookies?: Array<{
    name: string;
    value: string;
    domain: string;
    path: string;
    expires?: number;
    httpOnly?: boolean;
    secure?: boolean;
    sameSite?: 'Strict' | 'Lax' | 'None';
  }>;
  origins?: Array<{
    origin: string;
    localStorage?: Array<{ name: string; value: string }>;
  }>;
}

/**
 * Default maximum age (in hours) before a cached session is considered stale.
 * Cognito tokens typically last several hours; 4 h is a safe conservative default.
 */
const DEFAULT_MAX_AGE_HOURS = 4;

/** When true, bypasses the freshness check and always performs a full login. */
const FORCE_REAUTH = process.env.PLAYWRIGHT_FORCE_REAUTH === "1";

/** Returns the configured max session age, falling back to the default if the env var is invalid. */
function maxAgeHours(): number {
  const raw = process.env.PLAYWRIGHT_AUTH_MAX_AGE_HOURS;
  if (!raw) return DEFAULT_MAX_AGE_HOURS;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? n : DEFAULT_MAX_AGE_HOURS;
}

/**
 * How many milliseconds before the token's stated expiry to treat it as stale.
 * A 5-minute buffer avoids race conditions where the token expires mid-test.
 */
const TOKEN_EXPIRY_BUFFER_MS = 5 * 60 * 1_000;

/**
 * Returns true if the auth file exists, was last modified within `maxHours`,
 * AND the JWT access token it contains has not expired (with a 5-minute buffer).
 */
function isAuthFileFresh(filePath: string, maxHours: number): boolean {
  if (!fs.existsSync(filePath)) return false;

  const ageHours = (Date.now() - fs.statSync(filePath).mtimeMs) / 3_600_000;
  if (ageHours >= maxHours) return false;

  // Secondary check: verify the actual JWT has not expired.
  const tokenExpiry = readTokenExpiry(filePath);
  if (!tokenExpiry) {
    console.warn(
      "[auth.setup] Could not read token expiry from storageState — performing fresh login."
    );
    return false;
  }
  if (tokenExpiry.getTime() - Date.now() < TOKEN_EXPIRY_BUFFER_MS) {
    console.log(
      `[auth.setup] Cached token expires at ${tokenExpiry.toISOString()} (within buffer) — performing fresh login.`
    );
    return false;
  }

  console.log(
    `[auth.setup] Reusing cached auth state at "${filePath}" ` +
      `(age: ${ageHours.toFixed(2)}h, token valid until ${tokenExpiry.toISOString()}).`
  );
  return true;
}

setup("authenticate ProjectOwner", async ({ page, getLogin, envConfig }) => {
  const isFresh = !FORCE_REAUTH && isAuthFileFresh(AUTH_FILE, maxAgeHours());

  if (isFresh) {
    // Restore existing cookies + localStorage into this browser context so we can
    // navigate as the authenticated user without performing a full re-login.
    const saved = JSON.parse(fs.readFileSync(AUTH_FILE, 'utf-8')) as StorageStateFile;
    if (saved.cookies?.length) {
      await page.context().addCookies(saved.cookies);
    }
    // Inject localStorage via an init script so the values are present before
    // Angular bootstraps on the first navigation.
    for (const origin of saved.origins ?? []) {
      for (const item of origin.localStorage ?? []) {
        await page.addInitScript(
          ({ name, value }: { name: string; value: string }) => {
            localStorage.setItem(name, value);
          },
          item
        );
      }
    }
  } else {
    if (FORCE_REAUTH) {
      console.log("[auth.setup] PLAYWRIGHT_FORCE_REAUTH=1 — performing fresh login.");
    } else {
      console.log("[auth.setup] No fresh auth state found — performing login.");
    }
    // Credentials are already resolved by global-setup.ts (Azure App Config + Key Vault).
    const login = getLogin("ProjectOwner");
    await loginToSite(page, login, envConfig.baseUrl, envConfig.automationLogin ?? true);
  }

  // Navigate to All Estimates and wait for the data grid to fully load.
  // This keeps the auth window open until the session is fully populated —
  // Angular will initialise user preferences (including WBS category state)
  // and write them to localStorage before the auth state is saved.
  // EstMep-ProjectOwner tests then start with this warmed-up state.
  console.log("[auth.setup] Navigating to All Estimates to warm up session state...");
  const allEstimatesPage = new AllEstimatesPage(page);

  // goto() waits for the estimateinfo/allEstimates 200 response via Promise.all.
  // If the session is expired the app redirects to a login page and that response
  // never arrives — goto() times out. Catch that timeout and surface a clear
  // "session expired" message rather than an opaque Playwright TimeoutError.
  try {
    await allEstimatesPage.goto();
  } catch (navError) {
    const currentUrl = page.url();
    if (!currentUrl.startsWith(envConfig.baseUrl)) {
      throw new Error(
        `[auth.setup] Navigation failed — page landed on "${currentUrl}" ` +
          `instead of "${envConfig.baseUrl}". ` +
          `The cached session was likely invalidated server-side. ` +
          `Delete .auth/ProjectOwner.json or set PLAYWRIGHT_FORCE_REAUTH=1 and re-run.`
      );
    }
    throw navError;
  }

  await allEstimatesPage.waitForGrid();

  // Post-load health-check: even if goto() and waitForGrid() both succeeded,
  // confirm we are still on the app and were not silently redirected mid-load.
  const landedUrl = page.url();
  if (!landedUrl.startsWith(envConfig.baseUrl)) {
    throw new Error(
      `[auth.setup] Health-check failed after grid load — page URL is ` +
        `"${landedUrl}" (expected to start with "${envConfig.baseUrl}"). ` +
        `The session may have been invalidated. ` +
        `Set PLAYWRIGHT_FORCE_REAUTH=1 or delete .auth/ProjectOwner.json and re-run.`
    );
  }

  console.log("[auth.setup] All Estimates grid loaded — session is warm.");

  // Persist the enriched cookies + localStorage so EstMep workers can reuse it.
  await page.context().storageState({ path: AUTH_FILE });
  console.log(`[auth.setup] Saved auth state to "${AUTH_FILE}".`);
});
