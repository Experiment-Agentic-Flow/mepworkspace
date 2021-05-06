import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  production: true,
  productId: '2b3c583c-73ce-4470-9cb5-97f3f533c781',
  tpassUrl: 'https://id.trimble.com/oauth/authorize?scope=openid%20mep-workspace-livecount-prod&response_type=code&redirect_uri=',
  redirectUrl: 'http://localhost:4200/login', // TODO:we have not yet deployment for PROD (also update logout url)
  clientIdQ: '&client_id=',
  consumerKey: '9fcc6073-ca7c-41c1-ae00-7e35dfc6ecff',
  logoutUrl: 'https://id.trimble.com/oauth/logout?commonAuthLogout=true&type=samlsso&sessionDataKey=E294FEF4A64BF7E14940E2964F78E351&commonAuthCallerPath=http%3A%2F%2Flocalhost%3A4200%2Flogin',
  authenticationURI: 'https://services.trimbleplatform.com/authentications',

  productSKUs: [
    //TODO:
  ],
  trialproductSKUs: [
    //TODO:
  ],
  licenseURIv2: '', // TODO:

  estimateURI: '', // TODO
  drawingsURI: '', //TODO
  drawingConvertURI: '',
  drawingScalesURI: '',
};
