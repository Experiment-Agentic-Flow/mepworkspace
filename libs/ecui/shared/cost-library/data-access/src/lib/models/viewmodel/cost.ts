import { CostType as CostTypeVM } from '../../../../../../cost-types/data-access/src/lib/models/viewmodel/costtype';
import {  WbsType as WbsTypeVM } from 'libs/ecui/twineui/work-breakdown-structures/data-access/src/lib/models/viewmodel/wbstype';
import { Wbs as WbsVM } from 'libs/ecui/twineui/work-breakdown-structures/data-access/src/lib/models/viewmodel/wbs';
//TODO: Import should start with @hcworkspace/ecui/
import { CostCenter as CostCenterVM } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { FlagField, RepositoryById } from '@hcworkspace/ecui/utils-common';
//import { ConversionUnitKey } from '@hcworkspace/ecui/twineui/estimates/feature';

export class Cost {
  static readonly updatableFieldNames = ["conversionByUnit","rate","unitCost","conversionUnit"];  
  static readonly updatableFieldNamesForMaterial = ["conversion","rate","unitCost","unit","quantityAdjustment"];  
  static readonly importableFieldNames = ["conversionByUnit","rate","unitCost","conversionUnit"];  
  static readonly importableFieldNamesForMaterial = ["conversion","rate","unitCost","unit","quantityAdjustment"];  

  code: string;
  conversion: number;
  flags: number;
  unit: string;
  rate: number;
  quantityAdjustment: number;
  unitCost: number;
  //total: number;
  jobCostCategory: WbsVM;
  costType: CostTypeVM;
  costCenter: CostCenterVM;

  // get costItemFlags(): number {
  //   return this.flags;
  // }

  // set costItemFlags(value: number)  {
  //   this.flags = value;
  // }

  get conversionInverted(): number {
    if (this.conversion)
        return 1 / this.conversion;
    else
        return this.conversion ?? 0;
  }

  set conversionInverted(value: number) {
      if (value)
          this.conversion = 1 / value;
      else
          this.conversion = 0;
  }

  get conversionByUnit(): number {
      if (FlagField.testFlag(this.flags, CostItemFlags.showConversionInverted))
          return this.conversionInverted;
      else
          return this.conversion;
  }

  set conversionByUnit(value: number) {
      if (FlagField.testFlag(this.flags, CostItemFlags.showConversionInverted))
          this.conversionInverted = value;
      else
          this.conversion = value;
  }

  set conversionByUnitIsInverted(value: boolean) {
      this.flags = FlagField.setOrClearFlag(this.flags, CostItemFlags.showConversionInverted, value);
  }

  get conversionByUnitIsInverted(): boolean {
      return FlagField.testFlag(this.flags, CostItemFlags.showConversionInverted);
  }

  get conversionUnit(): string {
      return this.conversionByUnitIsInverted ? ConversionUnitKey.QtyPerTime : ConversionUnitKey.TimePerQty;
  }

  set conversionUnit(value: string) {
    if (value === ConversionUnitKey.QtyPerTime)
      this.conversionByUnitIsInverted = true;
    else if (value === ConversionUnitKey.TimePerQty)
      this.conversionByUnitIsInverted = false;
  }


  // static isCostItemEmpty(cost: Cost): boolean {
  //   return !cost.code && !cost.conversion && !cost.unit && !cost.unitCost && !cost.rate && !cost.quantityAdjustment;
  // }

  static fromDto(
    dto: CostDto,
    systemWbsTypes: WbsTypeVM[] | RepositoryById<WbsTypeVM>,
    systemCostTypes: CostTypeVM[] | undefined,
    costCenters: CostCenterVM[] | undefined
  ): Cost {
    const vm = new Cost();

    Object.keys(dto).forEach(key => {
      if (!key.endsWith('Id')) vm[key] = dto[key];
    });

    // TODO: when costLibraryService is updated, we do not need this.
    vm.flags = dto.flags ?? 0;

    if (dto.jobCostCategoryId) {
      //@ts-ignore
      const jccWbsType = systemWbsTypes.firstOrDefault(wbsType => wbsType.isJobCostCategory === true);
      if (jccWbsType && jccWbsType.wbses)
        vm.jobCostCategory = jccWbsType.wbses.firstOrDefault(jcc => jcc.id === dto.jobCostCategoryId);
    }

    if (dto.costCenterId && costCenters) {
      //@ts-ignore
      vm.costCenter = costCenters.firstOrDefault(cc => cc.id === dto.costCenterId);
    }

    if (dto.costTypeId && systemCostTypes) {
      //@ts-ignore
      vm.costType = systemCostTypes.firstOrDefault(ct => ct.id === dto.costTypeId);
      if (!vm.costType) {
        console.log("Failed to find  costType with id '" + dto.costTypeId);
      }
    }

    return vm;
  }

  toDto(): CostDto {
    const nameof = <T>(name: keyof T) => name;
    const dto = new CostDto();
    dto.code = this.code;
    dto.conversion = this.conversion;
    // when we have updated the costLibraryService
    //dto.flags = this.flags;
    dto.unitCost = this.unitCost;
    dto.rate = this.rate;
    dto.quantityAdjustment = this.quantityAdjustment;
    dto.code = this.code;
    dto.costTypeId = this.costType ? this.costType.id : undefined;
    dto.costCenterId = this.costCenter ? this.costCenter.id : undefined;
    dto.jobCostCategoryId = this.jobCostCategory ? this.jobCostCategory.id : undefined;
    return dto;
  }
}

// these are duplicated in costItem.ts - should movee to a central location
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

// these are duplicated in costItem.ts - should movee to a central location
export enum CostItemFlags {
  None = 0,
  showConversionInverted = 1,
}

export enum ConversionUnitKey {
  TimePerQty = "T/Q",
  QtyPerTime = "Q/T",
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
  HasUnit = 16,
  IsDefaultCostType = 64 // future use, if we allow users UI to this
}

// info that will help the analytics folks
export enum CostCategory {
    None = '',
    Labor = 'labor',
    Material = 'material',
    Equipment = 'equipment',
    Subcontractor = 'subcontractor',
    Other = 'other'
  }
  
