import { DiscriminatorIndustry } from "./discriminator.model";

export class ApplicationSettings {
  region: Region;
  industry: DiscriminatorIndustry;
  tenant: string;
  regionSettings: RegionalSettings;
  isEditMode = false;
}

export type RegionRecord = Record<Region, string>;

export type Region = 'UK' | 'US' | 'CA' | 'CH';

export class RegionalSettings { }
