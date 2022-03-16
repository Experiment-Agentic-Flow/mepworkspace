import { Feature, LicenseType } from '@hcworkspace/shared/mep-license-v3/model';

export abstract class MepLicenseConfig {
  licenseURI: string;
  features: Feature[];
  maxPooledLicenseRenewalLimit?: number;
}



