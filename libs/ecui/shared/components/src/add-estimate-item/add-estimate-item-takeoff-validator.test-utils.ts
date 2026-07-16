import * as fs from 'fs';
import * as path from 'path';
import { BrowserListItem } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { AddEstimateTakeoffItem } from '@hcworkspace/ecui/shared/estimates/data-access';
import { collectDeepDifferences } from 'libs/ecui/shared/estimates/feature/src/lib/components/estimate/calculations/object-difference-collector.test-utils';

/**
 * The payload emitted by AddEstimateItemComponent.okClicked - this validator asserts on the
 * component's contract with its callers, nothing more. The toEstimateItem() conversion is
 * validated separately by add-estimate-item-estimateitems-validator.test-utils.ts so that
 * layer can be split off when the circular dependencies on the estimates projects get removed.
 */
export interface TakeoffOkClickedPayload {
  takeoffItems?: BrowserListItem[];
  attributeWbsTypeIds?: string[];
  wbsItemId?: string;
}

/**
 * Maps the emitted takeoff items to plain comparable objects via an explicit allowlist.
 * AddEstimateTakeoffItem carries class instances (TextInputLogic, ElementRef) and a dto
 * back-reference that a generic serializer would either choke on or bloat the fixture with.
 */
export function exportTakeoffOutput(emitted: TakeoffOkClickedPayload): object {
  const takeoffItems = (emitted?.takeoffItems ?? []).map((item) => {
    const takeoffItem = item as AddEstimateTakeoffItem;
    return {
      id: takeoffItem.id,
      code: takeoffItem.code,
      description: takeoffItem.description,
      editedDescription: takeoffItem.descriptionLogic?.value,
      hasDescriptionError: takeoffItem.descriptionLogic?.hasError,
      unit: takeoffItem.unit,
      partNumber: takeoffItem.partNumber,
      title: takeoffItem.title,
      keyFieldDisplayValue: takeoffItem.keyFieldDisplayValue,
      isItem: takeoffItem.isItem,
      isAssembly: takeoffItem.isAssembly,
      isWbsItemHeader: takeoffItem.isWbsItemHeader,
      costLibraryId: takeoffItem.costLibraryId,
      costCenterId: takeoffItem.costCenterId,
      workBreakDownIds: takeoffItem.workBreakDownIds,
      costItemsByCode: takeoffItem.costItemsByCode,
      assemblySpecVariablesResolved: takeoffItem.assemblySpecVariablesResolved,
      assemblyMembersResolved: (takeoffItem.assemblyMembersResolved ?? []).map((member) =>
        member ? { id: member.id, code: member.code, description: member.description } : null
      ),
    };
  });

  return {
    takeoffItems,
    attributeWbsTypeIds: emitted?.attributeWbsTypeIds ?? [],
  };
}

/**
 * Compares the okClicked payload against scenarios/<scenarioId>-takeoff-expected.json and
 * throws with the aggregated differences on mismatch (same reporting style as the
 * estimate-calculations reference suite).
 */
export function validateTakeoffOutput(emitted: TakeoffOkClickedPayload, scenarioId: string): void {
  const output = exportTakeoffOutput(emitted);

  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const expectedRaw = require(`./scenarios/${scenarioId}-takeoff-expected.json`);

  const keysToRemove = new Set<string>();
  const keysToIgnore: string[] = [];

  const differences = collectDeepDifferences(expectedRaw, output, keysToRemove, keysToIgnore);
  throwOnDifferences('Takeoff output', differences);
  expect(differences).toEqual([]);
}

export function throwOnDifferences(label: string, differences: string[]): void {
  const maxReportedDifferences = 200;
  const reportedDifferences = differences.slice(0, maxReportedDifferences);
  const omittedDifferencesCount = differences.length - reportedDifferences.length;

  if (differences.length > 0) {
    const omittedNote = omittedDifferencesCount > 0 ? `, omitted ${omittedDifferencesCount}` : '';
    throw new Error(
      `${label} mismatches (${differences.length}, showing ${reportedDifferences.length}${omittedNote}):\n${reportedDifferences.join('\n')}`
    );
  }
}

/**
 * Writes the actual serialized output to testreports/takeoff-output/<description>.json so a
 * reviewed baseline can be copied into scenarios/*-takeoff-expected.json. Keep the call sites
 * commented out in committed tests (reference-suite convention).
 */
export function exportTakeoffOutputToTestReportsFile(description: string, emitted: TakeoffOkClickedPayload): void {
  writeTestReportFile(description, exportTakeoffOutput(emitted));
}

export function writeTestReportFile(description: string, output: object): void {
  try {
    const safe = description.replace(/[^a-zA-Z0-9\-_.]/g, '_');
    const outputDir = path.join(process.cwd(), 'testreports', 'takeoff-output');
    fs.mkdirSync(outputDir, { recursive: true });
    fs.writeFileSync(path.join(outputDir, safe + '.json'), JSON.stringify(output, null, 2), 'utf8');
  } catch (err) {
    console.warn(`writeTestReportFile: could not write ${description} to disk - ${err}`);
  }
}
