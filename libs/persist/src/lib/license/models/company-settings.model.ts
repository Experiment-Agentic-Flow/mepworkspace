import { Region } from '../../+state/license/customer.reducer';

export class CompanySettings {
  region: Region;
  tenant: string;
  regionSettings: RegionalSettings;
}

export class RegionalSettings {}

export class UKSettings extends RegionalSettings {
  luckinsIdentifier: string;
  contractManagementEnabled: boolean;
}

export class USSettings extends RegionalSettings {}

export class CASettings extends RegionalSettings {}
