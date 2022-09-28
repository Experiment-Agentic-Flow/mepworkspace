import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { Feature, LicenseType } from '@hcworkspace/shared/platform/mep-license/model';

import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  applicationHome: 'projects',
  applicationId: 'supplier-xchange',
  applicationName: 'SupplierXchange',
  applicationSettingsURI: 'https://dev-services.trimbleplatform.ninja/applicationsettings',
  aptrinsicKey: 'AP-HULTHRGJRD8X-2-4',
  authenticationURI: 'https://dev-services.trimbleplatform.ninja/authentications/v3',
  authorizationURI: 'https://dev-services.trimbleplatform.ninja/authorizations',
  clientIdQ: '&client_id=',
  connectLicensesURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  connectURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  consumerKey: '112eccbf-0501-43c4-896b-f2a9070d9dc0',
  contentPricingSignalrURI: 'https://dev-services.trimbleplatform.ninja/contentpricingmanager/contentpricingsignalrhub',
  contentProcurementManagerURI: 'https://dev-services.trimbleplatform.ninja/contentprocurementmanager',
  extendedProjectsURI: 'https://dev-services.trimbleplatform.ninja/extendedprojects',
  featureFlagURI: 'https://dev-services.trimbleplatform.ninja/featureflags',
  licenseFeatures: [<Feature>{ coreFeature: 'FEA-MEP-CORE', licenseType: LicenseType.EmsNamed }],
  licenseURI: 'https://dev-services.trimbleplatform.ninja/licenses/v3',
  loggerURI: '',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  logRocketKey: 'nrtgow/construction-xchange',
  procurementOrderURI: 'https://dev-services.trimbleplatform.ninja/procurementorder',
  productId: '4ecf2337-31e7-4461-b76e-75030032c312',
  production: false,
  redirectUrl: 'https://dev-shared-projects-desktop-ui.trimbleplatform.ninja/login',
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' },
  showToasts: true,
  termsCommonTag: 'MEP-COMMON',
  termsURI: 'https://dev-services.trimbleplatform.ninja/termsofservices',
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20Shared-Projects-Desktop-UI-preprod&response_type=code&redirect_uri=',
  type: 'dev',
};
