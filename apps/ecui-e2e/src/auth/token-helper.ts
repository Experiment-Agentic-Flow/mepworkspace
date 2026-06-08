import * as fs from "fs";
import type { Page } from "@playwright/test";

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
        `Ensure auth.setup.ts has run successfully.`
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
 * Extracts the Bearer token from a live Playwright page's localStorage.
 *
 * Reads the `mepauthenticate` key from the current browser context's
 * storageState, which avoids duplicating the same extraction block across
 * every test and `afterEach` hook.
 *
 * @param page - The Playwright `Page` whose context holds the auth state.
 * @returns The raw access token string, or an empty string if not found
 *   (e.g. when the session was not established).
 */
export async function extractBearerTokenFromPage(page: Page): Promise<string> {
  const storageState = await page.context().storageState();
  for (const origin of storageState.origins ?? []) {
    const entry = (origin.localStorage ?? []).find(
      (item) => item.name === AUTH_STATE_KEY
    );
    if (!entry?.value) continue;
    try {
      const parsed = JSON.parse(entry.value) as { token?: { accessToken?: string } };
      const token = parsed?.token?.accessToken;
      if (token) return token;
    } catch {
      // malformed entry — try next origin
    }
  }
  return "";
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
 * The localStorage key that holds the projects state object, which includes
 * the Connect license id for the authenticated user's account.
 */
const PROJECTS_STATE_KEY = "projects";

/**
 * Reads a Playwright storageState JSON file and extracts the Connect license id
 * from the `projects` localStorage entry (`connectLicenseId`).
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
 * Shape of the user's application settings extracted from localStorage.
 */
export interface IUserApplicationSettings {
  region: string;
  industry: string;
  tenant: string;
}

/**
 * The localStorage key that holds the application settings state object.
 */
const APPLICATION_SETTINGS_KEY = "applicationSettings";

/**
 * Reads a Playwright storageState JSON file and extracts the user's
 * application settings (region, industry, tenant) from the
 * `applicationSettings` localStorage entry.
 *
 * @param storageStatePath - Absolute path to the storageState JSON file.
 * @returns The user's region, industry, and tenant values.
 * @throws If the file does not exist, the key is absent, or the required
 *   fields cannot be found at the expected path within the parsed value.
 */
export function readUserApplicationSettings(storageStatePath: string): IUserApplicationSettings {
  const state = readStorageState(storageStatePath);

  for (const origin of state.origins ?? []) {
    const entry = (origin.localStorage ?? []).find(
      (item) => item.name === APPLICATION_SETTINGS_KEY
    );
    if (!entry?.value) continue;

    let parsed: unknown;
    try {
      parsed = JSON.parse(entry.value);
    } catch {
      throw new Error(
        `[token-helper] Could not parse value of localStorage key "${APPLICATION_SETTINGS_KEY}" ` +
          `in "${storageStatePath}" as JSON.`
      );
    }

    if (!parsed || typeof parsed !== "object") continue;

    const settings = (parsed as Record<string, unknown>).applicationSettings;
    if (!settings || typeof settings !== "object") continue;

    const { region, industry, tenant } = settings as Record<string, unknown>;

    if (
      typeof region === "string" && region.length > 0 &&
      typeof tenant === "string" && tenant.length > 0
    ) {
      return {
        region,
        industry: typeof industry === "string" ? industry : "",
        tenant,
      };
    }
  }

  throw new Error(
    `[token-helper] Could not locate applicationSettings (region + tenant) inside localStorage key ` +
      `"${APPLICATION_SETTINGS_KEY}" in storageState file "${storageStatePath}". ` +
      `Ensure the user's post-login bootstrap has completed and applicationSettings was written.`
  );
}
