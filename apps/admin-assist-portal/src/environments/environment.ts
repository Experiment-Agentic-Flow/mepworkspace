import { LocalesRecord } from '@hcworkspace/shared/application-settings/model';
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  consumerKey: '02c600eb-a24a-4da2-b620-04d5c2f3efa9',
  productId: '0973b53b-d51b-4ac5-a06f-b8cf35b2cd26',
  production: false,
  redirectUrl: 'http://localhost:4200/transition',
  tpaasUrl: 'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20admin-assist-portal-local&response_type=code&redirect_uri=',
  clientIdQ: '&client_id=',
  region: 'NA',
  type: 'dev',
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB' }
};