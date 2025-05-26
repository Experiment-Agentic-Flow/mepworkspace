import { IEnvironment } from './ienvironment';
import { LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

export const environment: IEnvironment = {
  applicationHome: 'projects',
  applicationId: 'quick-adds-assistant',
  applicationName: 'QuickAddsAssistant',
  aptrinsicKey: 'AP-BG5ZNKRFUZHX-2',
  clientIdQ: '&client_id=',
  consumerKey: 'a788d955-91d0-4af9-87f4-6dcf01fc45a3',
  featureFlagURI: 'https://services.trimbleplatform.com/featureflags',
  licenseFeatures: [null],
  logoutUrl: 'https://id.trimble.com/oauth/logout',
  productId: '945b15dd-72c2-4c71-9155-d078642b2d79',
  production: true,
  redirectUrl: 'https://quick-adds-assistant.trimbleplatform.net/login',
  region: 'NA',
  termsCommonTag: 'MEP-COMMON',
  tpaasUrl:
    'https://id.trimble.com/oauth/authorize?scope=openid%20mep_quickaddsassistant_prod%20Construction-Content-Quick-Adds-Assistant&response_type=code&redirect_uri=',
  type: 'prod',
  features: {
    showBreadcrumbs: false,
    useLicenseV4: LicenseV4Using.Off,
    isProjectAddressVisible: true,
    showDistributorStock: true,
    showCurrencySymbol: true,
    showRelationsAdditionalColumns: true,
  },
};
