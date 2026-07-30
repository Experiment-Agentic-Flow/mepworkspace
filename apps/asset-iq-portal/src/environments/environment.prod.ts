import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  logoutUrl: 'https://id.trimble.com/oauth/logout',
  authenticationURI: 'https://services.trimbleplatform.com/authentications',
  authorizationURI: 'https://services.trimbleplatform.com/authorizations',
  consumerKey: 'a3117bc0-40a1-4c87-ab66-31f103d4e293',
  productId: '7bcf5d7f-af9f-55c1-8057-74322bce3295',
  production: true,
  redirectUrl: 'https://asset-iq.trimble.com/transition',
  tpaasUrl:
    'https://id.trimble.com/oauth/authorize?scope=openid%20asset-iq-ui-portal-prod&response_type=code&redirect_uri=',
  clientIdQ: '&client_id=',
  region: 'NA',
  type: 'prod',
  myProfileUrl: 'https://myprofile.trimble.com/home',
};
