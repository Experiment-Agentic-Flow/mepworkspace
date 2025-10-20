import { LocalesRecord } from '@hcworkspace/shared/application-settings/model';
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  logoutUrl: 'https://id.trimble.com/oauth/logout',
  consumerKey: '2e2f672a-fcf7-4a95-96c5-774ddd65e08b',
  productId: '9c0e6bf0-43cd-4cc0-8831-dd98b8fa3628',
  production: true,
  redirectUrl: 'https://admin-assist-portal.trimble.com/transition',
  tpaasUrl: 'https://id.trimble.com/oauth/authorize?scope=openid%20admin-assist-portal&response_type=code&redirect_uri=',
  clientIdQ: '&client_id=',
  region: 'NA',
  type: 'prod',
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB' }
};