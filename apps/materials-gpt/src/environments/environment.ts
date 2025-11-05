import { IEnvironment } from './ienvironment';
import { LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

export const environment: IEnvironment = {
  applicationHome: 'projects',
  applicationId: 'materials-gpt',
  applicationName: 'MaterialsGpt',
  aptrinsicKey: 'AP-BG5ZNKRFUZHX-2-3',
  clientIdQ: '&client_id=',
  consumerKey: 'a2683ffd-707e-44d8-a737-e8999dca25d0',
  featureFlagURI: 'https://dev-services.trimbleplatform.ninja/featureflags',
  licenseFeatures: [null],
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  productId: '76a7944e-2895-4c12-99a3-31fd152a58b6',
  production: false,
  redirectUrl: 'http://localhost:4200/login',
  region: 'NA',
  termsCommonTag: 'MEP-COMMON',
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20agents%20mep_materialsgpt_local%20Materials-Purchasing-Assistant-dev&response_type=code&redirect_uri=',
  type: 'dev',
  features: {
    showBreadcrumbs: false,
    useLicenseV4: LicenseV4Using.Off,
    isProjectAddressVisible: true,
    showDistributorStock: true,
    showCurrencySymbol: true,
    showRelationsAdditionalColumns: true,
  },
  agentChatFeatures: {
    chatEnv: 'development',
    chatAgentId: '26b4d671-9151-4a6d-953b-160a379bfb2d',
    agenticIframeUrl: 'https://studio.dev.trimble-ai.com/embedded',
  },
};
