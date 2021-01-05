import { DiscriminatorIndustry } from "../discriminator.model";

export class CompanySettings {
  region: Region;
  industry: DiscriminatorIndustry;
  tenant: string;
  regionSettings: RegionalSettings;
  isEditMode = false;
  estimationSettings?: EstimationSettings;
}

export type Region = 'UK' | 'US' | 'CA' | 'CH';
export type RegionLanguage = 'DECH' | 'FRCH';
export type RegionRecord = Record<Region, string>;

export class RegionalSettings {}
export class EstimationSettings {
  wbsForestId: string;
}

export class EUSettings extends RegionalSettings {
  luckinsIdentifier: string;
  contractManagementEnabled: boolean;
}

export class CHSettings extends RegionalSettings {
  FRCH: { luckinsIdentifier: string };
  DECH: { luckinsIdentifier: string };
  contractManagementEnabled: boolean;
}

export class USSettings extends RegionalSettings {}

export class CASettings extends RegionalSettings {}

export class UserData {
  id: string;
  value: any;
}
