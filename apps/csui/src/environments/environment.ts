import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  authenticationURI: 'https://dev-services.trimbleplatform.ninja/authentications/v3',
  authorizationURI: 'https://dev-services.trimbleplatform.ninja/authorizations',
  clientIdQ: '&client_id=',
  consumerKey: '',  //TODO
  hvacShopURI: '', // TODO http://localhost:35663/extendedprojects
  loggerURI: '',
  productId: '', //TODO
  production: false,
  redirectUrl: 'http://localhost:4200/login',
  // eslint-disable-next-line @typescript-eslint/naming-convention
  showToasts: true,
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20csui-preprod&response_type=code&redirect_uri=',
  type: 'dev',
};
