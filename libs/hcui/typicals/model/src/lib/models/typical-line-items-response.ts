import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { WbsTagForTypical } from './wbs-tag-for-typical';

export interface TypicalLineItemsResponse {
  items: EstimateLineItem[];
  tags: WbsTagForTypical[];
  typicalHeaderName: string;
  categoryId: string;
  categoryName: string;
}
