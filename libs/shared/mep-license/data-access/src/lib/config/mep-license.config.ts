import { Feature } from '@hcworkspace/shared/mep-license/model';

export abstract class MepLicenseConfig {
  licenseURI: string;
  features: Feature[];
  maxPooledLicenseRenewalLimit?: number;
}
