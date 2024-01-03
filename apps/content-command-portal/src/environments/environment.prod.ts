import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  authenticationURI: 'https://services.trimbleplatform.com/authentications/v3',
  authorizationURI: 'https://services.trimbleplatform.com/authorizations',
  clientIdQ: '&client_id=',
  consumerKey: '', //TODO
  hvacShopURI: '', //TODO
  loggerURI: '',
  productId: '', //TODO
  production: true,
  redirectUrl: "https://csui.trimbleplatform.com/login",
  showToasts: false,
  tpaasUrl:
    'https://id.trimble.com/oauth/authorize?scope=openid%20content-command-portal&response_type=code&redirect_uri=',
  type: 'prod'
};
