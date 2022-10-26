import { Tier } from './tier.model';
import { DiscriminatorIndustry, Region } from '@hcworkspace/data-models/estimate-models';

export interface WbsTreeFilter {
  region: Region;
  industry: DiscriminatorIndustry;
  tier: Tier;
  treeName?: string;
}
