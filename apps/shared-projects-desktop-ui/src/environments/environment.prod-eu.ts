import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { Feature, LicenseType } from '@hcworkspace/shared/platform/mep-license/model';

import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  applicationHome: 'projects',
  applicationId: 'shared-projects-desktop-ui',
  applicationName: 'shared-projects-desktop-ui',
  applicationSettingsURI: 'https://euservices.trimbleplatform.com/applicationsettings',
  aptrinsicKey: "",
  authenticationURI: 'https://services.trimbleplatform.com/authentications/v3',
  authorizationURI: 'https://services.trimbleplatform.com/authorizations',
  clientIdQ: '&client_id=',
  connectLicensesURI: 'https://app21.connect.trimble.com/tc/api/2.0',
  connectURI: 'https://app21.connect.trimble.com/tc/api/2.0',
  consumerKey: '4dc5de7a-eaf4-4bdb-939c-81d7d96e279e',
  contentPricingSignalrURI: "",
  contentProcurementManagerURI: 'https://euservices.trimbleplatform.com/contentprocurementmanager',
  extendedProjectsURI: 'https://euservices.trimbleplatform.com/extendedprojects',
  featureFlagURI: 'https://services.trimbleplatform.com/featureflags',
  licenseFeatures: [<Feature>{ coreFeature: 'FEA-MEP-CORE', licenseType: LicenseType.EmsNamed }],
  licenseURI: 'https://services.trimbleplatform.com/licenses/v3',
  loggerURI: '',
  logoutUrl: 'https://id.trimble.com/oauth/logout',
  logRocketKey: "",
  procurementOrderURI: "",
  productId: 'f2971797-fb80-4d73-af0e-5b151438bd5d',
  production: true,
  redirectUrl: "https://shared-projects-desktop-ui.trimbleplatform.com/login",
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' },
  showToasts: false,
  termsCommonTag: 'MEP-COMMON',
  termsURI: 'https://services.trimbleplatform.com/termsofservices',
  tpaasUrl:
    'https://id.trimblecloud.com/oauth/authorize?scope=openid%20Shared-Projects-Desktop-UI&response_type=code&redirect_uri=',
  type: 'prod'
};
