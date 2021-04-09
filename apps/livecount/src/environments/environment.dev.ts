import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  production: false,
  productId: '35b3b9a7-1b4a-4b6c-95db-5169312f339c',
  tpassUrl: 'https://identity-stg.trimble.com/i/oauth2/authorize?scope=openid&response_type=code&redirect_uri=',
  redirectUrl: 'http://localhost:4200/login', // TODO: we have not yet deployment for DEV (also update logout url)
  clientIdQ: '&client_id=',
  consumerKey: 'bIlKT0T8UPnzj5zYxroDNrmrcUMa',
  logoutUrl: 'https://identity-stg.trimble.com/i/commonauth?commonAuthLogout=true&type=samlsso&sessionDataKey=E294FEF4A64BF7E14940E2964F78E351&commonAuthCallerPath=http%3A%2F%2Flocalhost%3A4200%2Flogin',
  authenticationURI: 'https://dev-services.trimbleplatform.ninja/authentications',
};
