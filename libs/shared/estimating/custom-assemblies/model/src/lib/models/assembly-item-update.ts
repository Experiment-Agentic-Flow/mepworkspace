import { CalculationBaseType } from "./calculation-base-type";

export interface AssemblyItemUpdate {
    id: string;
    quantity: number;
    frequency: number;
    calculationBase: CalculationBaseType;
    sanitizedProps?: any;
    isQuotedItem?: boolean;
}