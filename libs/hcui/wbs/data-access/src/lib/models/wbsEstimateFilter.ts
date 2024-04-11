import { DiscriminatorIndustry, Region } from "@hcworkspace/data-models/estimate-models";

export interface WbsEstimateFilter {
  industry: DiscriminatorIndustry,
  region: Region,
  customerForestId: string,
  estimateId: string
}
