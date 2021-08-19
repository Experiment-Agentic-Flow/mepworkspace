import { WbsIndustry } from './wbsIndustry';
import { WbsRegion } from './wbsRegion';
import { Tier } from '@hcworkspace/data-models/estimate-models';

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
