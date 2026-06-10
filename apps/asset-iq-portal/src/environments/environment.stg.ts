import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  authenticationURI: 'https://stg-services.trimbleplatform.ninja/authentications/v3',
  authorizationURI: 'https://stg-services.trimbleplatform.ninja/authorizations',
  consumerKey: '', //TODO
  productId: '', //TODO
  production: false,
  redirectUrl: '', //TODO
  clientIdQ: '', //TODO
  region: 'NA',  
  tpaasUrl: '', //TODO
  type: 'stg',
};