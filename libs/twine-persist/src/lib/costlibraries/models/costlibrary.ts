export interface CostLibraryDto {
  id: string;
  name: string;
  status: boolean;
}

export interface CostLibraryCreateDto extends CostLibraryDto {
  systemWbsIds?: string[];
  costCenterNames?: string[];
  enablePricing?: boolean;
  // TODO: Bool for grid/form view
}
