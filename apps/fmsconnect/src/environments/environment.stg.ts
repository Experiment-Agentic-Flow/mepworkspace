
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  production: false,
  type: 'stage',
  fmsEnvironment: 'stage',
  aptrinsicKey: 'AP-N8RV6NKLW8RJ-2-2',
  authenticationURI: 'https://stg-services.trimbleplatform.ninja/authentications/v3',
  authorizationURI: 'https://stg-services.trimbleplatform.ninja/authorizations',
  clientIdQ: '&client_id=',
  consumerKey: '041536cc-9cf9-47e0-9a3c-63996596659f',
  productId: 'f5d8f3e5-1254-4548-8140-7300ee0c51a9',
  redirectUrl: 'https://stg-fms-connect.trimbleplatform.ninja/login',
  tpaasUrl: 'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20AnywhereIntegrationWithTrimbleConnectFMS&response_type=code&redirect_uri='
};
