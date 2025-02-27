import { IEnvironment } from './ienvironment';
import { Feature, LicenseType, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

export const environment: IEnvironment = {
  applicationHome: 'projects',
  applicationId: 'sxmobile',
  applicationName: 'SupplierXchange Mobile',
  aptrinsicKey: 'AP-AUXLNBM1QDPZ-2-3',
  clientIdQ: '&client_id=',
  consumerKey: '648ec034-8748-4b50-acf4-e14acc2f63ff',
  featureFlagURI: 'https://dev-services.trimbleplatform.ninja/featureflags',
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
  productId: '79d21caa-c684-40c0-84f3-93e83a743c89',
  production: false,
  redirectUrl: 'http://localhost:4200/login',
  region: 'NA',
  showToasts: false,
  termsCommonTag: 'MEP-COMMON',
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep_sxmobile_local&response_type=code&redirect_uri=',
  type: 'dev',
  features: {
    showBreadcrumbs: false,
    useLicenseV4: LicenseV4Using.Always,
  },
  tsoGetAccountUrl: 'https://auth-tsl.ext-dev.tradeservice.com/json/reply/GetAccount ',
  tsoSyncAccountUrl: 'https://auth-tsl.ext-dev.tradeservice.com/json/reply/SyncTSO',
};
