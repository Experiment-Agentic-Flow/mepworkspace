import * as fs from "fs";

/**
 * Shape of a single localStorage entry in a Playwright storageState JSON.
 */
interface StorageEntry {
  name: string;
  value: string;
}

/**
 * Minimal shape of a Playwright storageState JSON file.
 */
interface StorageState {
  origins: Array<{
    origin: string;
    localStorage: StorageEntry[];
  }>;
}

/**
 * The localStorage key that holds the authentication state object written by
 * the app's `mepauthenticate` library.
 */
const AUTH_STATE_KEY = "mepauthenticate";

/**
 * The localStorage key that holds the projects state object, which includes
 * the Connect license id for the authenticated user's account.
 */
const PROJECTS_STATE_KEY = "projects";

/**
 * The localStorage key holding the authenticated user's app-wide settings —
 * region, industry, and tenant id — written by the HCUI app once the user
 * first lands on /projects.
 */
const APPLICATION_SETTINGS_KEY = "applicationSettings";

/**
 * Default industry assumed when the user's `applicationSettings.industry`
 * is `null` in localStorage AND no `PLAYWRIGHT_OVERRIDE_INDUSTRY` env var
 * is set. The dev tenant we test against is electrical-only, so this is
 * a safe assumption for ad-hoc credential overrides; CI runs that
 * routinely cross industries should set the env var explicitly.
 */
const DEFAULT_INDUSTRY = "Electrical";

/**
 * Reads, parses, and returns a Playwright storageState JSON file.
 * Centralises the existence check and JSON-parse error handling so the
 * exported functions only need to implement their own key-extraction logic.
 */
function readStorageState(storageStatePath: string): StorageState {
  if (!fs.existsSync(storageStatePath)) {
    throw new Error(
      `[token-helper] storageState file not found at "${storageStatePath}". ` +
        `Ensure global-setup.ts has run (it is invoked automatically by Playwright before any worker starts) ` +
        `or that the EstMep worker-scoped login fixture has executed.`
    );
  }
  try {
    return JSON.parse(fs.readFileSync(storageStatePath, "utf-8")) as StorageState;
  } catch (e) {
    throw new Error(
      `[token-helper] Failed to parse storageState at "${storageStatePath}": ` +
        `${e instanceof Error ? e.message : String(e)}`
    );
  }
}

/**
 * Reads a Playwright storageState JSON file and extracts the Bearer token
 * from the `mepauthenticate` localStorage entry (`token.accessToken`).
 *
 * @param storageStatePath - Absolute path to the storageState JSON file
 *   (e.g. `.auth/ProjectOwner.json`).
 * @returns The raw access token string.
 * @throws If the file does not exist, the key is absent, or the access token
 *   cannot be found at the expected path within the parsed value.
 */
export function extractBearerToken(storageStatePath: string): string {
  const state = readStorageState(storageStatePath);

  for (const origin of state.origins ?? []) {
    const entry = (origin.localStorage ?? []).find(
      (item) => item.name === AUTH_STATE_KEY
    );
    if (!entry?.value) continue;

    let parsed: { token?: { accessToken?: string } };
    try {
      parsed = JSON.parse(entry.value) as { token?: { accessToken?: string } };
    } catch {
      throw new Error(
        `[token-helper] Could not parse value of localStorage key "${AUTH_STATE_KEY}" ` +
          `in "${storageStatePath}" as JSON.`
      );
    }

    const token = parsed?.token?.accessToken;
    if (token) return token;
  }

  throw new Error(
    `[token-helper] Could not locate token.accessToken inside localStorage key "${AUTH_STATE_KEY}" ` +
      `in storageState file "${storageStatePath}". ` +
      `Verify the key name and token path match what the app stores after login.`
  );
}

/**
 * Reads a Playwright storageState JSON file and extracts the Cognito ID token
 * from the `mepauthenticate` localStorage entry (`token.idToken`).
 *
 * ⚠ Token-type guidance for HCUI delete endpoints:
 *
 *   - `DELETE /estimatedata/estimate/{id}` — requires the **access token**
 *     (`token.accessToken`). Confirmed by the passing `CreateEstimate.spec.ts`
 *     afterEach which uses `page.evaluate()` with `accessToken` and succeeds
 *     with HTTP 200. Use `extractBearerToken()` for this endpoint.
 *
 *   - `deleteestimateorchestrator` — an older orchestration endpoint that was
 *     investigated during debugging. It may require the ID token, but it is
 *     **not used** by the current automation suite. This function is retained
 *     here should a future endpoint require the ID token.
 *
 * @param storageStatePath - Absolute path to the storageState JSON file.
 * @returns The raw id token string.
 */
