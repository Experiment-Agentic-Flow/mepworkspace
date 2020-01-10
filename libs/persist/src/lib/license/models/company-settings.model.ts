import { region } from '../../+state/license/customer.reducer';

export class CompanySettings {
  region: region;
  tenant: string;
  regionSettings: RegionalSettings;
}
export class RegionalSettingsFactory {
  public buildSettings(region: region): UKSettings | USSettings | CASettings {
    switch (region) {
      case 'UK': {
        return new UKSettings();
      }
      case 'US': {
        return new USSettings();
      }
      case 'CA': {
        return new CASettings();
      }
      default: {
        return new USSettings();
      }
    }
  }
}

export class RegionalSettings {}

export class UKSettings extends RegionalSettings {
  luckinsIdentifier: string;
}

export class USSettings extends RegionalSettings {}

export class CASettings extends RegionalSettings {}