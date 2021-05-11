import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  production: false,
  productId: 'edb2161f-a79e-45c5-b3d3-2d477b2edc12',
  tpassUrl: 'https://identity-stg.trimble.com/i/oauth2/authorize?scope=openid&response_type=code&redirect_uri=',
  redirectUrl: 'https://stg-livecountapp.mepdevelopment.com/login',
  clientIdQ: '&client_id=',
  consumerKey: '4kvij4F7wF2QcVnwxZ3QvShL8t4a',
  logoutUrl: 'https://identity-stg.trimble.com/i/commonauth?commonAuthLogout=true&type=samlsso&sessionDataKey=E294FEF4A64BF7E14940E2964F78E351&commonAuthCallerPath=https%3A%2F%2Fstg-livecountapp.mepdevelopment.com%2Flogin',
  authenticationURI: 'https://stg-services.trimbleplatform.ninja/authentications',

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
  notificationsSettings: { //TODO
    notificationsURI: 'https://stg-portal.mepdevelopment.com/notifications',
    notificationsHubName: 'NotificationsHub'
  },
};
