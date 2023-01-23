import { Feature } from '@hcworkspace/shared/platform/mep-license/model';

export abstract class MepLicenseConfig {
  licenseURI: string;
  licenseURIv4: string;
  features: Feature[];
  maxPooledLicenseRenewalLimit?: number;
}
