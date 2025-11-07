import { IEnvironment } from './ienvironment';
import { LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

export const environment: IEnvironment = {
  applicationHome: 'projects',
  applicationId: 'materials-gpt',
  applicationName: 'MaterialsGpt',
  aptrinsicKey: 'AP-BG5ZNKRFUZHX-2',
  clientIdQ: '&client_id=',
  consumerKey: 'a788d955-91d0-4af9-87f4-6dcf01fc45a3',
  featureFlagURI: 'https://services.trimbleplatform.com/featureflags',
  licenseFeatures: [null],
  logoutUrl: 'https://id.trimble.com/oauth/logout',
  productId: '945b15dd-72c2-4c71-9155-d078642b2d79',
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
    chatEnv: 'stage',
    chatAgentId: 'a96eb542-8bf8-4aa1-94f3-14037cde1009',
    agenticIframeUrl: 'https://studio.stage.trimble-ai.com/embedded',
  },
};
