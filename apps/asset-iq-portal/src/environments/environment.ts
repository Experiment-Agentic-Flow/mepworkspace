import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  authenticationURI: 'https://stg-services.trimbleplatform.ninja/authentications',
  authorizationURI: 'https://stg-services.trimbleplatform.ninja/authorizations',
  consumerKey: '7c127e61-5434-4a44-a225-ab9662c059d8',
  productId: '6ba7b811-9dad-11d1-80b4-00c04fd430c8',
  production: false,
  clientIdQ: '&client_id=',
  region: 'NA',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  redirectUrl: 'http://localhost:4200/transition',
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20asset-iq-portal-ui-local&response_type=code&redirect_uri=',
  type: 'dev',
  myProfileUrl: 'https://stage.myprofile.trimblecloud.com/home',
};
