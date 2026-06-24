import { MEPEstimateDto } from '@hcworkspace/ecui/shared/estimates/data-access';
import { FieldPath } from '@hcworkspace/ecui/utils-common';

export class DuplicateEstimateData {
  sourceEstimate: MEPEstimateDto;
  name: string;
  includeItems = true;
  includeTotalsPageItems = true;
  clearQuantities = false;
  includeWbses = true;

  includeItemsFieldName = FieldPath.nameof<DuplicateEstimateData>("includeItems");
  clearQuantitiesFieldName = FieldPath.nameof<DuplicateEstimateData>("clearQuantities");
  includeWbsesFieldName = FieldPath.nameof<DuplicateEstimateData>("includeWbses");
  includeTotalsPageItemsFieldName = FieldPath.nameof<DuplicateEstimateData>("includeTotalsPageItems");

  static readonly panelHeight = 340;

  get panelHeight() {
    return DuplicateEstimateData.panelHeight;
  }

  init(sourceEstimate: MEPEstimateDto) {
    this.sourceEstimate = sourceEstimate;
    this.name = undefined;
    this.includeItems = true;
    this.includeTotalsPageItems = true;
    this.clearQuantities = false;
    this.includeWbses = true;
  }
}
