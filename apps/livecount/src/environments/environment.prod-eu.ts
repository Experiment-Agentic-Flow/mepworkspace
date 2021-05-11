import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  production: true,
  productId: '0fee42c1-bb9d-46cb-b558-528f3f5ff724',
  tpassUrl: 'https://identity.trimble.com/i/oauth2/authorize?scope=openid&response_type=code&redirect_uri=',
  redirectUrl: 'http://localhost:4200/login', // TODO:we have not yet deployment for PROD-EU (also update logout url)
  clientIdQ: '&client_id=',
  consumerKey: 'BfzENKN_UxdRZnJEF6R9jlqbfTEa',
  logoutUrl:
    'https://identity.trimble.com/i/commonauth?commonAuthLogout=true&type=samlsso&sessionDataKey=E294FEF4A64BF7E14940E2964F78E351&commonAuthCallerPath=http%3A%2F%2Flocalhost%3A4200%2Flogin',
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
  notificationsSettings: { 
    notificationsURI: 'https://livecount.trimble.co.uk/notifications',
    notificationsHubName: 'NotificationsHub'
  },
};
