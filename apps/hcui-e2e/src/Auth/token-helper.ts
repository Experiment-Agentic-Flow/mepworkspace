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
 * Reads, parses, and returns a Playwright storageState JSON file.
 * Centralises the existence check and JSON-parse error handling so the
 * exported functions only need to implement their own key-extraction logic.
 */
function readStorageState(storageStatePath: string): StorageState {
  if (!fs.existsSync(storageStatePath)) {
    throw new Error(
      `[token-helper] storageState file not found at "${storageStatePath}". ` +
        `Ensure global-setup.ts has run (it is invoked automatically by Playwright before any worker starts).`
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
 * The localStorage key that holds the authentication state object written by
 * the app's `mepauthenticate` library.
 */
const AUTH_STATE_KEY = "mepauthenticate";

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
 * The localStorage key that holds the projects state object, which includes
 * the Connect license id for the authenticated user's account.
 */
const PROJECTS_STATE_KEY = "projects";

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

