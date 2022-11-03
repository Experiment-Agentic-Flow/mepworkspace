import { BaseType } from './assembly-item';
import { MeasureType } from './topaz-item';

export interface AssemblyItemView {
  id: string;
  topazId: string;
  itemDescription: string;
  size: string;
  base: BaseType;
  quantity: Quantity;
  price: number;
  labor: number;
  priceLaborUnit: number;
  measureType: MeasureType;
  hasMateria3DImage: boolean;
}

export interface Quantity {
  value: number;
  oldValue: number;
}
