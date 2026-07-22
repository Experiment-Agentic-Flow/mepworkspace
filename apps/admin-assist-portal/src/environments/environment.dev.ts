import { LocalesRecord } from '@hcworkspace/shared/application-settings/model';
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  consumerKey: 'ce82ac1d-212b-41e3-b9c7-65e4f785f134',
  productId: '1361bd84-46d9-422b-b52c-2110977702dd',
  production: false,
  redirectUrl: 'https://admin-assist.dev.tradeservice.com/transition',
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20admin_assist_ui_dev%20admin-assist-service-dev%20erp-registration-service-dev%20distributor-onboarding-service-dev&response_type=code&redirect_uri=',
  clientIdQ: '&client_id=',
  region: 'NA',
  type: 'dev',
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB' },
  tradeServiceUrl: 'https://tsl.dev.tradeservice.com/',
  myProfileUrl: 'https://stage.myprofile.trimblecloud.com/home',
  sourcingReportsUrl: 'http://az-d-w-app-01/sourcing',
};
