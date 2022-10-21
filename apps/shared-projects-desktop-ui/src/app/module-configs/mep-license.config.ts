import { environment } from '../../environments/environment';
import { MepLicenseConfig } from '@hcworkspace/shared/platform/mep-license/data-access';

export const mepLicenseConfig: MepLicenseConfig = {
  licenseURI: environment.licenseURI,
  features: environment.licenseFeatures,
  maxPooledLicenseRenewalLimit: 12
};
