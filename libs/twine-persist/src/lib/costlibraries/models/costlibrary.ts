import { DateTime } from "@grapecity/wijmo";
import { CostCenterDto } from "libs/twine-persist/src/lib/costcenters/models/dto/costcenter";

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
