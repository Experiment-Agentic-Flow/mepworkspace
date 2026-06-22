/**
 * @file global-setup.ts
 *
 * Phase 2 — Dynamic Environment & Secret Management: entry point.
 *
 * Playwright calls this file ONCE in the main process before spawning any
 * test workers (configured via `globalSetup` in playwright.config.ts).
 * Because workers are isolated Node processes, any in-memory state set here
 * would be lost if we resolved credentials inside a fixture. Instead, this
 * file writes a fully-resolved snapshot to disk (.auth/resolved-config.json)
 * so every worker can read it cheaply without re-contacting Azure.
 *
 * Configuration inputs (evaluated in priority order):
 *   1. config/app-execution-env.json       → selects the target environment file
 *   2. config/environments/<EnvFile>.json  → base URL, user list, credential keys
 *   3. Azure App Configuration             → resolves credential key → actual value
 *   4. Azure Key Vault (via KV references) → resolves secret URI → secret value
 *
 * Required environment variables (set by Merlin Configurator or CI secrets):
 *   AppConfigConnStr (or <ENV>_AppConfigConnStr) — platform App Config connection string
 *   AZURE_CLIENT_ID / AZURE_CLIENT_SECRET / AZURE_TENANT_ID — AAD service principal
 *
 * Output:
 *   .auth/resolved-config.json — gitignored; read by the `envConfig` worker fixture
 *
 * @see src/core/configuration/configuration-helper.ts  credential resolution logic
 * @see src/core/configuration/fixtures.ts              envConfig / getLogin fixtures
 * @see config/app-execution-env.json                   environment selector
 */

import * as fs from "fs";
import * as path from "path";
import { chromium } from "@playwright/test";
import { ConfigurationHelper } from "./src/core/configuration/configuration-helper";
import { RESOLVED_CONFIG_PATH } from "./src/core/configuration/fixtures";
import { AUTH_FILE } from "./src/auth/constants";
import { readTokenExpiry } from "./src/auth/token-helper";
import { loginToSite } from "./src/auth/login-helper";
import { AllEstimatesPage } from "./src/pages/all-estimates.page";

/**
 * Playwright global setup — runs once before the first test in the main process.
 *
 * 1. Loads the environment JSON selected by app-execution-env.json.
 * 2. Resolves credentials via Azure App Configuration + Key Vault chain
 *    (uses AppConfigConnStr + AZURE_CLIENT_ID/SECRET/TENANT_ID env vars set
 *    by Merlin Configurator).
 * 3. Persists the fully-resolved configuration to RESOLVED_CONFIG_PATH so
 *    that each Playwright worker (a separate Node process) can read it
 *    without re-running the Azure lookups.
 */
export default async function globalSetup(): Promise<void> {
  await ConfigurationHelper.resolveCredentials();

  // Validate that every user has fully resolved credentials before caching.
  // If Azure resolution silently failed (warnings logged, no throw), tests would
  // reach the login form with empty credentials and fail with a cryptic browser
  // error rather than a clear automation setup error.
  const config = ConfigurationHelper.environmentConfiguration;
  const unresolved = config.users.userList.filter(
    (login) => !login.userName || !login.password
  );
  if (unresolved.length > 0) {
    const detail = unresolved
      .map(
        (l) =>
          `  "${l.regionIndustryId}": userName=${JSON.stringify(l.userName || "(empty)")}, ` +
          `password=${l.password ? "***" : "(empty)"}`
      )
      .join("\n");
    throw new Error(
      `[global-setup] Credential resolution incomplete for ${unresolved.length} user(s):\n${detail}\n` +
        `Check Azure App Config connectivity and that the credential keys exist with the correct label.`
    );
  }

  const dir = path.dirname(RESOLVED_CONFIG_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  // mode 0o600 = owner read/write only. Prevents group/world reads on Linux CI
  // agents where the default umask (0o644) would expose plaintext credentials
  // to any process sharing the same filesystem.
  fs.writeFileSync(RESOLVED_CONFIG_PATH, JSON.stringify(config, null, 2), {
    encoding: "utf-8",
    mode: 0o600,
  });
  console.log(`[global-setup] Wrote resolved config to "${RESOLVED_CONFIG_PATH}".`);
  await ensureAuthState();
}

const TOKEN_EXPIRY_BUFFER_MS = 5 * 60 * 1_000;

/**
 * Performs a headless Cognito login and persists the resulting storageState
 * to AUTH_FILE if the cached session is missing or within the expiry buffer.
 * Skipped when PLAYWRIGHT_FORCE_REAUTH is not set and the cached token is
 * still valid — avoids an unnecessary browser round-trip on every run.
 */
async function ensureAuthState(): Promise<void> {
  const FORCE_REAUTH = process.env["PLAYWRIGHT_FORCE_REAUTH"] === "1";

  let needsLogin = FORCE_REAUTH;
  if (!needsLogin) {
    if (!fs.existsSync(AUTH_FILE)) {
      needsLogin = true;
    } else {
      const tokenExpiry = readTokenExpiry(AUTH_FILE);
      if (!tokenExpiry || tokenExpiry.getTime() - Date.now() < TOKEN_EXPIRY_BUFFER_MS) {
        console.log(
          tokenExpiry
            ? `[global-setup] Cached token expires at ${tokenExpiry.toISOString()} (within buffer) — performing fresh login.`
            : "[global-setup] Could not read token expiry — performing fresh login."
        );
        needsLogin = true;
      } else {
        console.log(`[global-setup] Reusing cached auth state (token valid until ${tokenExpiry.toISOString()}).`);
      }
    }
  } else {
    console.log("[global-setup] PLAYWRIGHT_FORCE_REAUTH=1 — performing fresh login.");
  }

  if (!needsLogin) return;

  const config = ConfigurationHelper.environmentConfiguration;
  const login = config.users.userList.find((l) => l.regionIndustryId === "ProjectOwner");
  if (!login) {
    throw new Error("[global-setup] No login found for \"ProjectOwner\" in the active environment.");
  }

  console.log("[global-setup] Performing fresh login (always headless)...");
  const browser = await chromium.launch({ headless: true });
  try {
    const context = await browser.newContext({ baseURL: config.baseUrl });
    const page = await context.newPage();
    await loginToSite(page, login, config.baseUrl, config.automationLogin ?? true);

    // After login the app navigates to All Estimates on its own — do not
    // redirect manually. Just wait for the bootstrap gate to confirm it has landed.
    const allEstimatesPage = new AllEstimatesPage(page);
    await allEstimatesPage.waitForBootstrap();

    // Wait for Angular to finish all background API calls and write any
    // resulting state to localStorage before capturing the session.
    await page.waitForLoadState('networkidle', { timeout: 60_000 });

    const authDir = path.dirname(AUTH_FILE);
    if (!fs.existsSync(authDir)) fs.mkdirSync(authDir, { recursive: true });
    await context.storageState({ path: AUTH_FILE });
    // Restrict permissions to owner read/write only (0o600).
    // Playwright's storageState() does not accept a mode option, so the file
    // would otherwise be created with the process umask (potentially 0o644 on
    // Linux CI, making the session token world-readable).
    fs.chmodSync(AUTH_FILE, 0o600);
    console.log(`[global-setup] Saved auth state to "${AUTH_FILE}".`);
  } finally {
    await browser.close();
  }
}