export function extractIdToken(storageStatePath: string): string {
  const state = readStorageState(storageStatePath);

  for (const origin of state.origins ?? []) {
    const entry = (origin.localStorage ?? []).find(
      (item) => item.name === AUTH_STATE_KEY
    );
    if (!entry?.value) continue;

    let parsed: { token?: { idToken?: string } };
    try {
      parsed = JSON.parse(entry.value) as { token?: { idToken?: string } };
    } catch {
      throw new Error(
        `[token-helper] Could not parse value of localStorage key "${AUTH_STATE_KEY}" ` +
          `in "${storageStatePath}" as JSON.`
      );
    }

    const token = parsed?.token?.idToken;
    if (token) return token;
  }

  throw new Error(
    `[token-helper] Could not locate token.idToken inside localStorage key "${AUTH_STATE_KEY}" ` +
      `in storageState file "${storageStatePath}".`
  );
}

/**
 * Reads a Playwright storageState JSON file and extracts the display name
 * of the authenticated user from the `mepauthenticate` localStorage entry
 * (`token.name`).
 *
 * The `name` field is populated by the mepauthenticate library from the
 * Trimble Identity Platform token at login time, so it reflects the actual
 * user regardless of which account is configured for automation.
 *
 * @param storageStatePath - Absolute path to the storageState JSON file
 *   (e.g. `.auth/ProjectOwner.json`).
 * @returns The user's display name string (e.g. "Ajit CA Electrical").
 * @throws If the file does not exist, the key is absent, or the name field
 *   cannot be found at the expected path within the parsed value.
 */
export function extractDisplayName(storageStatePath: string): string {
  const state = readStorageState(storageStatePath);

  for (const origin of state.origins ?? []) {
    const entry = (origin.localStorage ?? []).find(
      (item) => item.name === AUTH_STATE_KEY
    );
    if (!entry?.value) continue;

    let parsed: { token?: { name?: string } };
    try {
      parsed = JSON.parse(entry.value) as { token?: { name?: string } };
    } catch {
      throw new Error(
        `[token-helper] Could not parse value of localStorage key "${AUTH_STATE_KEY}" ` +
          `in "${storageStatePath}" as JSON.`
      );
    }

    const name = parsed?.token?.name;
    if (name) return name;
  }

  throw new Error(
    `[token-helper] Could not locate token.name inside localStorage key "${AUTH_STATE_KEY}" ` +
      `in storageState file "${storageStatePath}". ` +
      `Verify the mepauthenticate entry is present and the user is logged in.`
  );
}

/**
 * Reads a Playwright storageState JSON file and returns the access token expiry
 * Date parsed from the `mepauthenticate` localStorage entry (`token.expires`).
 *
 * @param storageStatePath - Absolute path to the storageState JSON file.
 * @returns The expiry Date, or null if it cannot be determined (missing file,
 *   bad JSON, or no expiry field present).
 */
export function readTokenExpiry(storageStatePath: string): Date | null {
  let state: StorageState;
  try {
    state = readStorageState(storageStatePath);
  } catch {
    return null;
  }
  for (const origin of state.origins ?? []) {
    const entry = (origin.localStorage ?? []).find(
      (item) => item.name === AUTH_STATE_KEY
    );
    if (!entry?.value) continue;
    try {
      const parsed = JSON.parse(entry.value) as { token?: { expires?: string } };
      if (parsed?.token?.expires) return new Date(parsed.token.expires);
    } catch {
      // ignore — treat as expired
    }
  }
  return null;
}

/**
 * Reads a Playwright storageState JSON file and extracts the Connect license id
 * from the `projects` localStorage entry (`connectLicenseId`).
 *
 * The value is written by the app after the user's first page load and reflects
 * the license currently assigned to the authenticated account in the target
 * environment — so it is always correct without manual updates.
 *
 * @param storageStatePath - Absolute path to the storageState JSON file
 *   (e.g. `.auth/ProjectOwner.json`).
 * @returns The Connect license id string.
 * @throws If the file does not exist, the key is absent, or `connectLicenseId`
 *   cannot be found within the parsed value.
 */
export function readConnectLicenseId(storageStatePath: string): string {
  const state = readStorageState(storageStatePath);

  for (const origin of state.origins ?? []) {
    const entry = (origin.localStorage ?? []).find(
      (item) => item.name === PROJECTS_STATE_KEY
    );
    if (!entry?.value) continue;

    let parsed: { connectLicenseId?: string };
    try {
      parsed = JSON.parse(entry.value) as { connectLicenseId?: string };
    } catch {
      throw new Error(
        `[token-helper] Could not parse value of localStorage key "${PROJECTS_STATE_KEY}" ` +
          `in "${storageStatePath}" as JSON.`
      );
    }

    if (parsed?.connectLicenseId) return parsed.connectLicenseId;
  }

  throw new Error(
    `[token-helper] Could not locate connectLicenseId inside localStorage key "${PROJECTS_STATE_KEY}" ` +
      `in storageState file "${storageStatePath}". ` +
      `Ensure the user has visited the projects page at least once so the app writes this value.`
  );
}

