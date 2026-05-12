import { SpecializedCategory } from './specialized-category.model';

export enum SpecializedItemContentType {
  Item = 'Item',
  Assembly = 'Assembly'
}

export interface SpecializedStageItem {
  id: string;
  contentType: SpecializedItemContentType;
  description: string;
  category: SpecializedCategory;
}
