import { environment } from "../../environments/environment";
import { MepLicenseConfig } from '@hcworkspace/shared/mep-license-v3/data-access';

export const mepLicenseConfig: MepLicenseConfig = {
  licenseURI: environment.licenseURIv3,
  features: environment.licenseFeatures,
  maxPooledLicenseRenewalLimit: 12
}


