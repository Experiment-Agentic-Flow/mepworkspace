import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  production: true,
  applicationId:'craft-table',
  type: 'stg',
  tpassUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep_ctui_stg&response_type=code&redirect_uri=',
  redirectUrl: 'https://stg-cxui.trimbleplatform.ninja/login',
  clientIdQ: '&client_id=',
  consumerKey: '9eb2b003-271e-4a33-a81e-38ace55de9ae',
  authenticationURI: 'https://dev-services.trimbleplatform.ninja/authentications/v3',
  authorizationURI: 'https://dev-services.trimbleplatform.ninja/authorizations',
  productId: 'c15509fe-8cfd-44f5-a7df-ea045a3e26dc',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  licenseURI: 'https://stg-services.trimbleplatform.ninja/licenses/v3',
  loggerURI: '',
  showToasts: true,
  applicationSettingsURI: 'https://stg-services.trimbleplatform.ninja/applicationsettings',
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' },
  featureFlagURI: 'https://stg-services.trimbleplatform.ninja/featureflags',
  applicationHome: 'welcome',
  aptrinsicKey: '',
  termsURI: 'https://stg-services.trimbleplatform.ninja/termsofservices',
};
