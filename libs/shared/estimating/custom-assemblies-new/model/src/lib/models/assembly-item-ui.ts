import { CalculationBaseType } from "./calculation-base-type";

export interface AssemblyItemUi {
  id: string;
  sourceId: string;
  source: string;
  calculationBase: CalculationBaseType;
  quantity: number;
  frequency: number;
  itemDescription: string;
  size: string;
  price: number;
  labor: number;
  priceUnit: number;
  laborUnit: number;
  hasMateria3DImage: boolean;
}
