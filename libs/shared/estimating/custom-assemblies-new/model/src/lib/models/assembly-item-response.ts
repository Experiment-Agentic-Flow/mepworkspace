import { CalculationBaseType } from "./calculation-base-type";

export interface AssemblyItemResponse {
  id: string;
  sourceId: string;
  source: number;
  size: string;
  calculationBase: CalculationBaseType;
  quantity: number;
  frequency: number;
}
