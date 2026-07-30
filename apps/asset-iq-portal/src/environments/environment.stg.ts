import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  authenticationURI: 'https://stg-services.trimbleplatform.ninja/authentications',
  authorizationURI: 'https://stg-services.trimbleplatform.ninja/authorizations',
  consumerKey: '45436e5e-5be1-40b3-8208-bfdc0a3ceea4',
  productId: 'b994fb07-03ac-5f49-b69b-3e7612e6b36e',
  production: false,
  clientIdQ: '&client_id=',
  region: 'NA',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  redirectUrl: 'https://asset-iq-staging.mepdevelopment.net/transition',
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20asset-iq-portal-ui-stg&response_type=code&redirect_uri=',
  type: 'stg',
  myProfileUrl: 'https://stage.myprofile.trimblecloud.com/home',
};
