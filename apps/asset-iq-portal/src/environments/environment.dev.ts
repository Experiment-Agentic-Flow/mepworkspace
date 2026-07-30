import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  authenticationURI: 'https://stg-services.trimbleplatform.ninja/authentications',
  authorizationURI: 'https://stg-services.trimbleplatform.ninja/authorizations',
  consumerKey: 'f5817e52-abbb-4f50-9f48-6a7daee61c83',
  productId: '834be5af-11ef-54f4-8a4e-8e435f0a5f77',
  production: false,
  clientIdQ: '&client_id=',
  region: 'NA',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  redirectUrl: 'https://asset-iq-dev.mepdevelopment.net/transition',
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20asset-iq-portal-ui-dev&response_type=code&redirect_uri=',
  type: 'dev',
  myProfileUrl: 'https://stage.myprofile.trimblecloud.com/home',
};
