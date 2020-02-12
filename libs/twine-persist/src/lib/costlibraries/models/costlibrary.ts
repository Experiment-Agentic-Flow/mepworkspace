import { DateTime } from "wijmo/wijmo";

export interface CostLibraryDto {
  id: string;
  name: string;
  isOnline: boolean;
  lastModified?: DateTime;
  isDefault? : boolean;
  workBreakdownTypeIds?: string[];
}

export interface CostLibraryCreateDto extends CostLibraryDto {
  costCenterNames?: string[];
  enablePricing?: boolean;

  // TODO: Bool for grid/form view
}