/**
 * Subset of `applicationSettings.applicationSettings` that the test fixtures
 * need to build orchestrator payloads. Only `industry`, `region`, and
 * `tenant` are read; everything else is ignored.
 */
export interface IUserApplicationSettings {
  /** Industry the user's customer is provisioned for, e.g. "Electrical". */
  readonly industry: string;
  /** Region of the user's customer, e.g. "CA". */
  readonly region: string;
  /** Customer / tenant id used to build forest ids etc. */
  readonly tenant: string;
}

/**
 * Reads a Playwright storageState JSON file and extracts the authenticated
 * user's region, industry, and tenant from the `applicationSettings`
 * localStorage entry.
 *
 * Used by the worker-scoped Estimate fixture to send orchestrator payloads
 * that match the user's customer settings — the saga silently rejects
 * mismatched values, so region/tenant are non-optional.
 *
 * `industry` may legitimately be `null` for some provisioned users (e.g.
 * dev US-Electrical accounts where the platform has not stamped a value).
 * In that case we fall back to:
 *   1. `PLAYWRIGHT_OVERRIDE_INDUSTRY` env var (highest priority).
 *   2. `DEFAULT_INDUSTRY` (sensible value for the dev tenant).
 *
 * @throws If the file does not exist, the key is absent, or
 *   region/tenant cannot be located inside the parsed value.
 */
export function readUserApplicationSettings(
  storageStatePath: string
): IUserApplicationSettings {
  const state = readStorageState(storageStatePath);

  for (const origin of state.origins ?? []) {
    const entry = (origin.localStorage ?? []).find(
      (item) => item.name === APPLICATION_SETTINGS_KEY
    );
    if (!entry?.value) continue;

    let parsed: {
      applicationSettings?: {
        industry?: string | null;
        region?: string;
        tenant?: string;
      };
    };
    try {
      parsed = JSON.parse(entry.value) as {
        applicationSettings?: {
          industry?: string | null;
          region?: string;
          tenant?: string;
        };
      };
    } catch {
      throw new Error(
        `[token-helper] Could not parse value of localStorage key "${APPLICATION_SETTINGS_KEY}" ` +
          `in "${storageStatePath}" as JSON.`
      );
    }

    const inner = parsed?.applicationSettings;
    if (inner?.region && inner?.tenant) {
      const resolvedIndustry =
        inner.industry ||
        process.env.PLAYWRIGHT_OVERRIDE_INDUSTRY ||
        DEFAULT_INDUSTRY;
      if (!inner.industry) {
        console.warn(
          `[token-helper] applicationSettings.industry is null for tenant ` +
            `"${inner.tenant}" / region "${inner.region}". Falling back to ` +
            `"${resolvedIndustry}". Set PLAYWRIGHT_OVERRIDE_INDUSTRY to override.`
        );
      }
      return {
        industry: resolvedIndustry,
        region: inner.region,
        tenant: inner.tenant,
      };
    }
  }

  throw new Error(
    `[token-helper] Could not locate region/tenant inside localStorage key ` +
      `"${APPLICATION_SETTINGS_KEY}" in storageState file "${storageStatePath}". ` +
      `Ensure the user has visited the projects page at least once so the app writes these values.`
  );
}

/**
 * Reads a Playwright storageState JSON file and extracts the MEP platform
 * user UUID from the `mepauthenticate` localStorage entry (`token.uuid`).
 *
 * This is the `sub` claim of the **MEP JWT** — NOT the OAuth access token's
 * `sub`. The conversion service's `beginConversion` endpoint requires this
 * value in the request body's `userId` field; sending the wrong identity
 * causes the worker to silently drop the job.
 *
 * @param storageStatePath - Absolute path to the storageState JSON file.
 * @returns The MEP platform user UUID string.
 */
export function extractUserId(storageStatePath: string): string {
  const state = readStorageState(storageStatePath);

  for (const origin of state.origins ?? []) {
    const entry = (origin.localStorage ?? []).find(
      (item) => item.name === AUTH_STATE_KEY
    );
    if (!entry?.value) continue;

    let parsed: { token?: { uuid?: string } };
    try {
      parsed = JSON.parse(entry.value) as { token?: { uuid?: string } };
    } catch {
      throw new Error(
        `[token-helper] Could not parse value of localStorage key "${AUTH_STATE_KEY}" ` +
          `in "${storageStatePath}" as JSON.`
      );
    }

    const uuid = parsed?.token?.uuid;
    if (uuid) return uuid;
  }

  throw new Error(
    `[token-helper] Could not locate token.uuid inside localStorage key "${AUTH_STATE_KEY}" ` +
      `in storageState file "${storageStatePath}". ` +
      `Ensure the user has completed login so mepauthenticate is populated.`
  );
}
