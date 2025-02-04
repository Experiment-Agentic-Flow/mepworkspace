import { CalculationBaseType } from "./calculation-base-type";
import { MeasureType } from "./measure-type";

export interface AssemblyItemUi {
  id: string;
  sourceId: string;
  source: string;
  calculationBase: CalculationBaseType;
  measureType: MeasureType;
  quantity: number;
  frequency: number;
  itemDescription: string;
  size: string;
  price: number;
  labor: number;
  priceUnit: number;
  laborUnit: number;
  sanitizedProps?: any;
  catalogNumber: string;
  manufacturerName: string;
  installationType: string;
  color: string;
  material: string;
  finish: string;
  assemblyCategory: string;
}
