import { CostTypeDto } from './cost-type-dto';
import { FieldUtils } from '@hcworkspace/ecui/utils-common';
import { CostCategory } from './cost-category';

export enum CostTypeFlags {
  None = 0,
  ConversionZeroIsOne = 1,
  ConversionDoNotRecalc = 2,
  QuantityIsNotTotalizable = 4,
  HasRate = 8,
  HasUnit = 16,
  IsDefaultCostType = 64,
}

export enum AdjustmentMethod {
  None = 0,
  Multiply = 1,
  MarkupPercent = 2,
  MarkupAmount = 3,
  DiscountPercent = 4,
  DiscountAmount = 5,
  MarginPercent = 6,
  MultiplyZeroToOne = 7,
}

export enum CostItemFlags {
  None = 0,
  showConversionInverted = 1,
}

export enum ConversionUnitKey {
  TimePerQty = 'T/Q',
  QtyPerTime = 'Q/T',
}

// this local class is just to increase readability of the utility static classes below
class MinimalCostCenter {
  name: string;
}

// this local class is just to increase readability of the utility static classes below
class MinimalCost {
  costType: CostType;
  costCenter: MinimalCostCenter;
}

// this local class is just to increase readability of the utility static classes below
class FlagField {
  static testFlag(value: number, flag: number): boolean {
    return (value & flag) !== 0;
  }
}

export class CostType {
  static displayNamePrefix = 'displayName';
  // Must match server's
  static iconNames = {
    Labor: 'user',
    Equipment: 'equipment_cost',
    Material: 'material_cost',
    Subcontractor: 'hard_hat',
    Other: 'other_cost',
  };

  id: string;
  code: string;
  name: string;
  order: number;
  costCategory: string;
  iconName: string;
  lastModified: Date;
  quantityAdjustmentMethod: number;
  costAdjustmentMethod: number;
  conversionFlags: number;
  displayNameCode: string;
  displayNameRateTableDatabaseName: string;
  displayNameRateTableName: string;
  displayNameRateTableColumnName: string;
  displayNameConversion: string;
  displayNameConversionAdjusted: string;
  displayNameConversionUnit: string;
  displayNameQuantity: string;
  displayNameQuantityAdjustment: string;
  displayNameQuantityAdjustmentMethod: string;
  displayNameQuantityAdjusted: string;
  displayNameUnit: string;
  displayNameRate: string;
  displayNameCostAdjustment: string;
  displayNameCostAdjustmentMethod: string;
  displayNameRateAdjusted: string;
  displayNameUnitCost: string;
  displayNameUnitCostAdjusted: string;
  displayNameTotal: string;
  displayNameTotalAdjusted: string;
  displayNameGrossUnitCost: string;
  displayNameGrossTotal: string;
  isDeleted?: boolean;

  isLocked?: boolean;

  static fromDto(dto: CostTypeDto): CostType {
    const vm = new CostType();
    vm.loadFromDto(dto);
    return vm;
  }

  loadFromDto(dto: CostTypeDto) {
    this.id = dto.id;
    this.code = dto.code;
    this.name = dto.name;
    this.order = dto.order;
    this.iconName = dto.iconName;
    this.costCategory = dto.costCategory;
    this.lastModified = dto.lastModified;
    this.quantityAdjustmentMethod = dto.quantityAdjustmentMethod;
    this.costAdjustmentMethod = dto.costAdjustmentMethod;
    this.conversionFlags = dto.conversionFlags;
    if (this.conversionFlags === undefined) {
      this.conversionFlags = 0;
    }

    Object.keys(dto).forEach((key) => {
      if (key.startsWith(CostType.displayNamePrefix)) {
        this[key] = dto[key];
      }
    });

    this.isDeleted = dto.isDeleted;
  }

  toDto(): CostTypeDto {
    const dto = new CostTypeDto();
    dto.id = this.id;
    dto.code = this.code;
    dto.name = this.name;
    dto.order = this.order;
    dto.iconName = this.iconName;
    dto.costCategory = this.costCategory;
    dto.lastModified = this.lastModified;
    dto.quantityAdjustmentMethod = this.quantityAdjustmentMethod;
    dto.costAdjustmentMethod = this.costAdjustmentMethod;
    dto.conversionFlags = this.conversionFlags;
    if (dto.conversionFlags === undefined) {
      dto.conversionFlags = 0;
    }

    // TODO: remove someday: fix buggy material cost types
    if (
      FlagField.testFlag(dto.conversionFlags, CostTypeFlags.ConversionDoNotRecalc) &&
      !FlagField.testFlag(dto.conversionFlags, CostTypeFlags.HasUnit)
    ) {
      dto.conversionFlags = dto.conversionFlags | CostTypeFlags.HasUnit;
    }

    Object.keys(this).forEach((key) => {
      if (key.startsWith(CostType.displayNamePrefix)) {
        dto[key] = this[key];
      }
    });

    return dto;
  }

