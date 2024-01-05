import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  authenticationURI: 'https://dev-services.trimbleplatform.ninja/authentications/v3',
  authorizationURI: 'https://dev-services.trimbleplatform.ninja/authorizations',
  clientIdQ: '&client_id=',
  consumerKey: '', //TODO
  hvacShopURI: '', //TODO
  loggerURI: '',
  productId: '', //TODO
  production: false,
  redirectUrl: 'https://dev-content-command-portal.trimbleplatform.ninja/login',
  showToasts: true,
  tpaasUrl: // fix this
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20content-command-portal-preprod&response_type=code&redirect_uri=',
  type: 'dev',
};
