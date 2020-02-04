
export enum QuantityType {
  countBased = "CountBased",
  lengthBased = "LengthBased"
}

export class ScheduleItem {
  id: string;
  symbol: string;
  description: string;
  itemTypeId: string;
  
  laborHours: number;
  unitPrice: number;
  quantityType: QuantityType;

  // Used for lookup optimisation only.
  itemTypeName?: string;
  quantityTypeName?: string;

  estimateId?: string;
  isUsed: boolean;
}

