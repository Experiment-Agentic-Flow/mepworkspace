import { IEnvironment } from './ienvironment'

export const environment: IEnvironment = {
  production: false,
  productId: '7aac7237-b154-4263-85c4-c432e633792e',
  tpassUrl: 'https://identity-stg.trimble.com/i/oauth2/authorize?scope=openid&response_type=code&redirect_uri=',
  redirectUrl: 'http://localhost:4200/login',
  clientIdQ: '&client_id=',
  consumerKey: 'o_JZq4_W3FvKaAYFDH4nAFc7mQga',
  logoutUrl: 'https://identity-stg.trimble.com/i/commonauth?commonAuthLogout=true&type=samlsso&sessionDataKey=E294FEF4A64BF7E14940E2964F78E351&commonAuthCallerPath=http%3A%2F%2Flocalhost%3A4200%2Flogin',
  authenticationURI: 'https://dev-services.trimbleplatform.ninja/authentications',
};
