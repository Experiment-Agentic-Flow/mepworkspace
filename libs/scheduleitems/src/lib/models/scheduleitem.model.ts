export enum QuantityType {
  countBased = "countBased",
  lengthBased = "lengthBased"
}

export class ScheduleItem {
  id: string;
  symbol: string;
  description: string;
  itemTypeId: string;
  labor: number;
  price: number;
  quantityType: QuantityType;
}

export class ScheduleItemType {
  id: string;
  name: string;
}

export const newScheduleItem: ScheduleItem = {
  id: '',
  symbol: '',
  description: '',
  itemTypeId: undefined,
  labor: 0.000,
  price: 0.00,
  quantityType: QuantityType.countBased
}