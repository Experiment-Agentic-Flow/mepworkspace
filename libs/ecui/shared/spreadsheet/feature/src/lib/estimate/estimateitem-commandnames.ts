// Moved here to avoid cyclic dependencies, since the spreadsheet component and context menu reference this directly
export class EstimateItemCommandNames {
  static get EstimateItemExplorer(): string {
    return 'estimateItem.EstimateItemExplorer';
  }
  static get ChooseBox(): string {
    return 'estimateItem.ChooseBox';
  }
  static get ChooseCrew(): string {
    return 'estimateItem.ChooseCrew';
  }
  static get ChooseWbsItem(): string {
    return 'estimateItem.ChooseWbsItem';
  }
  static get RepriceEstimateItem(): string {
    return 'estimateItem.RepriceEstimateItem';
  }
  static get RepriceCostLibraryItem(): string {
    return 'estimateItem.RepriceCostLibraryItem';
  }
  static get UpdateEstimateItemsFromLinkedMeasurements(): string {
    return 'estimateItem.UpdateEstimateItemsFromLinkedMeasurements';
  }
}
