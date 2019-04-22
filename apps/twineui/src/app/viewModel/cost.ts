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