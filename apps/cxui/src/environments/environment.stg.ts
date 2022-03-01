import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  production: true,
  type: 'stg',
  applicationId: 'construction-xchange',
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep_cxui_stg&response_type=code&redirect_uri=',
  redirectUrl: 'https://stg-cxui.trimbleplatform.ninja/login',
  clientIdQ: '&client_id=',
  consumerKey: '1aab3b24-be8b-4239-b600-6695993e1d64',
  authenticationURI: 'https://stg-services.trimbleplatform.ninja/authentications/v3',
  authorizationURI: 'https://stg-services.trimbleplatform.ninja/authorizations',
  productId: '95dd6a01-315b-4f64-b915-27222d3a2a24',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  licenseURI: '',
  loggerURI: '',
  showToasts: true,
  applicationSettingsURI: 'https://stg-services.trimbleplatform.ninja/applicationsettings',
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' },
  featureFlagURI: 'https://stg-services.trimbleplatform.ninja/featureflags',
  applicationHome: 'projects',
  aptrinsicKey: 'AP-X1AUUBWKZXTL-2-2',
  termsURI: 'https://stg-services.trimbleplatform.ninja/termsofservices',
  distributorManagementURI: 'http://stg-topaz.mepdevelopment.net/distributors',
  logRocketKey: 'nrtgow/construction-xchange',
  connectURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  connectLicensesURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  extendedProjectsURI: 'https://stg-services.trimbleplatform.ninja/extendedprojects/project',
};
