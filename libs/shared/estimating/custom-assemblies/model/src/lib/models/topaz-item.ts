export interface TopazItem {
  id: string;
  itemDescription: string;
  size: string;
  price: number;
  labor: number;
  priceLaborUnit: number;
  priceUnit: number;
  laborUnit: number;
  measureType: MeasureType;
  hasMateria3DImage: boolean;
}

export type MeasureType = 'Count' | 'Length';
