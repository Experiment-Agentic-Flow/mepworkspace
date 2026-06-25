import * as fs from "fs";

interface StorageEntry {
  name: string;
  value: string;
}

interface StorageState {
  origins: Array<{
    origin: string;
    localStorage: StorageEntry[];
  }>;
}

const AUTH_STATE_KEY = "mepauthenticate";

function readStorageState(storageStatePath: string): StorageState {
  if (!fs.existsSync(storageStatePath)) {
    throw new Error(
      `[token-helper] storageState file not found at "${storageStatePath}". ` +
        `Ensure global-setup.ts or the worker-scoped loggedInContext fixture has run successfully.`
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

function readAuthStateEntry(
  storageStatePath: string
): { token?: { accessToken?: string; expires?: string } } | null {
  const state = readStorageState(storageStatePath);

  for (const origin of state.origins ?? []) {
    const entry = (origin.localStorage ?? []).find(
      (item) => item.name === AUTH_STATE_KEY
    );
    if (!entry?.value) continue;

    try {
      return JSON.parse(entry.value) as {
        token?: { accessToken?: string; expires?: string };
      };
    } catch {
      throw new Error(
        `[token-helper] Could not parse value of localStorage key "${AUTH_STATE_KEY}" ` +
          `in "${storageStatePath}" as JSON.`
      );
    }
  }

  return null;
}

/**
 * Reads a Playwright storageState JSON file and extracts the Bearer token
 * from the `mepauthenticate` localStorage entry (`token.accessToken`).
 *
 * Called by per-test API fixtures (e.g. `costLibrariesApi`) — each fixture
 * invocation re-reads the file written once by `loggedInContext` after login.
 */
export function extractBearerToken(storageStatePath: string): string {
  const parsed = readAuthStateEntry(storageStatePath);
  const token = parsed?.token?.accessToken;
  if (token) {
    return token;
  }

  throw new Error(
    `[token-helper] Could not locate token.accessToken inside localStorage key "${AUTH_STATE_KEY}" ` +
      `in storageState file "${storageStatePath}". ` +
      `Verify the key name and token path match what the app stores after login.`
  );
}

/**
 * Returns the access token expiry from the `mepauthenticate` localStorage entry,
 * or null when the file is missing or the expiry field is absent.
 */
export function readTokenExpiry(storageStatePath: string): Date | null {
  try {
    const parsed = readAuthStateEntry(storageStatePath);
    if (parsed?.token?.expires) {
      return new Date(parsed.token.expires);
    }
  } catch {
    return null;
  }
  return null;
}
