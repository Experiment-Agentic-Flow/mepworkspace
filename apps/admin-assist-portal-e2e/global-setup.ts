/**
 * @file global-setup.ts
 *
 * Playwright global setup — runs once in the main process before spawning any
 * test workers (configured via `globalSetup` in playwright.config.ts).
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
 * @see src/Core/Configuration/configuration-helper.ts  credential resolution logic
 * @see src/Core/Configuration/fixtures.ts              envConfig / getLogin fixtures
 * @see config/app-execution-env.json                   environment selector
 */

import * as fs from "fs";
import * as path from "path";
import { chromium } from "@playwright/test";
import { ConfigurationHelper } from "./src/Core/Configuration/configuration-helper";
import { RESOLVED_CONFIG_PATH } from "./src/Core/Configuration/fixtures";
import { AUTH_FILE } from "./src/Auth/constants";
import { readTokenExpiry } from "./src/Auth/token-helper";
import { loginToSite } from "./src/Auth/login-helper";

/**
 * Playwright global setup — runs once before the first test in the main process.
 *
 * 1. Loads the environment JSON selected by app-execution-env.json.
 * 2. Resolves credentials via Azure App Configuration + Key Vault chain.
 * 3. Persists the fully-resolved configuration to RESOLVED_CONFIG_PATH.
 */
export default async function globalSetup(): Promise<void> {
  await ConfigurationHelper.resolveCredentials();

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
  fs.writeFileSync(RESOLVED_CONFIG_PATH, JSON.stringify(config, null, 2), {
    encoding: "utf-8",
    mode: 0o600,
  });
  console.log(`[global-setup] Wrote resolved config to "${RESOLVED_CONFIG_PATH}".`);

  await ensureAuthState();
}

const TOKEN_EXPIRY_BUFFER_MS = 5 * 60 * 1_000;

async function ensureAuthState(): Promise<void> {
  const FORCE_REAUTH = process.env['PLAYWRIGHT_FORCE_REAUTH'] === '1';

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
            : '[global-setup] Could not read token expiry — performing fresh login.'
        );
        needsLogin = true;
      } else {
        console.log(`[global-setup] Reusing cached auth state (token valid until ${tokenExpiry.toISOString()}).`);
      }
    }
  } else {
    console.log('[global-setup] PLAYWRIGHT_FORCE_REAUTH=1 — performing fresh login.');
  }

  if (!needsLogin) return;

  const config = ConfigurationHelper.environmentConfiguration;
  const login = config.users.userList.find((l) => l.regionIndustryId === 'AdminUser');
  if (!login) throw new Error('[global-setup] No login found for "AdminUser" in the active environment.');

  console.log('[global-setup] Performing fresh login (always headless)...');
  const browser = await chromium.launch({ headless: true });
  try {
    const context = await browser.newContext({ baseURL: config.baseUrl });
    const page = await context.newPage();
    await loginToSite(page, login, config.baseUrl);

    await page.waitForURL((url) => !url.href.includes('/login') && !url.href.includes('/transition'), { timeout: 60_000 });

    const authDir = path.dirname(AUTH_FILE);
    if (!fs.existsSync(authDir)) fs.mkdirSync(authDir, { recursive: true });
    await context.storageState({ path: AUTH_FILE });
    console.log(`[global-setup] Saved auth state to "${AUTH_FILE}".`);
  } finally {
    await browser.close();
  }
}
