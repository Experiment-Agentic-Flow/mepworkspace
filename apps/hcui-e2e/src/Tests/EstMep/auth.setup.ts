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
import * as path from "path";
import { test as setup } from "../../Core/Configuration/fixtures";
import { loginToSite } from "../../Auth/login-helper";

/**
 * Absolute path to the saved Cognito session file.
 * Using path.resolve ensures the path is correct regardless of the working
 * directory the test runner is invoked from (e.g. VS Code test explorer vs CLI).
 */
const AUTH_FILE = path.resolve(process.cwd(), ".auth", "ProjectOwner.json");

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
 * Reads the storageState file and returns the access token expiry Date, or
 * null if it cannot be determined (missing file, bad JSON, no expiry field).
 */
function readTokenExpiry(filePath: string): Date | null {
  try {
    const raw = JSON.parse(fs.readFileSync(filePath, "utf-8")) as {
      origins?: Array<{ localStorage?: Array<{ name: string; value: string }> }>;
    };
    for (const origin of raw.origins ?? []) {
      const entry = (origin.localStorage ?? []).find(
        (item) => item.name === "mepauthenticate"
      );
      if (!entry?.value) continue;
      const authState = JSON.parse(entry.value) as {
        token?: { expires?: string };
      };
      const expires = authState?.token?.expires;
      if (expires) return new Date(expires);
    }
  } catch {
    // Ignore — caller will treat as expired
  }
  return null;
}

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
  // Skip login entirely if a fresh session is already cached on disk.
  if (!FORCE_REAUTH && isAuthFileFresh(AUTH_FILE, maxAgeHours())) {
    return;
  }

  if (FORCE_REAUTH) {
    console.log("[auth.setup] PLAYWRIGHT_FORCE_REAUTH=1 — performing fresh login.");
  } else {
    console.log("[auth.setup] No fresh auth state found — performing login.");
  }

  // Credentials are already resolved by global-setup.ts (Azure App Config + Key Vault).
  const login = getLogin("ProjectOwner");
  await loginToSite(page, login, envConfig.baseUrl, envConfig.automationLogin ?? true);

  // Persist cookies + localStorage so EstMep workers can reuse this session.
  await page.context().storageState({ path: AUTH_FILE });
  console.log(`[auth.setup] Saved auth state to "${AUTH_FILE}".`);
});
