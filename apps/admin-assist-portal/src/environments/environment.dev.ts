import { LocalesRecord } from '@hcworkspace/shared/application-settings/model';
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  consumerKey: '800c8f5b-0ec0-43a0-9eb4-806a6f1cac5f',
  productId: '1361bd84-46d9-422b-b52c-2110977702dd',
  production: false,
  redirectUrl: 'https://admin-assist-portal.dev.tradeservice.com/transition',
  tpaasUrl: 'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20admin-assist-portal-dev&response_type=code&redirect_uri=',
  clientIdQ: '&client_id=',
  region: 'NA',
  type: 'dev',
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB' }
};