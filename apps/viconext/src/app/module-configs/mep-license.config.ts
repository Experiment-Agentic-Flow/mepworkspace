import { MepLicenseConfig } from '@hcworkspace/shared/platform/mep-license/data-access';
import { environment } from '../../environments/environment';
import { LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

export const mepLicenseConfig: MepLicenseConfig = {
  licenseURI: '',

  // features:'',// environment.licenseFeatures,
  maxPooledLicenseRenewalLimit: 12,
  licenseURIv4: '',
  features: [],
  useLicenseV4: LicenseV4Using.Off
};
