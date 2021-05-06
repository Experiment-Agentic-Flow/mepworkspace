import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  production: true,
  productId: '0fee42c1-bb9d-46cb-b558-528f3f5ff724',
  tpassUrl: 'https://id.trimble.com/oauth/authorize?scope=openid%20mep-workspace-livecount-prod-eu&response_type=code&redirect_uri=',
  redirectUrl: 'http://localhost:4200/login', // TODO:we have not yet deployment for PROD-EU (also update logout url)
  clientIdQ: '&client_id=',
  consumerKey: 'c8e1a1d9-5869-43cc-8091-6b5efa678af6',
  logoutUrl: 'https://id.trimble.com/oauth/logout?commonAuthLogout=true&type=samlsso&sessionDataKey=E294FEF4A64BF7E14940E2964F78E351&commonAuthCallerPath=http%3A%2F%2Flocalhost%3A4200%2Flogin',
  authenticationURI: 'https://services.trimbleplatform.com/authentications',

  productSKUs: [
    //TODO:
  ],
  trialproductSKUs: [
    //TODO:
  ],
  licenseURIv2: 'TODO',

  estimateURI: '', // TODO
  drawingsURI: '', //TODO
  drawingConvertURI: '',
  drawingScalesURI: '',
};
