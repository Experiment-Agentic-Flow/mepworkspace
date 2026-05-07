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
  if (!fs.existsSync(storageStatePath)) {
    throw new Error(
      `[token-helper] storageState file not found at "${storageStatePath}". ` +
        `Ensure the EstMep-setup project has run successfully (auth.setup.ts).`
    );
  }

  let state: StorageState;
  try {
    state = JSON.parse(fs.readFileSync(storageStatePath, "utf-8")) as StorageState;
  } catch (e) {
    throw new Error(
      `[token-helper] Failed to parse storageState at "${storageStatePath}": ` +
        `${e instanceof Error ? e.message : String(e)}`
    );
  }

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
export function readConnectLicenseId(storageStatePath: string): string {
  if (!fs.existsSync(storageStatePath)) {
    throw new Error(
      `[token-helper] storageState file not found at "${storageStatePath}". ` +
        `Ensure the EstMep-setup project has run successfully (auth.setup.ts).`
    );
  }

  let state: StorageState;
  try {
    state = JSON.parse(fs.readFileSync(storageStatePath, "utf-8")) as StorageState;
  } catch (e) {
    throw new Error(
      `[token-helper] Failed to parse storageState at "${storageStatePath}": ` +
        `${e instanceof Error ? e.message : String(e)}`
    );
  }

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

