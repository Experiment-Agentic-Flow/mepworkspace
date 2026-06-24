import * as fs from 'fs';
import * as path from 'path';
import { exportEstimateOutput, getEstimateFieldsToExport } from "./estimate-data-importer-exporter.test-utils";
import { collectDeepDifferences } from "./object-difference-collector.test-utils";
import { EstimateComponent } from "../estimate.component";

/**
 * Validates that the actual EstimateItem matches all fields specified in expectedValues.
 * Top-level scalar fields are compared directly; nested cost items are validated per
 * costTypeCode key (matching CostTypeDto.code).
 */
export function validateEstimateCalculations(
  estimateComponent: EstimateComponent,
  expectedDataScenarioId: string,
  ignoreEstimateItemIds: boolean = false,
): void {

  const { metadataKeys, nonCalculationKeys, transientKeys, output } = getEstimateFieldsToExport(estimateComponent);
  const keysToIgnore = [
    // These ids are generated at runtime
    '**.costItemsByCode.*.id',
    // These itemIds are generated at runtime as item identity references
    '**.costItemsByCode.*.itemId',
    // These ids can be generated at runtime for items with unnamed wbs items
    '**.wbsItemsByCode.*.id',
    '**.wbsItemsByCode.*.parentWbsItemId',
    '$.footer.id'
  ];
  const keysToRemove = new Set<string>();

  metadataKeys.forEach((key) => {
    keysToRemove.add(key);
  });

  nonCalculationKeys.forEach((key) => {
    keysToRemove.add(key);
  });

  if (ignoreEstimateItemIds) {
    keysToIgnore.push('**.items.*.id');
  }

  keysToIgnore.push('**.items.**.grossTotal');
  keysToIgnore.push('**.items.**.grossUnitCost');

  transientKeys.forEach((key) => {
    keysToIgnore.push('**.' + key);
  });


  const expectedRaw = require(`./${expectedDataScenarioId}.json`);
  const differences: string[] = collectDeepDifferences(
    expectedRaw,
    output,
    keysToRemove,
    keysToIgnore
  );

  const maxReportedDifferences = 200;
  const reportedDifferences = differences.slice(0, maxReportedDifferences);
  const omittedDifferencesCount = differences.length - reportedDifferences.length;

  if (differences.length > 0) {
    const omittedNote = omittedDifferencesCount > 0 ? `, omitted ${omittedDifferencesCount}` : '';
    throw new Error(
      `Estimate calculation mismatches (${differences.length}, showing ${reportedDifferences.length}${omittedNote}):\n${reportedDifferences.join('\n')}`
    );
  }
  expect(differences).toEqual([]);
}

/**
 * Serialises the post-load view-model state of an estimate to a JSON file in the test-reports directory, for inspection and regression tracking.
 * Intended for use inside Jest tests to capture the computed state of `EstimateComponent.estimate`
 **/
export function exportEstimateOutputToTestReportsFile(
  description: string,
  estimateComponent: EstimateComponent
): void {
  const json = exportEstimateOutput(estimateComponent);

  try {
    const safe = description.replace(/[^a-zA-Z0-9\-_.]/g, '_');
    const outputDir = path.join(process.cwd(), 'testreports', 'estimate-output');
    fs.mkdirSync(outputDir, { recursive: true });
    fs.writeFileSync(path.join(outputDir, safe + '.json'), json, 'utf8');
  } catch (err) {
    console.warn(`exportEstimateOutput: could not write ${description} to disk - ${err}`);
  }
}