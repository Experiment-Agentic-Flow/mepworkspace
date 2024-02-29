import { DiscriminatorIndustry } from './discriminator.model';

export class ApplicationSettings {
  region: Region;
  industry: DiscriminatorIndustry;
  tenant: string;
  regionSettings: RegionalSettings;
  isEditMode = false;
  estimationSettings?: EstimationSettings;
  selectedIndustries: DiscriminatorIndustry[];
}

export type Region = 'UK' | 'US' | 'CA' | 'NL' | 'BE';
export type RegionRecord = Record<Region, string>;
export type MeasurementUnits = 'UsScale' | 'MetricScale';

export class RegionalSettings {}
export class EstimationSettings {
  wbsForestId: string;
}

export class USSettings extends RegionalSettings {}

export class UKSettings extends RegionalSettings {}

export class CASettings extends RegionalSettings {}

export class UserData {
  id: string;
  value: any;
}
