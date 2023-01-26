import { MepLicenseConfig } from '@hcworkspace/shared/platform/mep-license/data-access';
import { environment } from '../../environments/environment';

export const mepLicenseConfig: MepLicenseConfig = {
  licenseURI: environment.licenseURIv3,
  licenseURIv4: environment.licenseURIv4,
  features: environment.licenseFeatures,
  maxPooledLicenseRenewalLimit: 12,
  useLicenseV4: environment.features.useLicenseV4
}


