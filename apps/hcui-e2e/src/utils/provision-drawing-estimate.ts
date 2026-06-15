/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { spawnSync } from "child_process";

/**
 * Automatically provisions the shared drawing-bearing estimate by running
 * the seed test if the environment IDs are not set.
 *
 * Returns the provisioned estimate and project IDs extracted from the seed's
 * console output.
 *
 * @throws {Error} If the seed fails or IDs cannot be extracted from output.
 */
export function provisionDrawingEstimateIfMissing(
  estimateId: string | undefined,
  projectId: string | undefined
): { estimateId: string; projectId: string } {
  // If both IDs are already set, nothing to do.
  if (estimateId && projectId) {
    return { estimateId, projectId };
  }

  console.log(
    `[provision-drawing-estimate] IDs not set. Running seed automatically...`
  );

  try {
    // Run the seed test with grep filter to isolate the @seed test.
    // Use spawnSync instead of execSync to avoid shell injection (command args are not interpolated).
    // Capture stdout/stderr to extract the IDs from the console output.
    const result = spawnSync(
      "npx",
      [
        "playwright",
        "test",
        "src/tests/est-mep/drawing.seed.spec.ts",
        "--grep",
        "@seed",
      ],
      {
        cwd: process.cwd(),
        encoding: "utf-8",
        stdio: "pipe",
        timeout: 600_000,
        maxBuffer: 10 * 1024 * 1024,
      }
    );

    if (result.status !== 0) {
      throw new Error(result.stderr || result.stdout || "Seed test failed");
    }

    const output = result.stdout;

    // Cross-reference: drawing.seed.spec.ts lines 467-468 define the exact banner format.
    // If the seed's banner format changes (spacing, casing, quotes), these regexes must be updated in lockstepoffEstimateId": "${estimateId}"`
    // in the SHARED ESTIMATE IDS banner.
    const projectMatch = output.match(
      /"SharedDrawingTakeoffProjectId":\s*"([^"]+)"/
    );
    const estimateMatch = output.match(
      /"SharedDrawingTakeoffEstimateId":\s*"([^"]+)"/
    );

    if (!projectMatch || !estimateMatch) {
      throw new Error(
        `Could not extract SharedDrawingTakeoffProjectId or SharedDrawingTakeoffEstimateId ` +
          `from seed output. Seed may have failed silently. Check the full seed run.`
      );
    }

    const provisionedProjectId = projectMatch[1];
    const provisionedEstimateId = estimateMatch[1];

    console.log(
      `[provision-drawing-estimate] Seed completed successfully.\n` +
        `  SharedDrawingTakeoffProjectId:  ${provisionedProjectId}\n` +
        `  SharedDrawingTakeoffEstimateId: ${provisionedEstimateId}\n` +
        `Paste these into your environment JSON to persist them.`
    );

    return {
      estimateId: provisionedEstimateId,
      projectId: provisionedProjectId,
    };
  } catch (error) {
    const stdout = (error as NodeJS.ErrnoException & { stdout?: string }).stdout ?? "";
    const stderr = (error as NodeJS.ErrnoException & { stderr?: string }).stderr ?? "";
    const errorMsg =
      error instanceof Error ? error.message : String(error);
    throw new Error(
      `[provision-drawing-estimate] Failed to auto-provision drawing estimate: ${errorMsg}\n` +
        `stdout:\n${stdout}\nstderr:\n${stderr}\n\n` +
        `Seed failed. Retry manually with:\n` +
        `  npx playwright test src/tests/est-mep/drawing.seed.spec.ts --grep @seed`
    );
  }
}
