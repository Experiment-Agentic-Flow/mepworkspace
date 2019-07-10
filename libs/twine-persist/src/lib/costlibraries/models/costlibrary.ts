import { DateTime } from "wijmo/wijmo";

export interface CostLibraryDto {
  id: string;
  name: string;
  isOnline: boolean;
  lastModified?: DateTime;
}

export interface CostLibraryCreateDto extends CostLibraryDto {
  WorkBreakDownTypeIds?: string[];
  costCenterNames?: string[];
  enablePricing?: boolean;
  
  // TODO: Bool for grid/form view
}
