
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  production: false,
  type: 'dev',
  fmsEnvironment: 'stage',
  aptrinsicKey: 'AP-N8RV6NKLW8RJ-2-3',
  authenticationURI: 'https://dev-services.trimbleplatform.ninja/authentications/v3',
  authorizationURI: 'https://dev-services.trimbleplatform.ninja/authorizations',
  clientIdQ: '&client_id=',
  consumerKey: '041536cc-9cf9-47e0-9a3c-63996596659f',
  productId: '0c11703c-0af2-42f8-a5bb-700e75b9025e',
  redirectUrl: 'https://dev-fms-connect-ui.trimbleplatform.ninja/login',
  tpaasUrl: 'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20AnywhereIntegrationWithTrimbleConnectFMS&response_type=code&redirect_uri='
};
