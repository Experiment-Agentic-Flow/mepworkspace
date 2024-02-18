export interface TopazItem {
  id: string;
  itemDescription: string;
  size: string;
  price: number;
  labor: number;
  priceUnit: number;
  laborUnit: number;
  measureType: MeasureType;
  hasMateria3DImage: boolean;
}

export enum MeasureType { Count = 'Count', Length = 'Length' };
