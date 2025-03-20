import { Feature, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

export abstract class MepLicenseConfig {
  features: Feature[];
  maxPooledLicenseRenewalLimit?: number;
  useLicenseV4: LicenseV4Using;
  hideFailureToast?: boolean;
}
