import { CostType as CostTypeVM } from '@hcworkspace/ecui/shared/cost-types/model';
import { CostItemFlags, ConversionUnitKey } from '@hcworkspace/ecui/shared/cost-types/model';
import { WbsItem, WbsType } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { CostCenter as CostCenterVM } from './costcenter';
import { FlagField, RepositoryById } from '@hcworkspace/ecui/utils-common';
import { CostDto } from '../dto/costlibraries/cost';

export class Cost {
  code: string;
  conversion: number;
  flags: number;
  unit: string;
  rate: number;
  quantityAdjustment: number;
  unitCost: number;
  jobCostCategory: WbsItem;
  costType: CostTypeVM;
  costCenter: CostCenterVM;

  get conversionInverted(): number {
    if (this.conversion) {
      return 1 / this.conversion;
    } else {
      return this.conversion ?? 0;
    }
  }

  set conversionInverted(value: number) {
    if (value) {
      this.conversion = 1 / value;
    } else {
      this.conversion = 0;
    }
  }

  get conversionByUnit(): number {
    if (FlagField.testFlag(this.flags, CostItemFlags.showConversionInverted)) {
      return this.conversionInverted;
    } else {
      return this.conversion;
    }
  }

  set conversionByUnit(value: number) {
    if (FlagField.testFlag(this.flags, CostItemFlags.showConversionInverted)) {
      this.conversionInverted = value;
    } else {
      this.conversion = value;
    }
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
    if (value === ConversionUnitKey.QtyPerTime) {
      this.conversionByUnitIsInverted = true;
    } else if (value === ConversionUnitKey.TimePerQty) {
      this.conversionByUnitIsInverted = false;
    }
  }

  static fromDto(
    dto: CostDto,
    systemWbsTypes: WbsType[] | RepositoryById<WbsType>,
    systemCostTypes: CostTypeVM[] | undefined,
    costCenters: CostCenterVM[] | undefined
  ): Cost {
    const vm = new Cost();

    Object.keys(dto).forEach((key) => {
      if (!key.endsWith('Id')) {
        vm[key] = dto[key];
      }
    });

    // TODO: when costLibraryService is updated, we do not need this.
    vm.flags = dto.flags ?? 0;

    if (dto.jobCostCategoryId) {
      //@ts-ignore
      const jccWbsType = systemWbsTypes.find((wbsType) => wbsType.isJobCostCategory === true);
      if (jccWbsType && jccWbsType.wbsItems) {
        vm.jobCostCategory = jccWbsType.wbsItems.find((jcc) => jcc.id === dto.jobCostCategoryId);
      }
    }

    if (dto.costCenterId && costCenters) {
      //@ts-ignore
      vm.costCenter = costCenters.find((cc) => cc.id === dto.costCenterId);
    }

    if (dto.costTypeId && systemCostTypes) {
      //@ts-ignore
      vm.costType = systemCostTypes.find((ct) => ct.id === dto.costTypeId);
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
