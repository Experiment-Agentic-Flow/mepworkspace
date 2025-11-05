import { IEnvironment } from './ienvironment';
import { LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

export const environment: IEnvironment = {
  applicationHome: 'projects',
  applicationId: 'materials-gpt',
  applicationName: 'MaterialsGpt',
  aptrinsicKey: 'AP-BG5ZNKRFUZHX-2-4',
  clientIdQ: '&client_id=',
  consumerKey: 'cc6ed709-b6ff-4e26-8ebc-282fc59f815e',
  featureFlagURI: 'https://dev-services.trimbleplatform.ninja/featureflags',
  licenseFeatures: [null],
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  productId: '96f1db5e-8f22-4735-9d44-b6d859284379',
  production: false,
  redirectUrl: 'https://dev-trimble-materials-purchasing-agent.mepdevelopment.net/login',
  region: 'NA',
  termsCommonTag: 'MEP-COMMON',
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20agents%20mep_materialsgpt_dev%20Materials-Purchasing-Assistant-dev&response_type=code&redirect_uri=',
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
