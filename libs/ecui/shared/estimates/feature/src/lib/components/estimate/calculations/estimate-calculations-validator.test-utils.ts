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

  expect(differences).withContext(
    differences.length > 0
      ? `Estimate calculation mismatches (${differences.length}, showing ${reportedDifferences.length}${
        omittedDifferencesCount > 0 ? `, omitted ${omittedDifferencesCount}` : ''
      }):\n${reportedDifferences.join('\n')}`
      : 'Estimate calculation outputs match expected fixture'
  ).toEqual([]);
}

/**
 * Serialises the post-load view-model state of an estimate to a JSON file in the test-reports directory, for inspection and regression tracking.
 * Intended for use inside Karma/Jasmine tests to capture the computed state of `EstimateComponent.estimate`
 **/
export function exportEstimateOutputToTestReportsFile(
  description: string,
  estimateComponent: EstimateComponent
): void {
  const json = exportEstimateOutput(estimateComponent);

  // Log to console as a fallback (visible in Karma terminal output / debug page).
  // console.log(`\n===== ${description}-output.json =====\n${json}\n===== END ${description}-output.json =====\n`);

  // POST to the Karma file-writer middleware so the JSON is written to
  // testreports/estimate-output/<description>.json on the local filesystem.
  // Only works when Karma is running on localhost (no-op in CI environments
  // where the middleware is not reachable or returns an error).
  fetch('/write-fixture', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ filename: description, content: json }),
  }).catch((err) => {
    console.warn(`exportEstimateOutput: could not write ${description} to disk - ${err}`);
  });
}