import { MepLicenseConfig } from '@hcworkspace/shared/platform/mep-license/data-access';
import { environment } from '../../environments/environment';

export const mepLicenseConfig: MepLicenseConfig = {
  features: environment.licenseFeatures,
  useLicenseV4: environment.features.useLicenseV4,
};
