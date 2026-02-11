import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { WbsTagForTypical } from './wbs-tag-for-typical';

export interface TypicalDefinition {
  typicalHeaderId: string;
  items: EstimateLineItem[];
  tags: WbsTagForTypical[];
  typicalHeaderName: string;
  categoryId: string;
  categoryName: string;
}
