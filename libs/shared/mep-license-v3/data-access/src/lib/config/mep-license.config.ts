import { LicenseType } from '@hcworkspace/shared/mep-license-v3/model';

export abstract class MepLicenseConfig {
  licenseURI: string;
  coreFeature: string;
  licenseType: LicenseType;
  maxPooledLicenseRenewalCounter: number;
}
