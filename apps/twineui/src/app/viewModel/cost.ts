import { CostCenterVM } from "./costcenter";
import { CostTypeVM } from "./costtype";
import { WbsVM } from "./wbs";
import { CostDto } from "../dto/cost";

export class CostVM {
    code: string;
    conversion: number;
    unit: string;
    rate: number;
    costAdjustmentMethod: number;
    unitCost: number;
    jobCostCategory: WbsVM;
    costType: CostTypeVM;
    costCenter: CostCenterVM;

    toDto(): CostDto {
        const nameof = <T>(name: keyof T) => name;
        const dto = new CostDto();
        dto.code =  this.code;
        dto.conversion =  this.conversion;
        dto.unitCost =  this.unitCost;
        dto.code =  this.code;
        dto.costTypeId = this.costType ? this.costType.id : undefined;
        dto.costCenterId = this.costCenter ? this.costCenter.id : undefined;
        dto.jobCostCategoryId = this.jobCostCategory ? this.jobCostCategory.id : undefined;
        return dto;
    }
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