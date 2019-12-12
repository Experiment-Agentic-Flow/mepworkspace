import { CostCenterVM } from "./costcenter";
import { CostTypeVM } from "./costtype";
import { WbsVM } from "./wbs";
import { CostDto } from "../dto/cost";
import { WbsTypeVM } from "./wbstype";

export class CostVM {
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
        costCenters: CostCenterVM[] | undefined): CostVM {

        const vm = new CostVM();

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
                  // TODO remove this hack when we can count on some fresh db's being created
                  //@ts-ignore
                vm.costType = systemCostTypes.firstOrDefault(ct => ct.id == "~" + dto.costTypeId);
                }

            if ( ! vm.costType) {
                // TODO remove this hack when we can count on some fresh db's being created
                //@ts-ignore
                vm.costType = systemCostTypes.firstOrDefault(ct => "~" + ct.id == dto.costTypeId);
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

export enum ConversionFlags {
  None = 0,
  ZeroIsOne = 1,
  DoNotRecalc = 2
}
