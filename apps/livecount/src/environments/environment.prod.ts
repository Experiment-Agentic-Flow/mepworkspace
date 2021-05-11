import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  production: true,
  productId: '2b3c583c-73ce-4470-9cb5-97f3f533c781',
  tpassUrl: 'https://identity.trimble.com/i/oauth2/authorize?scope=openid&response_type=code&redirect_uri=',
  redirectUrl: 'http://localhost:4200/login', // TODO:we have not yet deployment for PROD (also update logout url)
  clientIdQ: '&client_id=',
  consumerKey: 'YuPz1PdmYfQx_TZdSss1FtHC1lga',
  logoutUrl:
    'https://identity.trimble.com/i/commonauth?commonAuthLogout=true&type=samlsso&sessionDataKey=E294FEF4A64BF7E14940E2964F78E351&commonAuthCallerPath=http%3A%2F%2Flocalhost%3A4200%2Flogin',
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
  notificationsSettings: { //TODO
    notificationsURI: 'https://livecount.trimble.com/notifications',
    notificationsHubName: 'NotificationsHub'
  },
};
