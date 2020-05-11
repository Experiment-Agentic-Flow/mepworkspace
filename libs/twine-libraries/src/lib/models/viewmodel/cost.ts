import { CostCenter as CostCenterVM } from "./costcenter";
import { CostType as CostTypeVM } from "./costtype";
import { Wbs as WbsVM } from "../../../../../work-breakdown-structures/src/lib/models/viewmodel/wbs";
import { CostDto } from "../../../../../twine-persist/src/lib/costlibraries/models/dto/cost";
import { WbsType as WbsTypeVM } from "../../../../../work-breakdown-structures/src/lib/models/viewmodel/wbstype";

export class Cost {
    code: string;
    conversion: number;
    unit: string;
    rate: number;
    quantityAdjustment: number;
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
        dto.rate =  this.rate;
        dto.quantityAdjustment =  this.quantityAdjustment;
        dto.code =  this.code;
        dto.costTypeId = this.costType ? this.costType.id : undefined;
        dto.costCenterId = this.costCenter ? this.costCenter.id : undefined;
        dto.jobCostCategoryId = this.jobCostCategory ? this.jobCostCategory.id : undefined;
        return dto;
    }

    static fromDto(
        dto: CostDto,
        systemWbsTypes: WbsTypeVM[],
        systemCostTypes: CostTypeVM[] | undefined,
        costCenters: CostCenterVM[] | undefined): Cost {

        const vm = new Cost();

        Object.keys(dto).forEach(key =>{
            if ( ! key.endsWith("Id"))
                vm[key] = dto[key];
        });
        if (dto.jobCostCategoryId) {
          //@ts-ignore
            const jccWbsType = systemWbsTypes.firstOrDefault(wbsType => wbsType.isJobCostCategory == true);
            if (jccWbsType && jccWbsType.wbses)
                vm.jobCostCategory = jccWbsType.wbses.firstOrDefault(jcc => jcc.id == dto.jobCostCategoryId);
        }

        if (dto.costCenterId && costCenters) {
          //@ts-ignore
            vm.costCenter = costCenters.firstOrDefault(cc => cc.id == dto.costCenterId);
        }

        if (dto.costTypeId && systemCostTypes) {
          //@ts-ignore
            vm.costType = systemCostTypes.firstOrDefault(ct => ct.id == dto.costTypeId);
            if ( ! vm.costType) {
                console.log("Failed to find  costType with id '" + dto.costTypeId);
            }
        }

        return vm;
    }
}

export enum AdjustmentMethod {
    None = 0,
    Multiply = 1,
    MarkupPercent = 2,
    MarkupAmount = 3,
    DiscountPercent = 4,
    DiscountAmount = 5,
    MarginPercent = 6,
    MultiplyZeroToOne = 7
}

// export enum ConversionFlags {
//   None = 0,
//   ZeroIsOne = 1,
//   DoNotRecalc = 2
// }

// export enum QuantityFlags {
//   None = 0,
//   IsTotalizable = 4,
// }

export enum CostTypeFlags {
  None = 0,
    ConversionZeroIsOne = 1,
    ConversionDoNotRecalc = 2,
    QuantityIsNotTotalizable = 4,
    HasRate = 8,
   
    IsDefaultCostType = 64,      // future use, if we allow users UI to this
}
