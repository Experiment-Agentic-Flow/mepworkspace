import { LocalesRecord } from '@hcworkspace/shared/application-settings/model';
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  production: false,
  type: 'dev',
  applicationId: 'construction-xchange',
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep_cxui_local&response_type=code&redirect_uri=',
  redirectUrl: 'http://localhost:4200/login',
  clientIdQ: '&client_id=',
  consumerKey: '39ae41e4-03ef-45b0-bf58-367f9f69db1d',
  authenticationURI: 'https://dev-services.trimbleplatform.ninja/authentications/v3',
  authorizationURI: 'https://dev-services.trimbleplatform.ninja/authorizations',
  productId: '0e02177b-bae3-4303-979b-75eb23dd91d4',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  licenseURI: 'https://dev-services.trimbleplatform.ninja/licenses/v3',
  loggerURI: '',
  showToasts: true,
  applicationSettingsURI: 'https://dev-services.trimbleplatform.ninja/applicationsettings',
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' },
  featureFlagURI: 'https://dev-services.trimbleplatform.ninja/featureflags',
  applicationHome: 'projects',
  aptrinsicKey: 'AP-X1AUUBWKZXTL-2-2',
  termsURI: 'https://dev-services.trimbleplatform.ninja/termsofservices', //"http://localhost:50010/termsofservices";
  distributorManagementURI: 'https://cloud.dev.api.trimblecloud.com/topaz/distributor-relationship',
  logRocketKey: 'nrtgow/construction-xchange',
  connectURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  connectLicensesURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  extendedProjectsURI: 'https://dev-services.trimbleplatform.ninja/extendedprojects/project', // http://localhost:35663/extendedprojects/project
};
