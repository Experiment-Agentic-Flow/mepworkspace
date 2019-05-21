export interface CostLibraryDto {
  id: string;
  name: string;
}

export interface CostLibraryCreateDto extends CostLibraryDto {
  WorkBreakDownTypeIds?: string[];
  costCenterNames?: string[];
  // TODO: Bool for grid/form view
}
