import { CostItem } from './cost-item';

export class CostItemAndFieldName {
  costItem: CostItem | undefined;
  fieldName: string;

  constructor(costItem: CostItem | undefined, fieldName: string) {
    this.costItem = costItem;
    this.fieldName = fieldName;
  }
}
