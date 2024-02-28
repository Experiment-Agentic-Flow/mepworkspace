import { CalculationBaseType } from "./calculation-base-type";

export interface AssemblyItem {
  id: string;
  sourceId: string;
  source: string;
  size: string;
  calculationBase: CalculationBaseType;
  quantity: number;
  frequency: number;
}
