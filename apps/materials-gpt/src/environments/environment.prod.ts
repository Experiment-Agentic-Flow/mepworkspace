import { IEnvironment } from './ienvironment';
import { LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

export const environment: IEnvironment = {
  applicationHome: 'projects',
  applicationId: 'materials-gpt',
  applicationName: 'MaterialsGpt',
  aptrinsicKey: 'AP-BG5ZNKRFUZHX-2',
  clientIdQ: '&client_id=',
  consumerKey: '47040925-dc58-476a-b4de-e06978e9ca52',
  featureFlagURI: 'https://services.trimbleplatform.com/featureflags',
  licenseFeatures: [null],
  logoutUrl: 'https://id.trimble.com/oauth/logout',
  productId: 'be2960cd-6c38-4ac3-834f-9a806acff267',
  production: true,
  redirectUrl: 'https://trimble-materials-purchasing-agent.trimbleplatform.net/login',
  region: 'NA',
  termsCommonTag: 'MEP-COMMON',
  tpaasUrl:
    'https://id.trimble.com/oauth/authorize?scope=openid%20agents%20mep_materialsgpt_prod%20Materials-Purchasing-Assistant&response_type=code&redirect_uri=',
  type: 'prod',
  features: {
    showBreadcrumbs: false,
    useLicenseV4: LicenseV4Using.Off,
    isProjectAddressVisible: true,
    showDistributorStock: true,
    showCurrencySymbol: true,
    showRelationsAdditionalColumns: true,
  },
  agentChatFeatures: {
    chatEnv: 'prod',
    chatAgentId: '4e42c798-c5bd-42f6-9d22-68893d23e936',
    agenticIframeUrl: 'https://studio.ai.trimble.com/embedded',
  },
};
