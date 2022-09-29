export interface AssemblyItemView {
  id: string;
  topazId: string;
  itemDescription: string;
  size: string;
  base: 'Count' | 'Length';
  quantity: Quantity;
  price: number;
  labor: number;
  priceLaborUnit: number;
  measureType: 'Count' | 'Length';
  hasMateria3DImage: boolean;
}

export interface Quantity {
  value: number;
  oldValue: number;
}
