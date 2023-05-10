import { IEnvironment } from './ienvironment';

export const environment : IEnvironment = {
  production: true,
  type: 'prod',
  fmsEnvironment: 'prod',
  aptrinsicKey: 'AP-N8RV6NKLW8RJ-2',
  authenticationURI: 'https://services.trimbleplatform.com/authentications/v3',
  authorizationURI: 'https://services.trimbleplatform.com/authorizations',
  clientIdQ: '&client_id=',
  consumerKey: 'f5b577bf-0dda-44a8-b35f-7d8cc3dd9bfc',
  productId: '65d15820-e36f-4b42-b131-b73c52627f18',
  redirectUrl: 'https://fms-connect.trimbleplatform.com/login',
  tpaasUrl: 'https://id.trimble.com/oauth/authorize?scope=openid%20anywhere-integration-with-trimble-connect-fms&response_type=code&redirect_uri='
};
