import { CalculationBaseType } from './calculation-base-type';
import { MeasureType } from './topaz-item';

export interface AssemblyItemView {
  id: string;
  topazId: string;
  itemDescription: string;
  size: string;
  base: CalculationBaseType;
  quantity: Quantity;
  price: number;
  labor: number;
  measureType: MeasureType;
  hasMateria3DImage: boolean;
}

export interface Quantity {
  value: number;
  oldValue: number;
}
