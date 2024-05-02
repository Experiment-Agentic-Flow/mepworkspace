import { DiscriminatorIndustry, Region } from "@hcworkspace/data-models/estimate-models";

export interface WbsFilter {
  industry: DiscriminatorIndustry,
  region: Region,
  customerForestId: string,
  estimateId: string
}
