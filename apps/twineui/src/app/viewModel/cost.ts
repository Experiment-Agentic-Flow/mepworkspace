import { CostCenterVM } from "./costcenter";
import { CostTypeVM } from "./costtype";
import { WbsVM } from "./wbs";

export class CostVM {
    code: string;
    conversion: number;
    unit: string;
    rate: number;
    unitCost: number;
    jobCostCategory: WbsVM;
    costType: CostTypeVM;
    costCenter: CostCenterVM;
}