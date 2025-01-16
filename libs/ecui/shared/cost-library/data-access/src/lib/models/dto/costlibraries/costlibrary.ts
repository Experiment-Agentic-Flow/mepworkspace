import { DateTime } from "@mescius/wijmo";
import { CostCenterDto } from "../costlibraries/costcenter";

export interface CostLibraryDto {
  id: string;
  name: string;
  isOnline: boolean;
  lastModified?: DateTime;
  isDefault? : boolean;
  workBreakdownTypeIds?: string[];
  costCenters?: CostCenterDto[];
}

export interface CostLibraryCreateDto extends CostLibraryDto {
  costCenterNames?: string[];
  enablePricing?: boolean;
  // TODO: Bool for grid/form view
}
