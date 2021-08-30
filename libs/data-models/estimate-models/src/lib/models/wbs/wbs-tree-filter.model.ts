import { DiscriminatorIndustry } from './../discriminator.model';
import { Tier } from '../tier.model';
import { Region } from '../settings-models/company-settings.model';

export interface WbsTreeFilter {
  region: Region;
  industry: DiscriminatorIndustry;
  tier: Tier;
  treeName?: string;
}
