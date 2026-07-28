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
import { chromium, request as apiRequest } from "@playwright/test";
import { ConfigurationHelper } from "./src/core/configuration/configuration-helper";
import { RESOLVED_CONFIG_PATH } from "./src/core/configuration/fixtures";
import { AUTH_FILE, authFileForUser } from "./src/auth/constants";
import { extractBearerToken, readTokenExpiry } from "./src/auth/token-helper";
import { Estimates } from "./src/apis/estimates/estimates";
import { Projects } from "./src/apis/projects/projects";
import { loginToSite } from "./src/auth/login-helper";
import { AllEstimatesPage } from "./src/pages/all-estimates.page";
import {
  getOrphanProjectRegistryPath,
  readOrphanProjectIds,
  unregisterOrphanProject,
} from './src/utils/orphan-project-registry';
import { purgeAutomationEstimates } from './src/utils/purge-automation-estimates';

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
  // Resolved check: a userName is considered resolved when it is a real email
  // address (contains @) and the password is non-empty. Users whose App Config
  // keys are absent in the active environment (e.g. USMech / USElec / UKElec on
  // dev) will have their auth-state creation skipped rather than aborting the
  // whole run. Tests that require a skipped account will fail at fixture time
  // with a clear "No login found" message instead of blocking all other tests.
  const RESOLVED_EMAIL_RE = /^[^@]+@[^@]+\.[^@]+$/;
  const unresolved = config.users.userList.filter(
    (login) => !RESOLVED_EMAIL_RE.test(login.userName) || !login.password
  );
  if (unresolved.length > 0) {
    const detail = unresolved
      .map(
        (l) =>
          `  "${l.regionIndustryId}": userName=${JSON.stringify(l.userName || '(empty)')}, ` +
          `password=${l.password ? '***' : '(empty)'}`
      )
      .join("\n");

    // ProjectOwner is required by almost all tests. A failure to resolve its
    // credentials means every worker would spin up, attempt auth, and fail
    // individually — surface the problem immediately instead.
    const requiredUnresolved = unresolved.filter((l) => l.regionIndustryId === 'ProjectOwner');
    if (requiredUnresolved.length > 0) {
      throw new Error(
        `[global-setup] Credential resolution failed for required account(s):\n${detail}\n` +
          `Verify that AppConfigConnStr and the Azure service-principal variables are set correctly.`
      );
    }

    console.warn(
      `[global-setup] Credential resolution incomplete for ${unresolved.length} user(s):\n${detail}\n` +
        `Auth-state creation will be skipped for these accounts. Tests that require them will fail at fixture time.`
    );
  }

  const dir = path.dirname(RESOLVED_CONFIG_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  // mode 0o600 = owner read/write only. Prevents group/world reads on Linux CI
  // agents where the default umask (0o644) would expose plaintext credentials
  // to any process sharing the same filesystem.
  fs.writeFileSync(RESOLVED_CONFIG_PATH, JSON.stringify(config, null, 2), {
    encoding: 'utf-8',
    mode: 0o600,
  });
  console.log(`[global-setup] Wrote resolved config to "${RESOLVED_CONFIG_PATH}".`);

  // Perform Cognito login in a dedicated headless browser and save the session
  // to .auth/ProjectOwner.json. Running headless here (not as a Playwright
  // project) means the --headed CLI flag never affects this step, so only one
  // visible window opens during a headed test run.
  await ensureAuthState();

  // Hard reset any stale worker-scoped projects that survived a previous
  // force-cancelled run. Uses the same typed API clients as fixtures/teardown.
  await purgeOrphanedSuiteProjects();
}

const TOKEN_EXPIRY_BUFFER_MS = 5 * 60 * 1_000;

/**
 * Ensure each user in the active environment's UserList has a valid cached
 * Cognito session file (.auth/<RegionIndustryId>.json). Runs sequentially so
 * CI resources aren't saturated by parallel browser launches.
 *
 * A fresh headless login is performed only when:
 *   - The session file is absent.
 *   - The token is within TOKEN_EXPIRY_BUFFER_MS of expiry.
 *   - PLAYWRIGHT_FORCE_REAUTH=1 is set.
 */
