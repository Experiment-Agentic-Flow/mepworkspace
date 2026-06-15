/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { execSync } from "child_process";

/**
 * Automatically provisions the shared drawing-bearing estimate by running
 * the seed test if the environment IDs are not set.
 *
 * Returns the provisioned estimate and project IDs extracted from the seed's
 * console output.
 *
 * @throws {Error} If the seed fails or IDs cannot be extracted from output.
 */
export async function provisionDrawingEstimateIfMissing(
  estimateId: string | undefined,
  projectId: string | undefined
): Promise<{ estimateId: string; projectId: string }> {
  // If both IDs are already set, nothing to do.
  if (estimateId && projectId) {
    return { estimateId, projectId };
  }

  console.log(
    `[provision-drawing-estimate] IDs not set. Running seed automatically...`
  );

  try {
    // Run the seed test with grep filter to isolate the @seed test.
    // Capture stdout/stderr to extract the IDs from the console output.
    const output = execSync(
      `npx playwright test src/tests/est-mep/drawing.seed.spec.ts --grep @seed`,
      {
        cwd: process.cwd(),
        encoding: "utf-8",
        stdio: "pipe",
      }
    );

    // Extract the provisioned IDs from the console output.
    // The seed logs: `"SharedDrawingTakeoffProjectId": "${projectId}"`
    // and         : `"SharedDrawingTakeoffEstimateId": "${estimateId}"`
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
    const errorMsg =
      error instanceof Error ? error.message : String(error);
    throw new Error(
      `[provision-drawing-estimate] Failed to auto-provision drawing estimate: ${errorMsg}\n` +
        `Check the seed log above for details. You can also run the seed manually:\n` +
        `  npx playwright test src/tests/est-mep/drawing.seed.spec.ts --grep @seed`
    );
  }
}
