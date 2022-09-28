export interface TopazItem {
  id: string;
  itemDescription: string;
  size: string;
  price: number;
  labor: number;
  priceLaborUnit: number;
  measureType: 'Count' | 'Length';
}
