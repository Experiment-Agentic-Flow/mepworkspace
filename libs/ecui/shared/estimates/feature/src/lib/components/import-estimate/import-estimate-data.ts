import { MEPEstimateDto } from '@hcworkspace/ecui/shared/estimates/data-access';
import { FieldPath } from '@hcworkspace/ecui/utils-common';

export class ImportEstimateData {
  sourceProjectId: string;
  sourceEstimate: MEPEstimateDto;
  projectId: string;
  name: string;
  includeItems = true;
  includeTotalsPageItems = true;
  clearQuantities = false;
  includeWbses = true;
  isImport = true;

  includeItemsFieldName = FieldPath.nameof<ImportEstimateData>('includeItems');
  clearQuantitiesFieldName = FieldPath.nameof<ImportEstimateData>('clearQuantities');
  includeWbsesFieldName = FieldPath.nameof<ImportEstimateData>('includeWbses');
  includeTotalsPageItemsFieldName = FieldPath.nameof<ImportEstimateData>('includeTotalsPageItems');

  static readonly panelHeightBase = 197;
  static readonly panelHeightImportWithoutSource = ImportEstimateData.panelHeightBase + 87; // add room for import
  static readonly panelHeightImportWithSource = ImportEstimateData.panelHeightImportWithoutSource + 228; // add room for source and 'include' checkboxes

  // h0=197px, h1=284px, h2=515px
  get panelHeight() {
    if (!this.isImport) {
      return ImportEstimateData.panelHeightBase;
    }

    return this.sourceEstimate
      ? ImportEstimateData.panelHeightImportWithSource
      : ImportEstimateData.panelHeightImportWithoutSource;
  }

  init(pid: string) {
    this.projectId = pid;

    this.sourceProjectId = undefined;
    this.sourceEstimate = undefined;
    this.name = undefined;
    this.includeItems = true;
    this.includeTotalsPageItems = true;
    this.clearQuantities = false;
    this.includeWbses = true;
  }
}
