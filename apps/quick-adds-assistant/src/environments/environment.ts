import { IEnvironment } from './ienvironment';
import { LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

export const environment: IEnvironment = {
  applicationHome: 'projects',
  applicationId: 'quick-adds-assistant',
  applicationName: 'QuickAddsAssistant',
  aptrinsicKey: 'AP-BG5ZNKRFUZHX-2-3',
  clientIdQ: '&client_id=',
  consumerKey: '61151e66-c13d-49a9-ad12-8a49b4113269',
  featureFlagURI: 'https://dev-services.trimbleplatform.ninja/featureflags',
  licenseFeatures: [null],
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  productId: '0eeb69b1-4d22-465c-817c-15d067551c0d',
  production: false,
  redirectUrl: 'http://localhost:4200/login',
  region: 'NA',
  termsCommonTag: 'MEP-COMMON',
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep_quickaddsassistant_local%20Construction-Content-Quick-Adds-Assistant-dev&response_type=code&redirect_uri=',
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
