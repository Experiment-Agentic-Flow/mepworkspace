
export class CompanySettings {
  region: Region;
  tenant: string;
  regionSettings: RegionalSettings;
}

export type Region = 'UK' | 'US' | 'CA' | 'CH';
export type RegionRecord =  Record<Region, string>;

export class RegionalSettings {}

export class UKSettings extends RegionalSettings {
  luckinsIdentifier: string;
  contractManagementEnabled: boolean;
}

export class USSettings extends RegionalSettings {}

export class CASettings extends RegionalSettings {}

export class CHSettings extends RegionalSettings {
  luckinsIdentifier: string;
  contractManagementEnabled: boolean;
}

export class CreateSettingsService {
  constructor(init?: CreateSettingsService) {
    if (init) {
      Object.assign(this, init);
    }
  }
  value: any;
}

export class SettingsService extends CreateSettingsService {
  constructor(init?: SettingsService) {
    super();
    if (init) {
      Object.assign(this, init);
    }
  }
  id: string;
}
