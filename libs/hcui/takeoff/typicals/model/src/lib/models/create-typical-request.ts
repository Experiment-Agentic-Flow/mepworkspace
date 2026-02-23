import { WbsTagForTypical } from './wbs-tag-for-typical';

export interface CreateTypicalRequest {
  estimateId: string;
  name: string;
  categoryId: string;
  categoryName: string;
  forestId: string;
  typicalDefinitionIds: string[];
  wbsTagList: WbsTagForTypical[];
}
