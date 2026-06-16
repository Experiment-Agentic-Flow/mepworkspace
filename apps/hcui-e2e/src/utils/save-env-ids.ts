/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import * as fs from "fs";
import * as path from "path";

/**
 * Auto-saves provisioned drawing-bearing estimate IDs to the active environment JSON.
 * Called after direct provisioning successfully provisions the estimate and drawing.
 *
 * The provisioning does NOT mandate this — operators can still copy/paste manually if preferred.
 * But auto-saving eliminates the "manual config step" friction.
 *
 * Implementation: Reads the JSON file, updates the two ID fields, writes back with
 * 2-space indentation (matches the existing style).
 *
 * @param projectId - The Trimble Connect project ID (SharedDrawingTakeoffProjectId)
 * @param estimateId - The MEP estimate ID (SharedDrawingTakeoffEstimateId)
 * @param envPath - Absolute path to the environment JSON (e.g., dev-env.json, stg-env.json)
 */
export async function saveDrawingEstimateIds(
  projectId: string,
  estimateId: string,
  envPath: string
): Promise<void> {
  try {
    const content = fs.readFileSync(envPath, "utf-8");
    const config = JSON.parse(content);

    config.SharedDrawingTakeoffProjectId = projectId;
    config.SharedDrawingTakeoffEstimateId = estimateId;

    fs.writeFileSync(envPath, JSON.stringify(config, null, 2) + "\n", "utf-8");

    console.log(
      `[saveDrawingEstimateIds] Successfully updated "${path.basename(envPath)}":\n` +
        `  SharedDrawingTakeoffProjectId:  "${projectId}"\n` +
        `  SharedDrawingTakeoffEstimateId: "${estimateId}"`
    );
  } catch (e) {
    const errorMsg = e instanceof Error ? e.message : String(e);
    console.warn(
      `[saveDrawingEstimateIds] Failed to update env file at "${envPath}": ${errorMsg}\n` +
        `  IDs were provisioned successfully (projectId="${projectId}", estimateId="${estimateId}").\n` +
        `  You must manually paste these into the environment JSON for the next test run.\n` +
        `  Manual copy-paste is always an option if auto-save fails (e.g., file permissions).`
    );
    // Do NOT throw — this is a convenience feature, not a blocker.
    // If auto-save fails, the operator can manually copy-paste the logged IDs.
  }
}

/**
 * Resolves the active environment JSON path from the current working directory.
 * Assumes the code is running from `apps/hcui-e2e` (CWD).
 *
 * Returns the path of the first environment JSON found, or throws if none exist.
 * Priority: dev-env.json > stg-env.json > prod-env.json
 *
 * @returns Absolute path to the active environment JSON
 * @throws If no environment JSON is found in config/environments/
 */
/**
 * Resolves the active environment JSON path by reading `app-execution-env.json`,
 * which is the source of truth for which environment is currently active.
 * Falls back to scanning for the first existing candidate if the config is missing.
 *
 * @returns Absolute path to the active environment JSON
 * @throws If the active environment JSON cannot be resolved
 */
export function resolveActiveEnvPath(): string {
  const configDir = path.resolve(process.cwd(), "config", "environments");

  // Primary: read app-execution-env.json to get the active environment filename.
  const appExecEnvPath = path.resolve(process.cwd(), "config", "app-execution-env.json");
  if (fs.existsSync(appExecEnvPath)) {
    try {
      const appExecEnv = JSON.parse(fs.readFileSync(appExecEnvPath, "utf-8")) as {
        executionEnvironment?: string;
      };
      if (appExecEnv.executionEnvironment) {
        const activeEnvPath = path.resolve(configDir, appExecEnv.executionEnvironment);
        // prod-env.json is intentionally excluded to prevent auto-save from writing test IDs
        // into production config.
        if (path.basename(activeEnvPath) === "prod-env.json") {
          throw new Error(
            `[resolveActiveEnvPath] Refusing to save test IDs to prod-env.json. ` +
              `Set app-execution-env.json to dev-env.json or stg-env.json.`
          );
        }
        if (fs.existsSync(activeEnvPath)) {
          return activeEnvPath;
        }
      }
    } catch (e) {
      if (e instanceof Error && e.message.includes("Refusing")) throw e;
      // JSON parse error or missing field — fall through to candidate scan
    }
  }

  // Fallback: scan for first existing candidate (dev before stg).
  // prod-env.json is intentionally excluded to prevent auto-save from writing test IDs
  // into production config. If prod support is needed in the future, gate it behind an
  // explicit ALLOW_PROD_AUTOSAVE environment variable.
  const candidates = ["dev-env.json", "stg-env.json"];

  for (const candidate of candidates) {
    const fullPath = path.resolve(configDir, candidate);
    if (fs.existsSync(fullPath)) {
      return fullPath;
    }
  }

  throw new Error(
    `[resolveActiveEnvPath] No environment JSON found in "${configDir}".\n` +
      `Expected one of: ${candidates.join(", ")}`
  );
}
