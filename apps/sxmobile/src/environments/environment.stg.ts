import { IEnvironment } from './ienvironment';
import { Feature, LicenseType, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

export const environment: IEnvironment = {
  applicationHome: 'projects',
  applicationId: 'sxmobile',
  applicationName: 'SupplierXchange Mobile',
  aptrinsicKey: 'AP-AUXLNBM1QDPZ-2-2',
  clientIdQ: '&client_id=',
  consumerKey: '89ca8c3e-5e48-405a-b6aa-5271b88d466a',
  featureFlagURI: 'https://stg-services.trimbleplatform.ninja/featureflags',
  licenseFeatures: [
    <Feature>{
      coreFeature: 'FEA-MEP-TS-CONT-PLMB-US',
      licenseType: LicenseType.EmsNamed,
    },
    <Feature>{ coreFeature: 'FEA-MEP-TS-CONT-ELEC-US', licenseType: LicenseType.EmsNamed },
    <Feature>{ coreFeature: 'FEA-MEP-SX-APP-CONT', licenseType: LicenseType.EmsNamed },
  ],
  loggerURI: '',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  productId: '0f8b60e5-fa7c-4c20-a90b-d77e48de9856',
  production: false,
  redirectUrl: 'https://stg-sxmobile.trimbleplatform.ninja/login',
  region: 'NA',
  showToasts: false,
  termsCommonTag: 'MEP-COMMON',
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep_sxmobile_stg&response_type=code&redirect_uri=',
  type: 'stg',
  features: {
    showBreadcrumbs: false,
    useLicenseV4: LicenseV4Using.On,
  },
  tsoGetAccountUrl: 'https://auth-tsl.ext-stg.tradeservice.com/json/reply/GetAccount',
  tsoSyncAccountUrl: 'https://auth-tsl.ext-stg.tradeservice.com/json/reply/SyncTSO',
};
