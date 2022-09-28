export interface AssemblyItemView {
  id: string;
  topazId: string;
  itemDescription: string;
  size: string;
  base: 'Count' | 'Length';
  quantity: number;
  price: number;
  labor: number;
  priceLaborUnit: number;
  measureType: 'Count' | 'Length';
  has3DImage: boolean;
  oldQuantity: number;
}
