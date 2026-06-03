import { CalculationBaseType } from '@hcworkspace/data-models/estimate-models';
import { SpecializedCategory } from './specialized-category.model';

export enum SpecializedItemContentType {
  Item = 'Item',
  Assembly = 'Assembly',
}

export interface SpecializedStageItem {
  id: string;
  contentType: SpecializedItemContentType;
  description: string;
  category: SpecializedCategory;
  itemId? : string;
  calculationBase?: CalculationBaseType;
}
