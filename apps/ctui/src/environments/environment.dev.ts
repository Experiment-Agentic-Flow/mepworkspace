import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  production: false,
  type: 'dev',
  applicationId:'craft-table',
  tpassUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep_ctui_dev&response_type=code&redirect_uri=',
  redirectUrl: 'https://dev-cxui.trimbleplatform.ninja/login',
  clientIdQ: '&client_id=',
  consumerKey: 'e7e64ec7-9d98-4532-939f-2c55bb494135',
  authenticationURI: 'https://dev-services.trimbleplatform.ninja/authentications/v3',
  authorizationURI: 'https://dev-services.trimbleplatform.ninja/authorizations',
  productId: 'a71a3d50-658f-4f2c-8a24-096738f38785',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  licenseURI: 'https://dev-services.trimbleplatform.ninja/licenses/v3',
  loggerURI: '',
  showToasts: true,
  applicationSettingsURI: 'https://dev-services.trimbleplatform.ninja/applicationsettings',
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' },
  featureFlagURI: 'https://dev-services.trimbleplatform.ninja/featureflags',
  applicationHome: 'welcome',
  aptrinsicKey: '',
  termsURI: 'https://dev-services.trimbleplatform.ninja/termsofservices',
};
