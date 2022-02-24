import { LocalesRecord } from "@hcworkspace/data-models/estimate-models";
import { IEnvironment } from "./ienvironment";

export const environment: IEnvironment = {
  production: false,
  type: 'dev',
  applicationId:'craft-table',
  tpassUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep_ctui_local&response_type=code&redirect_uri=',
  redirectUrl: 'http://localhost:4200/login',
  clientIdQ: '&client_id=',
  consumerKey: 'afe7527a-f0ca-423a-811e-6ea70e998386',
  authenticationURI: 'https://dev-services.trimbleplatform.ninja/authentications/v3',
  authorizationURI: 'https://dev-services.trimbleplatform.ninja/authorizations',
  productId: '8221bb8d-bcff-4da3-8953-9db62ae19859',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  licenseURI: 'https://dev-services.trimbleplatform.ninja/licenses/v3',
  loggerURI: '',
  showToasts: true,
  applicationSettingsURI: 'https://dev-services.trimbleplatform.ninja/applicationsettings',
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' },
  featureFlagURI: 'https://dev-services.trimbleplatform.ninja/featureflags',
  applicationHome: 'welcome',
  aptrinsicKey: '',
  termsURI: 'https://dev-services.trimbleplatform.ninja/termsofservices', //"http://localhost:50010/termsofservices";
}
