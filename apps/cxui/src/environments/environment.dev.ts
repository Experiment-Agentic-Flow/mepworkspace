import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  production: false,
  type: 'dev',
  applicationId: 'construction-xchange',
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep_cxui_dev&response_type=code&redirect_uri=',
  redirectUrl: 'https://dev-cxui.trimbleplatform.ninja/login',
  clientIdQ: '&client_id=',
  consumerKey: '7110a809-a1e0-438e-84d8-e81ff61bbbe9',
  authenticationURI: 'https://dev-services.trimbleplatform.ninja/authentications/v3',
  authorizationURI: 'https://dev-services.trimbleplatform.ninja/authorizations',
  productId: '45b59d64-4284-48f5-9e74-5004e5c4da1e',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  licenseURI: 'https://dev-services.trimbleplatform.ninja/licenses/v3',
  loggerURI: '',
  showToasts: true,
  applicationSettingsURI: 'https://dev-services.trimbleplatform.ninja/applicationsettings',
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' },
  featureFlagURI: 'https://dev-services.trimbleplatform.ninja/featureflags',
  applicationHome: 'projects',
  aptrinsicKey: 'AP-X1AUUBWKZXTL-2-2',
  termsURI: 'https://dev-services.trimbleplatform.ninja/termsofservices',
  distributorManagementURI: 'https://cloud.dev.api.trimblecloud.com/topaz/distributor-relationship',
  logRocketKey: 'nrtgow/construction-xchange',
  connectURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  connectLicensesURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  extendedProjectsURI: 'https://dev-services.trimbleplatform.ninja/extendedprojects/project'
};
