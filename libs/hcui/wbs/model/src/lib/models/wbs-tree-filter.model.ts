import { Region } from '@hcworkspace/data-models/estimate-models';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { Tier } from './tier.model';

export interface WbsTreeFilter {
  region: Region;
  industry: Industry;
  tier: Tier;
  treeName?: string;
}
