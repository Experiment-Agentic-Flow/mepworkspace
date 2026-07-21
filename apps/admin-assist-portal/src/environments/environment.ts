import { LocalesRecord } from '@hcworkspace/shared/application-settings/model';
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  consumerKey: 'dd9d3065-65da-4b03-bee2-bf9b29b4279b',
  productId: '0973b53b-d51b-4ac5-a06f-b8cf35b2cd26',
  production: false,
  redirectUrl: 'http://localhost:4200/transition',
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20admin_assist_ui_local%20admin-assist-service-dev%20erp-registration-service-dev%20distributor-onboarding-service-dev&response_type=code&redirect_uri=',
  clientIdQ: '&client_id=',
  region: 'NA',
  type: 'dev',
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB' },
  tradeServiceUrl: 'https://tsl.dev.tradeservice.com/',
  myProfileUrl: 'https://stage.myprofile.trimblecloud.com/home',
  sourcingReportsUrl: 'http://az-d-w-app-01/sourcing',
};
