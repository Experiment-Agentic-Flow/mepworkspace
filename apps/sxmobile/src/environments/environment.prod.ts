import { IEnvironment } from './ienvironment';
import { Feature, LicenseType, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

export const environment: IEnvironment = {
  applicationHome: 'projects',
  applicationId: 'sxmobile',
  applicationName: 'SupplierXchange Mobile',
  aptrinsicKey: 'AP-AUXLNBM1QDPZ-2',
  clientIdQ: '&client_id=',
  consumerKey: 'b9b6d9bc-717f-490f-8b53-5212e5727751',
  featureFlagURI: 'https://services.trimbleplatform.com/featureflags',
  licenseFeatures: [
    <Feature>{
      coreFeature: 'FEA-MEP-TS-CONT-PLMB-US',
      licenseType: LicenseType.EmsNamed,
    },
    <Feature>{ coreFeature: 'FEA-MEP-TS-CONT-ELEC-US', licenseType: LicenseType.EmsNamed },
    <Feature>{ coreFeature: 'FEA-MEP-SX-APP-CONT', licenseType: LicenseType.EmsNamed },
  ],
  loggerURI: '',
  logoutUrl: 'https://id.trimble.com/oauth/logout',
  productId: 'c521e721-2757-42f4-a17b-0a85e1a70d0d',
  production: true,
  redirectUrl: 'https://supplierxchangefield.trimble.com/login',
  region: 'NA',
  showToasts: false,
  termsCommonTag: 'MEP-COMMON',
  tpaasUrl: 'https://id.trimble.com/oauth/authorize?scope=openid%20mep_sxmobile_prod&response_type=code&redirect_uri=',
  type: 'prod',
  features: {
    showBreadcrumbs: false,
    useLicenseV4: LicenseV4Using.On,
  },
  tsoGetAccountUrl: 'https://auth-tsl.ext.tradeservice.com/json/reply/GetAccount',
  tsoSyncAccountUrl: 'https://auth-tsl.ext.tradeservice.com/json/reply/SyncTSO',
};
