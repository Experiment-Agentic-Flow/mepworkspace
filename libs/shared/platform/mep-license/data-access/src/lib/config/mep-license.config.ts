import { Feature, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

export abstract class MepLicenseConfig {
  licenseURI: string;
  licenseURIv4: string;
  features: Feature[];
  maxPooledLicenseRenewalLimit?: number;
  useLicenseV4: LicenseV4Using;
}
