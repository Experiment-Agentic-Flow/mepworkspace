
export class CompanySettings {
  region: Region;
  tenant: string;
  regionSettings: RegionalSettings;
}

export type Region = 'UK' | 'US' | 'CA';
export type RegionRecord =  Record<Region, string>;

export class RegionalSettings {}

export class UKSettings extends RegionalSettings {
  luckinsIdentifier: string;
  contractManagementEnabled: boolean;
}

export class USSettings extends RegionalSettings {}

export class CASettings extends RegionalSettings {}
