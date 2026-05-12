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
 * @see src/Core/Configuration/configuration-helper.ts  credential resolution logic
 * @see src/Core/Configuration/fixtures.ts              envConfig / getLogin fixtures
 * @see config/app-execution-env.json                   environment selector
 */

import * as fs from "fs";
import * as path from "path";
import { ConfigurationHelper } from "./src/Core/Configuration/configuration-helper";
import { RESOLVED_CONFIG_PATH } from "./src/Core/Configuration/fixtures";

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
}
