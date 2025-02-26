import { IEnvironment } from './ienvironment';
import { Feature, LicenseType, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

export const environment: IEnvironment = {
  applicationHome: 'projects',
  applicationId: 'sxmobile',
  applicationName: 'SupplierXchange Mobile',
  aptrinsicKey: 'AP-AUXLNBM1QDPZ-2-4',
  clientIdQ: '&client_id=',
  consumerKey: 'db5ec075-da55-4c43-bf44-5edc434370b1',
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
  productId: 'd99f3d7d-b452-4fbb-82e7-1b507fe6bccd',
  production: false,
  redirectUrl: 'https://dev-sxmobile.trimbleplatform.ninja/login',
  region: 'NA',
  showToasts: false,
  termsCommonTag: 'MEP-COMMON',
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep_sxmobile_dev&response_type=code&redirect_uri=',
  type: 'dev',
  features: {
    showBreadcrumbs: false,
    useLicenseV4: LicenseV4Using.On,
  },
  tsoGetAccountUrl: 'https://auth-tsl.ext-dev.tradeservice.com/json/reply/GetAccount ',
  tsoSyncAccountUrl: 'https://auth-tsl.ext-dev.tradeservice.com/json/reply/SyncTSO',
};
