import { CostCenterDto } from '../../models/dto/costlibraries/costcenter';

export interface CostLibrary {
  id: string; //uniqueid
  name: string;
  isOnline: boolean;
  WorkBreakDownTypeIds?: string[];
  costCenters?: CostCenterDto[];
}

export interface LibraryForSpreadsheet extends CostLibrary {
  costCenters: any[];
}
