import { DiscriminatorIndustry } from '../../../../../../data-models/estimate-models/src/lib/models/discriminator.model';
import { Tier } from '../tier.model';
import { Region } from '../../../../../../data-models/estimate-models/src/lib/models/settings-models/company-settings.model';

export interface WbsTreeFilter {
  region: Region;
  industry: DiscriminatorIndustry;
  tier: Tier;
  treeName?: string;
}
