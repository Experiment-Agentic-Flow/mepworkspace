import { LocalesRecord } from '@hcworkspace/shared/application-settings/model';
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  consumerKey: '3d62fcec-0d72-4c9b-9248-3326f0f7c028',
  productId: 'a2c00c2f-63d7-4a83-b954-daa66977aa07',
  production: false,
  redirectUrl: 'https://admin-assist.staging.tradeservice.com/transition',
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20admin_assist_ui_stg%20admin-assist-service-stg%20erp-registration-service-stg%20distributor-onboarding-service-stg&response_type=code&redirect_uri=',
  clientIdQ: '&client_id=',
  region: 'NA',
  type: 'stg',
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB' },
  tradeServiceUrl: 'https://tsl.staging.tradeservice.com/',
  myProfileUrl: 'https://stage.myprofile.trimblecloud.com/home',
  sourcingReportsUrl: 'http://az-s-w-app-01/sourcing',
};
