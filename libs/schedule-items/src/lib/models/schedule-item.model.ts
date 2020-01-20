import { OptimisticUpdate } from "../+state/schedule-items/schedule-items.reducer";

export enum QuantityType {
  countBased = "countBased",
  lengthBased = "lengthBased"
}

export class ScheduleItem implements OptimisticUpdate {
  id: string;
  symbol: string;
  description: string;
  itemTypeId: string;
  labor: number;
  price: number;
  quantityType: QuantityType;

  estimateId?: string;
  pending?: boolean;
}

export class ScheduleItemType implements OptimisticUpdate {
  id: string;
  name: string;
  
  estimateId?: string;
  pending?: boolean;
}