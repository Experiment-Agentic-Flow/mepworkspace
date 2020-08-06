import { Catalog } from '../ticksheet/catalog';

export interface AuditTrailRecord {
  takeoffId?: string;
  id?: string; //matches groupId in canvasObject
  quantity?: number;
  isValid?: boolean;
  systemColor?: string;
  systemId?: string;
  systemName?: string;
  picklistId?: string;
  picklistName?: string;
  jobItem?: boolean;
  itemId?: string;
  flatId?: string;
  fittingEntryId?: string;
  type?: string;
  customItem?: boolean;
  sizeId?: string;
  unitPrice?: number;
  unitLabor?: number;
  itemName?: string;
  materialName?: string;
  itemType?: string;
  manufacturerName?: string;
  userQuantityEdit?: boolean;
  drawingName?: string;
  estimateId?: string;
  priceTotal?: number;
  laborTotal?: number;
  sortOrder?: Date;
  version?: number;
  discountMultiplier?: number;
  netPrice?: number;
  discountMultiplierManuallyChanged?: boolean;
  unitLaborManuallyChanged?: boolean;
  netPriceManuallyChanged?: boolean;
  catalog?: Catalog;
  laborUnits?: LaborUnits;
  catalogueNumber?: string;
  pricePerUnit?: string;
}

export interface RunIncludes {
  drawingId: string;
  system: boolean;
  item: boolean;
  size: boolean;
}

export enum LaborUnits {
  MCAALabor = "MCAA Labor",
  TrimbleLabor = "Trimble Labor",
  UKLabour = "UK Labour",
  CHLabour = "CH Labour"
}
