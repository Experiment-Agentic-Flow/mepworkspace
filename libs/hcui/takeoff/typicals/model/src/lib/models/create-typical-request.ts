import { WbsTagForTypical } from '@hcworkspace/hcui/takeoff/typicals/model';

export interface CreateTypicalRequest {
  estimateId: string;
  name: string;
  categoryId: string;
  categoryName: string;
  forestId: string;
  typicalDefinitionIds: string[];
  wbsTagList: WbsTagForTypical[];
}
