export interface CostLibraryDto {
  id: string;
  name: string;
}

export interface CostLibraryCreateDto extends CostLibraryDto {
  systemWbsIds?: string[];
  costCenterNames?: string[];
  enablePricing?: boolean;
  // TODO: Bool for grid/form view
}
