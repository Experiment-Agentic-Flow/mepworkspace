export class CompanySettings {
  region: Region;
  tenant: string;
  regionSettings: RegionalSettings;
  isEditMode = false;
}

export type Region = 'UK' | 'US' | 'CA' | 'NL' | 'BE';

export class UserData {
  id: string;
  value: any;
}


// Regional settings are to be removed
export class RegionalSettings {}

export class USSettings extends RegionalSettings {}

export class UKSettings extends RegionalSettings {}

export class CASettings extends RegionalSettings {}
