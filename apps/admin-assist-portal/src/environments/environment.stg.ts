import { LocalesRecord } from '@hcworkspace/shared/application-settings/model';
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  consumerKey: '091775ad-a6ae-4f65-921b-07b157e4a538',
  productId: 'a2c00c2f-63d7-4a83-b954-daa66977aa07',
  production: false,
  redirectUrl: 'https://admin-assist-portal.staging.tradeservice.com/transition',
  tpaasUrl: 'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20admin-assist-portal-staging&response_type=code&redirect_uri=',
  clientIdQ: '&client_id=',
  region: 'NA',
  type: 'stg',
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB' }
};