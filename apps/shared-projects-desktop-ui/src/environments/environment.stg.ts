import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { Feature, LicenseType } from '@hcworkspace/shared/mep-license-v3/model';

import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  applicationHome: 'projects',
  applicationId: 'shared-projects-desktop-ui',
  applicationName: 'shared-projects-desktop-ui',
  applicationSettingsURI: 'https://dev-services.trimbleplatform.ninja/applicationsettings',
  aptrinsicKey: null,
  authenticationURI: 'https://dev-services.trimbleplatform.ninja/authentications/v3',
  authorizationURI: 'https://dev-services.trimbleplatform.ninja/authorizations',
  clientIdQ: '&client_id=',
  connectLicensesURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  connectURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  consumerKey: null,
  contentPricingSignalrURI: null,
  contentProcurementManagerURI: 'https://dev-services.trimbleplatform.ninja/contentprocurementmanager',
  distributorManagementURI: 'https://cloud.dev.api.trimblecloud.com/topaz/distributor-relationship',
  distributorPricingURI: 'https://dev-services.trimbleplatform.ninja/contentpricingmanager/distributorpricing',
  extendedProjectsURI: 'https://dev-services.trimbleplatform.ninja/extendedprojects',
  featureFlagURI: 'https://dev-services.trimbleplatform.ninja/featureflags',
  licenseFeatures: [<Feature>{ coreFeature: 'FEA-MEP-CORE', licenseType: LicenseType.EmsNamed }],
  licenseURI: 'https://dev-services.trimbleplatform.ninja/licenses/v3',
  loggerURI: '',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  logRocketKey: null,
  procurementOrderURI: null,
  productId: null,
  production: false,
  redirectUrl: null,
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' },
  showToasts: true,
  termsCommonTag: 'MEP-COMMON',
  termsURI: 'https://dev-services.trimbleplatform.ninja/termsofservices',
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep_cxui_dev&response_type=code&redirect_uri=',
  type: 'dev',
};
