import { CalculationBaseType } from "./calculation-base-type";
import { MeasureType } from "./measure-type";

export interface AssemblyItemUpdate {
    id: string;
    quantity: number;
    frequency: number;
    calculationBase: CalculationBaseType;
    measureType: MeasureType;
}