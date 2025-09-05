import { IEnvironment } from './ienvironment';
import { LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

export const environment: IEnvironment = {
  applicationHome: 'projects',
  applicationId: 'quick-adds-assistant',
  applicationName: 'QuickAddsAssistant',
  aptrinsicKey: 'AP-BG5ZNKRFUZHX-2-4',
  clientIdQ: '&client_id=',
  consumerKey: 'd489345a-2e8f-4edb-b56c-824d6b7154bb',
  featureFlagURI: 'https://dev-services.trimbleplatform.ninja/featureflags',
  licenseFeatures: [null],
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  productId: '470aa77a-169e-405a-8476-c26ce9aa06d8',
  production: false,
  redirectUrl: 'https://dev-quick-adds-assistant.mepdevelopment.net/login',
  region: 'NA',
  termsCommonTag: 'MEP-COMMON',
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep_quickaddsassistant_dev%20Construction-Content-Quick-Adds-Assistant-dev&response_type=code&redirect_uri=',
  type: 'dev',
  features: {
    showBreadcrumbs: false,
    useLicenseV4: LicenseV4Using.Off,
    isProjectAddressVisible: true,
    showDistributorStock: true,
    showCurrencySymbol: true,
    showRelationsAdditionalColumns: true,
  },
};