async function ensureAuthState(): Promise<void> {
  const FORCE_REAUTH = process.env['PLAYWRIGHT_FORCE_REAUTH'] === '1';
  const config = ConfigurationHelper.environmentConfiguration;

  for (const login of config.users.userList) {
    const isRequired = login.regionIndustryId === 'ProjectOwner';
    try {
      await ensureAuthStateForUser(login, config.baseUrl, config.automationLogin ?? true, FORCE_REAUTH);
    } catch (err) {
      if (isRequired) {
        throw err;
      }
      console.warn(
        `[global-setup][${login.regionIndustryId}] Login failed — auth-state creation skipped. ` +
          `Tests requiring this account will fail at fixture time.\n${err}`
      );
    }
  }
}

async function ensureAuthStateForUser(
  login: { regionIndustryId: string; userName: string; password: string },
  baseUrl: string,
  automationLogin: boolean,
  forceReauth: boolean,
): Promise<void> {
  const authFile = authFileForUser(login.regionIndustryId);
  const label = `[global-setup][${login.regionIndustryId}]`;

  // Skip users whose credentials were not fully resolved from App Config.
  // A resolved userName is a real email; an unresolved one is still the
  // App Config key reference string (e.g. "E2E:TestUserUserNameUSMech").
  const RESOLVED_EMAIL_RE = /^[^@]+@[^@]+\.[^@]+$/;
  if (!RESOLVED_EMAIL_RE.test(login.userName) || !login.password) {
    console.warn(`${label} Credentials unresolved — skipping auth-state creation.`);
    return;
  }

  let needsLogin = forceReauth;
  if (!needsLogin) {
    if (!fs.existsSync(authFile)) {
      needsLogin = true;
    } else {
      const tokenExpiry = readTokenExpiry(authFile);
      if (!tokenExpiry || tokenExpiry.getTime() - Date.now() < TOKEN_EXPIRY_BUFFER_MS) {
        console.log(
          tokenExpiry
            ? `${label} Cached token expires at ${tokenExpiry.toISOString()} (within buffer) — performing fresh login.`
            : `${label} Could not read token expiry — performing fresh login.`
        );
        needsLogin = true;
      } else {
        console.log(`${label} Reusing cached auth state (token valid until ${tokenExpiry.toISOString()}).`);
      }
    }
  } else {
    console.log(`${label} PLAYWRIGHT_FORCE_REAUTH=1 — performing fresh login.`);
  }

  if (!needsLogin) return;

  console.log(`${label} Performing fresh login (always headless)...`);
  const browser = await chromium.launch({ headless: true });
  try {
    const context = await browser.newContext({ baseURL: baseUrl });
    const page = await context.newPage();
    await loginToSite(page, login, baseUrl, automationLogin);

    // After login the app navigates to All Estimates on its own — do not
    // redirect manually. Just wait for the grid to confirm it has landed.
    const allEstimatesPage = new AllEstimatesPage(page);
    await allEstimatesPage.waitForGrid();

    // Wait for Angular to finish all background API calls and write any
    // resulting state to localStorage before capturing the session.
    await page.waitForLoadState('networkidle', { timeout: 60_000 });

    const authDir = path.dirname(authFile);
    if (!fs.existsSync(authDir)) fs.mkdirSync(authDir, { recursive: true });
    await context.storageState({ path: authFile });
    console.log(`${label} Saved auth state to "${authFile}".`);
  } finally {
    await browser.close();
  }
}

function readRuntimeDrawingProjectId(): string | undefined {
  const runtimePath = path.resolve(process.cwd(), 'config', 'environments', '.runtime-ids.json');
  if (!fs.existsSync(runtimePath)) return undefined;
  try {
    const parsed = JSON.parse(fs.readFileSync(runtimePath, 'utf-8')) as {
      SharedDrawingTakeoffProjectId?: string;
    };
    return parsed.SharedDrawingTakeoffProjectId;
  } catch {
    return undefined;
  }
}

