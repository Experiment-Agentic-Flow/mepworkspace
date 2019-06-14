import { CostCenterVM } from "./costcenter";
import { CostTypeVM } from "./costtype";
import { WbsVM } from "./wbs";

export class CostVM {
    code: string;
    conversion: number;
    quantityAdjustmentMethod: number;
    unit: string;
    rate: number;
    costAdjustmentMethod: number;
    unitCost: number;
    jobCostCategory: WbsVM;
    costType: CostTypeVM;
    costCenter: CostCenterVM;
}

export enum AdjustmentMethod {
    none = 0,
    multiply = 1,
    markupPercent = 2,
    markupAmount = 3,
    discountPercent = 4,
    discountAmount = 5,
    marginPercent = 6
}