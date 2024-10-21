import { IEnvironment } from './ienvironment';
import { Feature, LicenseType, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

export const environment: IEnvironment = {
  applicationHome: 'projects',
  applicationId: 'sxmobile',
  applicationName: 'SupplierXchange Mobile',
  clientIdQ: '&client_id=',
  consumerKey: 'b9b6d9bc-717f-490f-8b53-5212e5727751',
  featureFlagURI: 'https://services.trimbleplatform.com/featureflags',
  licenseFeatures: [
    <Feature>{
      coreFeature: 'FEA_MEP_TS_CONT_PLMB_US',
      licenseType: LicenseType.EmsNamed,
    },
    <Feature>{ coreFeature: 'FEA_MEP_TS_CONT_ELEC_US', licenseType: LicenseType.EmsNamed },
  ],
  loggerURI: '',
  logoutUrl: 'https://id.trimble.com/oauth/logout',
  productId: 'c521e721-2757-42f4-a17b-0a85e1a70d0d',
  production: true,
  redirectUrl: 'https://sxmobile-na.trimbleplatform.com/login',
  region: 'EU',
  showToasts: false,
  termsCommonTag: 'MEP-COMMON',
  tpaasUrl: '',
  type: 'prod',
  features: {
    showBreadcrumbs: false,
    useLicenseV4: LicenseV4Using.Off,
    isProjectAddressVisible: true,
    showDistributorStock: true,
    showCurrencySymbol: true,
    showRelationsAdditionalColumns: true,
  },
};
