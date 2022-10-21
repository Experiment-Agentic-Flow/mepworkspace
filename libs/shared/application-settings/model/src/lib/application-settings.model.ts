import { DiscriminatorIndustry } from "./discriminator.model";

export class ApplicationSettings {
  region: Region;
  industry: DiscriminatorIndustry;
  tenant: string;
  regionSettings: RegionalSettings;
  isEditMode = false;
  estimationSettings?: EstimationSettings;
  selectedIndustries: DiscriminatorIndustry[];
}

export type Region = 'UK' | 'US' | 'CA' | 'CH';
export type RegionLanguage = 'DECH' | 'FRCH';
export type RegionRecord = Record<Region, string>;
export type MeasurementUnits = 'UsScale' | 'MetricScale';

export class RegionalSettings {}
export class EstimationSettings {
  wbsForestId: string;
  defaultMeasurementUnits?: MeasurementUnits;
}

export class EUSettings extends RegionalSettings {
  luckinsIdentifier: string;
}

export class CHSettings extends RegionalSettings {
  FRCH: { luckinsIdentifier: string };
  DECH: { luckinsIdentifier: string };
}

export class USSettings extends RegionalSettings {}

export class UKSettings extends RegionalSettings {}

export class LCCHSettings extends RegionalSettings {}

export class CASettings extends RegionalSettings {}

export class UserData {
  id: string;
  value: any;
}
