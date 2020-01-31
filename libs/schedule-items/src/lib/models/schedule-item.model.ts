import { OptimisticUpdate, OptimisticUpdateStatus } from "../+state/schedule-items/schedule-items.reducer";

export enum QuantityType {
  countBased = "CountBased",
  lengthBased = "LengthBased"
}

export class ScheduleItem implements OptimisticUpdate {
  id: string;
  symbol: string;
  description: string;
  itemTypeId: string;
  itemTypeName?: string;
  laborHours: number;
  unitPrice: number;
  quantityType: QuantityType;

  estimateId?: string;
  optimisticStatus?: OptimisticUpdateStatus;
}

