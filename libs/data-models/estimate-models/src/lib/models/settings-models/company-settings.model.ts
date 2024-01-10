import { DiscriminatorIndustry } from '../discriminator.model';

export class CompanySettings {
  region: Region;
  industry: DiscriminatorIndustry;
  tenant: string;
  regionSettings: RegionalSettings;
  isEditMode = false;
  estimationSettings?: EstimationSettings;
  selectedIndustries: DiscriminatorIndustry[];
}

export type Region = 'UK' | 'US' | 'CA' | 'CH';

export class EstimationSettings {
  wbsForestId: string;
}
export class UserData {
  id: string;
  value: any;
}


// Regional settings are to be removed
export class RegionalSettings {}

export class USSettings extends RegionalSettings {}

export class UKSettings extends RegionalSettings {}

export class LCCHSettings extends RegionalSettings {}

export class CASettings extends RegionalSettings {}
