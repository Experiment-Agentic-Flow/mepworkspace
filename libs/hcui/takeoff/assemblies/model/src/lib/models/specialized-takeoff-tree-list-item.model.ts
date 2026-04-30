import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';

export type SpecializedItemContentType = 'item' | 'assembly';

export type SpecializedCategory =
  | AssemblyCategory.SpecializedAccessories
  | AssemblyCategory.SpecializedWiring;

export interface SpecializedStageItem {
  id: string;
  contentType: SpecializedItemContentType;
  description: string;
  category: SpecializedCategory;
}
