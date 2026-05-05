import { SpecializedCategory } from './specialized-category.model';

export type SpecializedItemContentType = 'item' | 'assembly';

export interface SpecializedStageItem {
  id: string;
  contentType: SpecializedItemContentType;
  description: string;
  category: SpecializedCategory;
}
