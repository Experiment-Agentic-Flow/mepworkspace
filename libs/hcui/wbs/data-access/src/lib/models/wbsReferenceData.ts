import { WbsIndustry } from './wbsIndustry';
import { WbsRegion } from './wbsRegion';

export interface WbsReferenceData {
  forestId: string;
  id: string;
  industry: WbsIndustry;
  region: WbsRegion;
  treeId: string;
  treeName: string;
}
