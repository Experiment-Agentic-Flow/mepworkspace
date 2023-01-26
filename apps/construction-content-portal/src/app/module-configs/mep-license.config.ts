import { MepLicenseConfig } from '@hcworkspace/shared/platform/mep-license/data-access';
import { environment } from '../../environments/environment';

export const mepLicenseConfig: MepLicenseConfig = {
  licenseURI: environment.licenseURI,
  features: environment.licenseFeatures,
  maxPooledLicenseRenewalLimit: 12,
  licenseURIv4: undefined,
  useLicenseV4: environment.features.useLicenseV4
};
