import { LaborUnits } from "@hcworkspace/shared/estimating/estimates/model";

export interface AuditView {
  id: string;
  itemId: string;
  auditType: string;
  primaryPayload: string;
  secondaryPayload: string;
}

export class Takeoff {
  sortOrder?: string;
  userQuantityEdit?: boolean;
  discountMultiplierManuallyChanged?: boolean;
  unitLaborManuallyChanged?: boolean;
  netPriceManuallyChanged?: boolean;
  version?: number;
  catalog: string;
  changedLabor?: number;
  unit?: string;
  takeoffId?: string;
  id: string;
  drawingId?: string;
  quantity: number;
  isValid?: boolean;
  systemColor?: string;
  materialName?: string;
  materialIcon?: string;
  systemId?: string;
  systemName: string;
  itemId?: string;
  itemType: string;
  picklistId?: string;
  jobItem?: boolean;
  fittingEntryId?: string;
  type?: string;
  customItem?: boolean;
  sizeId?: string;
  unitPrice?: number;
  unitLabor?: number;
  priceTotal?: number;
  laborTotal?: number;
  isAddition?: boolean;
  itemName: string;
  estimateId?: string;
  manufacturerName?: string;
  discountMultiplier?: number;
  netPrice?: number;
  totalPrice?: number;
  totalLabor?: number;
  picklistName?: string;
  drawingName?: string;
  changedNetPrice?: number;
  changedDiscountMultiplier?: number;
  laborUnits: LaborUnits;
}