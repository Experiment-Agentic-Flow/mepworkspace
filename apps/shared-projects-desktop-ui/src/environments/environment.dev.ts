import { LocalesRecord } from '@hcworkspace/shared/application-settings/model';

import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  applicationSettingsURI: 'https://dev-services.trimbleplatform.ninja/applicationsettings',
  authenticationURI: 'https://dev-services.trimbleplatform.ninja/authentications/v3',
  authorizationURI: 'https://dev-services.trimbleplatform.ninja/authorizations',
  clientIdQ: '&client_id=',
  connectLicensesURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  connectURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  consumerKey: '112eccbf-0501-43c4-896b-f2a9070d9dc0',
  extendedProjectsURI: 'https://dev-services.trimbleplatform.ninja/extendedprojects',
  loggerURI: '',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  productId: '4ecf2337-31e7-4461-b76e-75030032c312',
  production: false,
  redirectUrl: 'https://dev-shared-projects-desktop-ui.trimbleplatform.ninja/login',
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' },
  showToasts: true,
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20Shared-Projects-Desktop-UI-preprod&response_type=code&redirect_uri=',
  type: 'dev',
};
