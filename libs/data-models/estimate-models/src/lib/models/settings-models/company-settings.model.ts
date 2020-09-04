export class CompanySettings {
  region: Region;
  industry: Industry;
  tenant: string;
  regionSettings: RegionalSettings;
  isEditMode: boolean = false;
}

export type Region = 'UK' | 'US' | 'CA' | 'CH';
export type RegionLanguage = 'DECH' | 'FRCH';
export type Industry = 'Mechanical' | 'Electrical';
export type RegionRecord = Record<Region, string>;
export type IndustryRecord = Record<Industry, string>;

export class RegionalSettings {}

export class EUSettings extends RegionalSettings {
  luckinsIdentifier: string;
  contractManagementEnabled: boolean;
}

export class CHSettings extends RegionalSettings {
  FRCH: { luckinsIdentifier: string };
  DECH: { luckinsIdentifier: string };
}

export class USSettings extends RegionalSettings {}

export class CASettings extends RegionalSettings {}

export class UserData {
  id: string;
  value: any;
}
