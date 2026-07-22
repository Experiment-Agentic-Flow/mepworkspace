import { MepLicenseConfig } from '@hcworkspace/shared/platform/mep-license/data-access';
import { environment } from '../../environments/environment';

export const mepLicenseConfig: MepLicenseConfig = {
  features: environment.licenseFeatures,
  maxPooledLicenseRenewalLimit: 12,
  useLicenseV4: environment.features.useLicenseV4,
  // Set to true to hide the error toast on license failure. For VendorWeb3D, we support users with or without licenses.
  hideFailureToast: true,
};
