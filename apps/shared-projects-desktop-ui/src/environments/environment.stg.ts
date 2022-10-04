import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { Feature, LicenseType } from '@hcworkspace/shared/platform/mep-license/model';

import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  applicationHome: 'projects',
  applicationId: 'shared-projects-desktop-ui',
  applicationName: 'shared-projects-desktop-ui',
  applicationSettingsURI: 'https://stg-services.trimbleplatform.ninja/applicationsettings',
  aptrinsicKey: "",
  authenticationURI: 'https://stg-services.trimbleplatform.ninja/authentications/v3',
  authorizationURI: 'https://stg-services.trimbleplatform.ninja/authorizations',
  clientIdQ: '&client_id=',
  connectLicensesURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  connectURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  consumerKey: '112eccbf-0501-43c4-896b-f2a9070d9dc0',
  contentPricingSignalrURI: "",
  contentProcurementManagerURI: 'https://stg-services.trimbleplatform.ninja/contentprocurementmanager',
  extendedProjectsURI: 'https://stg-services.trimbleplatform.ninja/extendedprojects',
  featureFlagURI: 'https://stg-services.trimbleplatform.ninja/featureflags',
  licenseFeatures: [<Feature>{ coreFeature: 'FEA-MEP-CORE', licenseType: LicenseType.EmsNamed }],
  licenseURI: 'https://stg-services.trimbleplatform.ninja/licenses/v3',
  loggerURI: '',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  logRocketKey: "",
  procurementOrderURI: "",
  productId: "5691dc84-3ad8-488c-9dfb-f9c6f868252a",
  production: false,
  redirectUrl: "https://stg-shared-projects-desktop-ui.trimbleplatform.ninja/login",
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' },
  showToasts: true,
  termsCommonTag: 'MEP-COMMON',
  termsURI: 'https://stg-services.trimbleplatform.ninja/termsofservices',
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20Shared-Projects-Desktop-UI-preprod&response_type=code&redirect_uri=',
  type: 'stg',
};
