import { IEnvironment } from './ienvironment';
import { LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

export const environment: IEnvironment = {
  applicationHome: 'projects',
  applicationId: 'materials-gpt',
  applicationName: 'MaterialsGpt',
  aptrinsicKey: 'AP-BG5ZNKRFUZHX-2-2',
  clientIdQ: '&client_id=',
  consumerKey: 'ad5e2c0d-7ae6-4d10-ae38-0d2f15c261e7',
  featureFlagURI: 'https://stg-services.trimbleplatform.ninja/featureflags',
  licenseFeatures: [null],
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  productId: '48f4a263-078b-4d58-99fb-2acf096cf961',
  production: false,
  redirectUrl: 'https://stg-trimble-materials-purchasing-agent.mepdevelopment.net/login',
  region: 'NA',
  termsCommonTag: 'MEP-COMMON',
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20agents%20mep_materialsgpt_stg%20Materials-Purchasing-Assistant&response_type=code&redirect_uri=',
  type: 'stg',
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
