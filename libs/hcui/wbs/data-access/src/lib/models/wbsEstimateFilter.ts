import { DiscriminatorIndustry, Region } from "@hcworkspace/data-models/estimate-models";
import { Tier } from "@hcworkspace/hcui/wbs/model";

export interface WbsEstimateFilter {
  industry: DiscriminatorIndustry,
  tier: Tier,
  region: Region,
  customerForestId: string,
  estimateId: string
}
