import { LocalesRecord } from '@hcworkspace/shared/application-settings/model';
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  logoutUrl: 'https://id.trimble.com/oauth/logout',
  consumerKey: '9ee2fcdd-0b06-4c39-b37d-1f250be1a05b',
  productId: '9c0e6bf0-43cd-4cc0-8831-dd98b8fa3628',
  production: true,
  redirectUrl: 'https://admin-assist.trimble.com/transition',
  tpaasUrl:
    'https://id.trimble.com/oauth/authorize?scope=openid%20admin_assist_ui%20admin-assist-service%20erp-registration-service%20distributor-onboarding-service&response_type=code&redirect_uri=',
  clientIdQ: '&client_id=',
  region: 'NA',
  type: 'prod',
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB' },
  tradeServiceUrl: 'https://tsl.tradeservice.com/',
  myProfileUrl: 'https://myprofile.trimble.com/home',
  sourcingReportsUrl: 'http://sourcing.am.trimblecorp.net//sourcing',
};
