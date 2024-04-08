export interface TopazItem {
  id: string;
  itemDescription: string;
  size: string;
  price: number;
  labor: number;
  priceUnit: number;
  laborUnit: number;
  measureType: MeasureType;
}

export enum MeasureType { Count = 'Count', Length = 'Length' };
