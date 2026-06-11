import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  authenticationURI: 'https://stg-services.trimbleplatform.ninja/authentications',
  authorizationURI: 'https://stg-services.trimbleplatform.ninja/authorizations',
  consumerKey: 'd6976c05-f6d3-478a-8774-de5363f26796',
  productId: 'b994fb07-03ac-5f49-b69b-3e7612e6b36e',
  production: false,
  clientIdQ: '&client_id=',
  region: 'NA',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  redirectUrl: 'https://asset-iq.staging.tradeservice.com/transition',
  tpaasUrl: 'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20asset-iq-portal-stg&response_type=code&redirect_uri=',
  type: 'stg',
};