  //}

  //export class CostTypeUtils {
  // This goes through an items's field's of the form displayNameXXX and returns that value of the one
  // that matches the passsed-in fieldname (case insensitive).  For example, the fieldName "conversion" would match the
  // property "displayNameConversion" and return the value of that property.
  // Return undefined if no matching defined entry is found
  static displayNameFromFieldName(item: Object, fieldName: string): string | undefined {
    const lookFor = FieldUtils.toLocaleLowerCase(CostType.displayNamePrefix + fieldName);

    const match = Object.keys(item).find((key) => FieldUtils.toLocaleLowerCase(key) === lookFor);

    if (match) {
      const displayName = item[match];
      if (displayName && typeof displayName === 'string') {
        return displayName;
      }
    }

    return undefined;
  }

  static composeCostPath(
    costType: { code: string } | string,
    costCenter?: MinimalCostCenter | string,
    fieldNameOpt?: string
  ): string {
    let path = 'costs.';

    path += CostType.composeCostKey(costType, costCenter);

    if (fieldNameOpt) {
      path += '.' + fieldNameOpt;
    }

    return path;
  }

  static composeCostKey(costType: { code: string } | string, costCenter?: MinimalCostCenter | string): string {
    const costTypeCode = typeof costType === 'string' ? costType : costType.code;
    let costCenterName = '';
    let key = '';

    if (costCenter) {
      costCenterName = typeof costCenter === 'string' ? costCenter : costCenter.name;
    }

    if (costCenter) {
      key += costTypeCode + '@' + costCenterName;
    } else {
      key += costTypeCode;
    }

    return key;
  }

  static decomposeCostKey(key: string): string[] {
    return key.split('@');
  }

  get hasHours(): boolean {
    return (
      this.costCategory === CostCategory.Labor ||
      this.costCategory === CostCategory.Equipment ||
      this.costCategory === CostCategory.Subcontractor
    );
  }

  // TODO: fix the bug that this is covering up
  static iconNameToCostCategory(iconName: string): string {
    if (iconName === CostType.iconNames.Labor) {
      return CostCategory.Labor;
    }

    if (iconName === CostType.iconNames.Equipment) {
      return CostCategory.Equipment;
    }

    if (iconName === CostType.iconNames.Material) {
      return CostCategory.Material;
    }

    if (iconName === CostType.iconNames.Subcontractor) {
      return CostCategory.Subcontractor;
    }

    if (iconName === CostType.iconNames.Other) {
      return CostCategory.Other;
    }

    return CostCategory.None;
  }

  // This resolves cost objects that contain costcenter references as well.  So if you have a costs object that
  // contains "Labor@West" and "Labor@East" and "Material@West" and "Material@East", the resulting array will just
  // contain one entry of "Labor" and one entry of "Material".  In the future we might even support the notion of a costs object
  // containing something like "Labor@West" and "Labor@East" and "Material".  In this case  the reult would be the same: the
  // resulting array will just contain one entry of "Labor" and one entry of "Material".
  static getCostTypeCodesFromCosts(costs: { [costTypeCode: string]: object }): string[] {
    const costCodes: string[] = [];
    Object.keys(costs).forEach((costCode) => {
      const parts = CostType.decomposeCostKey(costCode);

      if (costCodes.indexOf(parts[0]) < 0) {
        costCodes.push(parts[0]);
      }
    });

    return costCodes;
  }

