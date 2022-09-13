import { MepLicenseConfig } from '@hcworkspace/shared/mep-license/data-access';
import { environment } from "../../environments/environment";

export const mepLicenseConfig: MepLicenseConfig = {
  licenseURI: environment.licenseURIv3,
  features: environment.licenseFeatures,
  maxPooledLicenseRenewalLimit: 12
}


