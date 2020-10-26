import { DiscriminatorIndustry } from "@hcworkspace/data-models/estimate-models";

export interface DataFilter {
  searchWords: string;
  unitsOriginID?: number;
  manufacturerID?: number;
  industry?: DiscriminatorIndustry;
}
