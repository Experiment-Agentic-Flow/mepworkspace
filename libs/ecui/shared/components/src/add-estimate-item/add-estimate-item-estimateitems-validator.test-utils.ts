import { CostTypeDto } from '@hcworkspace/ecui/shared/cost-types/model';
import { AddEstimateTakeoffItem } from '@hcworkspace/ecui/shared/estimates/data-access';
import { CostType, Estimate, EstimateItem } from '@hcworkspace/ecui/shared/estimates/feature';
import { collectDeepDifferences } from 'libs/ecui/shared/estimates/feature/src/lib/components/estimate/calculations/object-difference-collector.test-utils';
import { TakeoffOkClickedPayload, throwOnDifferences, writeTestReportFile } from './add-estimate-item-takeoff-validator.test-utils';

/**
 * Second validation layer: converts the okClicked payload to EstimateItems via
 * AddEstimateTakeoffItem.toEstimateItem() - the exact step the EstimateComponent performs when
 * consuming the dialog's result - and compares against scenarios/<scenarioId>-estimateitems-expected.json.
 *
 * This file deliberately owns ALL Estimate/toEstimateItem usage of the workflow suite. When the
 * planned refactor removes AddEstimateItemComponent's circular dependencies on the estimate and
 * cost-library projects, this layer (plus its *-estimateitems-expected.json fixtures and one call
 * line per test) can be moved or deleted without touching the takeoff validator.
 */

/**
 * Serialized EstimateItem keys generated at conversion time (Guid.create() in toEstimateItem);
 * everything else in the fixture data has stable ids, so the ignore list stays this short.
 */
const RUNTIME_GENERATED_KEY_PATTERNS = ['**.id', '**.parentItemId'];

const KEYS_TO_REMOVE = new Set<string>([
  'lastModifiedBy',
  'lastModifiedById',
  'createdBy',
  'createdById',
]);

export function exportEstimateItemsOutput(
  emitted: TakeoffOkClickedPayload,
  fixtureCostTypes: CostTypeDto[]
): object {
  const estimate = new Estimate('test-estimate', 'Test Estimate');
  (fixtureCostTypes ?? []).forEach((dto) => {
    const costType = new CostType(estimate, dto.id, dto.name, dto.code);
    costType.fromDto(dto);
    estimate.costTypes.add(costType);
  });

  const estimateItems = (emitted?.takeoffItems ?? []).map((takeoffItem) =>
    (takeoffItem as AddEstimateTakeoffItem).toEstimateItem(estimate)
  );

  return { estimateItems: toComparable(estimateItems) };
}

export function validateEstimateItemsOutput(
  emitted: TakeoffOkClickedPayload,
  fixtureCostTypes: CostTypeDto[],
  scenarioId: string
): void {
  const output = exportEstimateItemsOutput(emitted, fixtureCostTypes);

  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const expectedRaw = require(`./scenarios/${scenarioId}-estimateitems-expected.json`);

  const differences = collectDeepDifferences(expectedRaw, output, KEYS_TO_REMOVE, RUNTIME_GENERATED_KEY_PATTERNS);
  throwOnDifferences('EstimateItems output', differences);
  expect(differences).toEqual([]);
}

/**
 * Writes the actual converted output to testreports/takeoff-output/<description>.json so a
 * reviewed baseline can be copied into scenarios/*-estimateitems-expected.json. Keep the call
 * sites commented out in committed tests (reference-suite convention).
 */
export function exportEstimateItemsOutputToTestReportsFile(
  description: string,
  emitted: TakeoffOkClickedPayload,
  fixtureCostTypes: CostTypeDto[]
): void {
  writeTestReportFile(description, exportEstimateItemsOutput(emitted, fixtureCostTypes));
}

/**
 * EstimateItem.toDto() is the natural serialization of a freshly converted item: it emits the
 * persisted fields plus the dto-side `costs` map that toEstimateItem() populated (the view-model
 * costItemsByCode is only built later by the estimate grid machinery, so plain JSON.stringify
 * of the class - which goes through TwineRec.toJSON() - would lose the cost data).
 * Assemblies convert to a parent header with member children, so childItems are mapped explicitly.
 */
function toComparable(estimateItems: EstimateItem[]): unknown {
  const dtoItems = estimateItems.map((item) => ({
    ...item.toDto(),
    childItems: (item.childItems ?? []).map((child) => child.toDto()),
  }));

  return JSON.parse(
    JSON.stringify(dtoItems, (key, value) => {
      if (KEYS_TO_REMOVE.has(key)) {
        return undefined;
      }
      if (value === null) {
        return undefined;
      }
      return value;
    })
  );
}
