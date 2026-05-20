import { CalculationBaseType } from 'libs/data-models/estimate-models/src/lib/models/content/calculation-base-type.enum';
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
  calculationBase?: string;
}
