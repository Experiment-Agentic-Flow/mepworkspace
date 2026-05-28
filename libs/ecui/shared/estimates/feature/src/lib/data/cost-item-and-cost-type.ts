import { CostItem } from './cost-item';
import { CostType } from './cost-type';

export class CostItemAndCostType {
  costItem: CostItem | undefined;
  costType: CostType | undefined;
  fieldName: string;

  constructor(costType: CostType | undefined, costItem: CostItem | undefined, fieldName: string) {
    this.costItem = costItem;
    this.costType = costType;
    this.fieldName = fieldName;
  }
}
