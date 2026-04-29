import { MepLicenseConfig } from '@hcworkspace/shared/platform/mep-license/data-access';
import { LicenseType, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

// Start with FEA-MEP-CORE and allow future feature-code switch in one place
export const mepLicenseConfig: MepLicenseConfig = {
  features: [{ coreFeature: 'FEA-MEP-CORE', licenseType: LicenseType.EmsNamed }],
  useLicenseV4: LicenseV4Using.Off,
};
