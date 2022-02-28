import { environment } from "../../environments/environment";
import { MepLicenseConfig } from '@hcworkspace/shared/mep-license-v3/data-access';
import { LicenseType } from '@hcworkspace/shared/mep-license-v3/model';

export const mepLicenseConfig: MepLicenseConfig = {
  licenseURI: environment.licenseURIv3,
  coreFeature: 'FEA-MEP-CORE',
  licenseType: LicenseType.EmsNamed,
  maxPooledLicenseRenewalLimit: 12
}