  static costCenterSwitchInItemCosts(
    costs: { [costTypeCode: string]: MinimalCost },
    costCenter: MinimalCostCenter,
    oldName: string
  ) {
    const newName = costCenter ? costCenter.name : undefined;
    const costTypesInUse: CostType[] = [];

    // figure out which cost types are in use for this item
    Object.keys(costs).forEach((key) => {
      const costItem = costs[key];
      const costType = costItem.costType as CostType;
      if (!costTypesInUse.includes(costType)) {
        costTypesInUse.push(costType);
      }
    });

    costTypesInUse.forEach((costType) => {
      const costKeyOld = CostType.composeCostKey(costType, oldName);
      const costKeyNew = CostType.composeCostKey(costType, newName);

      // move the data in the viewmodels
      costs[costKeyNew] = costs[costKeyOld];
      if (costs[costKeyOld]) {
        delete costs[costKeyOld];
      }

      const costItem = costs[costKeyNew];
      costItem.costCenter = costCenter;
    });
  }

  static costCenterAddToItemCosts(
    costs: { [costTypeCode: string]: MinimalCost },
    costCenter: MinimalCostCenter,
    costFactory: () => { costType: CostType; costCenter: MinimalCostCenter }
  ) {
    const costTypesInUse: CostType[] = [];

    Object.keys(costs).forEach((key) => {
      const costItem = costs[key];
      const costType = costItem.costType as CostType;
      if (!costTypesInUse.includes(costType)) {
        costTypesInUse.push(costType);
      }
    });

    costTypesInUse.forEach((costType) => {
      const costKey = CostType.composeCostKey(costType, costCenter);
      const costItem = costFactory();
      costItem.costType = costType;
      costItem.costCenter = costCenter;
      costs[costKey] = costItem;
    });
  }

  static costCenterRenameInItem(
    costs: { [costTypeCode: string]: MinimalCost },
    costCenter: MinimalCostCenter,
    oldName: string
  ) {
    const newName = costCenter.name;
    const costTypesInUse: CostType[] = [];

    // figure out which cost types are in use for this item
    Object.keys(costs).forEach((key) => {
      const costItem = costs[key];
      const costType = costItem.costType as CostType;
      if (!costTypesInUse.includes(costType)) {
        costTypesInUse.push(costType);
      }
    });

    costTypesInUse.forEach((costType) => {
      const costKeyOld = CostType.composeCostKey(costType, oldName);
      const costKeyNew = CostType.composeCostKey(costType, newName);

      // move the data in the viewmodels
      costs[costKeyNew] = costs[costKeyOld];
      if (costs[costKeyOld]) {
        delete costs[costKeyOld];
      }
    });
  }

  static costCenterDeleteFromItemCosts(costs: { [costTypeCode: string]: MinimalCost }, name: string) {
    const costTypesInUse: CostType[] = [];

    Object.keys(costs).forEach((key) => {
      const costItem = costs[key];
      const costType = costItem.costType;
      if (!costTypesInUse.includes(costType)) {
        costTypesInUse.push(costType);
      }
    });

    costTypesInUse.forEach((costType) => {
      const costKey = CostType.composeCostKey(costType, name);
      if (costs[costKey]) {
        delete costs[costKey];
      }
    });
  }

