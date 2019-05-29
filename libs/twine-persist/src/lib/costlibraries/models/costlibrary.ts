export interface CostLibraryDto {
  id: string;
  name: string;
}

export interface CostLibraryCreateDto extends CostLibraryDto {
  WorkBreakDownTypeIds?: string[];
  costCenterNames?: string[];
  enablePricing?: boolean;
  // TODO: Bool for grid/form view
}
