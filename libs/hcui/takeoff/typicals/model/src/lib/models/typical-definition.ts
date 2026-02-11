import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { WbsTagForTypical } from '@hcworkspace/hcui/takeoff/typicals/model';

export interface TypicalDefinition {
  typicalHeaderId: string;
  items: EstimateLineItem[];
  tags: WbsTagForTypical[];
  typicalHeaderName: string;
  categoryId: string;
  categoryName: string;
}
