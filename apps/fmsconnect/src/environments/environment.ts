
import { IEnvironment } from './ienvironment';

export const environment : IEnvironment = {
  production: false,
  type: 'dev',
  fmsEnvironment: 'stage',
  aptrinsicKey: 'AP-N8RV6NKLW8RJ-2-3',
  authenticationURI: 'https://dev-services.trimbleplatform.ninja/authentications/v3',
  authorizationURI: 'https://dev-services.trimbleplatform.ninja/authorizations',
  clientIdQ: '&client_id=',
  consumerKey: '112eccbf-0501-43c4-896b-f2a9070d9dc0',
  productId: 'e7149d23-0631-42db-9942-fe9cdc25b051',
  redirectUrl: 'http://localhost:4200/login',
  tpaasUrl: 'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20Shared-Projects-Desktop-UI-preprod&response_type=code&redirect_uri='
};