function clearRuntimeDrawingIdsFile(): void {
  const runtimePath = path.resolve(process.cwd(), 'config', 'environments', '.runtime-ids.json');
  if (!fs.existsSync(runtimePath)) return;
  fs.unlinkSync(runtimePath);
}

async function purgeOrphanedSuiteProjects(): Promise<void> {
  const config = ConfigurationHelper.environmentConfiguration;
  const estimatesBaseUrl = config.estimatesApiBaseUrl ?? config.projectsApiBaseUrl ?? config.baseUrl;
  const projectsBaseUrl = config.projectsApiBaseUrl ?? config.baseUrl;

  const orphanIds = new Set<string>();
  for (const id of readOrphanProjectIds()) orphanIds.add(id);
  const runtimeDrawingProjectId = readRuntimeDrawingProjectId();
  if (runtimeDrawingProjectId) orphanIds.add(runtimeDrawingProjectId);

  // Fast-path: if neither the orphan registry nor the runtime IDs file
  // carries any stale IDs, the environment is already clean. Skip the
  // expensive API loops entirely to protect CI execution speeds.
  if (orphanIds.size === 0 && !runtimeDrawingProjectId) {
    console.log(
      `[global-setup] Pre-suite check: no orphaned projects or stale drawing IDs detected — ` +
        `skipping hard-reset sweep.`
    );
    return;
  }

  // Always attempt the pre-suite purge (registry + name-prefix sweep) as long as
  // auth is available — even when the registry is empty, force-killed prior runs
  // may have left automation estimates whose projects were never registered.
  if (!fs.existsSync(AUTH_FILE)) {
    console.warn(`[global-setup] Skipping stale project hard reset because AUTH_FILE is missing: ${AUTH_FILE}`);
    return;
  }

  let token: string;
  try {
    token = extractBearerToken(AUTH_FILE);
  } catch (err) {
    console.warn(
      `[global-setup] Skipping stale project hard reset because bearer token could not be read: ` +
        `${err instanceof Error ? err.message : String(err)}`
    );
    return;
  }

  const ctx = await apiRequest.newContext();
  try {
    const estimatesApi = new Estimates(ctx, token, estimatesBaseUrl);
    const projectsApi = new Projects(ctx, token, projectsBaseUrl);

    // ── 1. Registry-based purge ────────────────────────────────────────────
    if (orphanIds.size > 0) {
      console.log(
        `[global-setup] Pre-suite hard reset: deleting ${orphanIds.size} orphaned project(s) from previous interrupted runs.`
      );
      for (const projectId of orphanIds) {
        await estimatesApi.deleteAllEstimatesForProject(projectId).catch((err) => {
          console.warn(
            `[global-setup] deleteAllEstimatesForProject(${projectId}) failed: ` +
              `${err instanceof Error ? err.message : String(err)}`
          );
        });
        await projectsApi.deleteProject(projectId).catch((err) => {
          console.warn(
            `[global-setup] deleteProject(${projectId}) failed: ` +
              `${err instanceof Error ? err.message : String(err)}`
          );
        });
        unregisterOrphanProject(projectId);
      }
    }

    // ── 2. Name-prefix sweep ───────────────────────────────────────────────
    // Catch any automation estimates/projects that weren't captured in the
    // registry because the worker was force-killed before
    // registerOrphanProject() could run (or because the registry write
    // itself failed). Uses the same shared utility as global-teardown so
    // both sides of the lifecycle stay in sync with the same prefix list.
    console.log(`[global-setup] Pre-suite orphan sweep via automation prefix list…`);
    await purgeAutomationEstimates(estimatesApi, projectsApi, '[global-setup]');

    clearRuntimeDrawingIdsFile();
    console.log(`[global-setup] Pre-suite hard reset complete. Registry: ${getOrphanProjectRegistryPath()}`);
  } finally {
    await ctx.dispose();
  }
}