  // Remove any deleted costTypes that have the same code as any non-deleted costType.
  // Deleted cost types with their own unique code should stay.
  // Deleted Cost Types will get their 'order' updated so that they follow after all the nondeleted costTypes.  That way if
  // you are searching through the cost types for some sort of matching element, you will find a non-deleted element
  // before you find a similar deleted element.
  // Also fixup old Labor and Equip cost types to inclide the "code" field
  // NOTE: this does the work inside the array you passed in!
  static cleanupCostTypes(
    costTypes: {
      code: string;
      order: number;
      costCategory: string;
      displayNameCode: string;
      displayNameRateTableDatabaseName: string;
      displayNameRateTableName: string;
      displayNameRateTableColumnName: string;
      displayNameCostAdjustmentMethod: string;
      displayNameConversionUnit: string;
      displayNameUnit: string;
      displayNameQuantityAdjusted: string;
      lastModified: Date;
      isDeleted?: boolean;
    }[]
  ): void {
    let costTypesNonDeleted = costTypes.filter((costType) => !costType.isDeleted);
    let costTypesDeleted = costTypes
      .filter((costType) => costType.isDeleted)
      .sort((a, b) => a.lastModified.valueOf() - b.lastModified.valueOf());
    let orderMax = 0;

    // fix old cost types for crews and equipment
    costTypes.forEach((ct) => {
      if (ct.costCategory == CostCategory.Labor && !ct.displayNameCode) {
        console.log('cost type not up to date: ct.costCategory == CostCategory.Labor && ! ct.displayNameCode');
        ct.displayNameCode = 'Crew';
      }

      if (ct.costCategory == CostCategory.Labor && !ct.displayNameRateTableDatabaseName) {
        console.log(
          'cost type not up to date: ct.costCategory == CostCategory.Labor && ! ct.displayNameRateTableDatabaseName'
        );
        ct.displayNameRateTableDatabaseName = 'Rate Table Database Name';
      }

      if (ct.costCategory == CostCategory.Labor && !ct.displayNameRateTableName) {
        console.log('cost type not up to date: ct.costCategory == CostCategory.Labor && ! ct.displayNameRateTableName');
        ct.displayNameRateTableName = 'Rate Table Name';
      }

      if (ct.costCategory == CostCategory.Labor && !ct.displayNameRateTableColumnName) {
        console.log(
          'cost type not up to date: ct.costCategory == CostCategory.Labor && ! ct.displayNameRateTableColumnName'
        );
        ct.displayNameRateTableColumnName = 'Rate Table Column Name';
      }

      if (ct.costCategory == CostCategory.Equipment && !ct.displayNameCode) {
        console.log('cost type not up to date: ct.costCategory == CostCategory.Equipment && ! ct.displayNameCode');
        ct.displayNameCode = 'Fleet';
      }

      if (ct.costCategory != CostCategory.Material && ct.displayNameUnit) {
        console.log('cost type not up to date: ct.costCategory == CostCategory.Material && ct.displayNameUnit');
        ct.displayNameUnit = undefined;
      }

      if (ct.costCategory === CostCategory.Labor && !ct.displayNameConversionUnit) {
        console.log(
          'cost type not up to date: ct.costCategory == CostCategory.Labor && ! ct.displayNameConversionUnit'
        );
        ct.displayNameConversionUnit = 'Productivity Unit';
      }

      if (ct.costCategory === CostCategory.Equipment && !ct.displayNameConversionUnit) {
        console.log(
          'cost type not up to date: ct.costCategory == CostCategory.Equipment && ! ct.displayNameConversionUnit'
        );
        ct.displayNameConversionUnit = 'Productivity Unit';
      }
      if (ct.costCategory === CostCategory.Subcontractor && !ct.displayNameConversionUnit) {
        console.log(
          'cost type not up to date: ct.costCategory == CostCategory.Subcontractor && ! ct.displayNameConversionUnit'
        );
        ct.displayNameConversionUnit = 'Productivity Unit';
      }

      if (ct.costCategory === CostCategory.Labor && !ct.displayNameQuantityAdjusted) {
        console.log(
          'cost type not up to date: ct.costCategory == CostCategory.Labor && ! ct.displayNameQuantityAdjusted'
        );
        ct.displayNameQuantityAdjusted = 'Hours - Factored';
      }

      if (ct.costCategory === CostCategory.Equipment && !ct.displayNameQuantityAdjusted) {
        console.log(
          'cost type not up to date: ct.costCategory == CostCategory.Labor && ! ct.displayNameQuantityAdjusted'
        );
        ct.displayNameConversionUnit = 'Hours - Factored';
      }

      if (ct.costCategory === CostCategory.Subcontractor && !ct.displayNameQuantityAdjusted) {
        console.log(
          'cost type not up to date: ct.costCategory == CostCategory.Labor && ! ct.displayNameQuantityAdjusted'
        );
        ct.displayNameConversionUnit = 'Hours - Factored';
      }
    });

    // fix old cost types to add displayNameCostAdjustmentMethod
    costTypes.forEach((ct) => {
      if (!ct.displayNameCostAdjustmentMethod) {
        console.log(
          'cost type not up to date: ct.costCategory == ' + ct.costCategory + ' && ! ct.displayNameCostAdjustmentMethod'
        );
      }
      ct.displayNameCostAdjustmentMethod = 'Adjustment Method';
    });

    costTypesNonDeleted.forEach((ct) => {
      if (ct.order > orderMax) {
        orderMax = ct.order;
      }
    });

    costTypes.clear();
    costTypesNonDeleted.forEach((ct) => costTypes.push(ct));
    costTypesDeleted.forEach((deleteCostType) => {
      if (!costTypesNonDeleted.find((c) => c.code == deleteCostType.code)) {
        deleteCostType.order = ++orderMax;
        costTypes.push(deleteCostType);
      }
    });

    costTypes.sort((a, b) => a.order - b.order);
  }
}
