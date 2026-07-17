import { CostType } from '@hcworkspace/ecui/shared/cost-types/model';
import { Cost as CostItem } from '@hcworkspace/ecui/shared/cost-library/data-access';

// this class helps build arrays of costtype icons (icon name strings, actually) in
// a way helpful for displaying as "column array" images, so you will get something like
// ["user", "", "", "", ""] or
// ["", "equipment_cost", "", "", ""] or
// ["", "", "material_cost", "", ""] or
// ["user", "", "material_cost", "", ""]
// where each cost category has a fixed slot
export class CostTypeIconUtils {
  public iconIndexesByCostTypeCode: { [costTypeCode: string]: number } = {};
  public iconsInOrder: string[] = [];

  public costTypeCodes: string[] = [];

  constructor(costTypes: CostType[]) {
    costTypes?.forEach((ct) => {
      let index = this.iconsInOrder.indexOf(ct.iconName);
      if (index < 0) {
        index = this.iconsInOrder.length;
        this.iconsInOrder.push(ct.iconName);
      }
      this.iconIndexesByCostTypeCode[ct.code] = index;
    });
  }

  iconsFromCostItemsByCode(costItemsByCode: { [costTypeCode: string]: any }): string[] {
    let iconsInOrder: string[] = [];
    this.iconsInOrder.forEach((icon) => iconsInOrder.push(''));

    Object.keys(costItemsByCode).forEach((key) => {
      const parts = CostType.decomposeCostKey(key);
      const costCode = parts[0];
      const index = this.iconIndexesByCostTypeCode[costCode];
      if (index >= 0) {
        iconsInOrder[index] = this.iconsInOrder[index];
      }
    });

    return iconsInOrder;
  }

  iconsFromCostItems(costItems: CostItem[]): string[] {
    let iconsInOrder: string[] = [];
    this.iconsInOrder.forEach((icon) => iconsInOrder.push(''));

    costItems.forEach((costItem) => {
      const parts = CostType.decomposeCostKey(costItem.costType.code);
      const costCode = parts[0];
      const index = this.iconIndexesByCostTypeCode[costCode];
      if (index >= 0) {
        iconsInOrder[index] = this.iconsInOrder[index];
      }
    });

    return iconsInOrder;
  }
}
