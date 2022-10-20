import { WbsIndustry } from './wbsIndustry';
import { WbsRegion } from './wbsRegion';
import { Tier } from '@hcworkspace/hcui/wbs/model';

export interface WbsReferenceData {
  id: string;
  color: string;
  forestId: string;
  industry: WbsIndustry;
  region: WbsRegion;
  tier: Tier;
  treeId: string;
  treeName: string;
}
