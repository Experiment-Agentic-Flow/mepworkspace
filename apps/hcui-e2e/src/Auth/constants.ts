import * as path from "path";

/**
 * Absolute path to the saved Cognito session file produced by global-setup.ts.
 * Single source of truth — import this wherever the auth file path is needed.
 */
export const AUTH_FILE = path.resolve(process.cwd(), ".auth", "ProjectOwner.json");
