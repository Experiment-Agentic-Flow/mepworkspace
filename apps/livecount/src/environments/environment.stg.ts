import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  production: false,
  productId: 'edb2161f-a79e-45c5-b3d3-2d477b2edc12',
  tpassUrl: 'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep-workspace-livecount-dev&response_type=code&redirect_uri=',
  redirectUrl: 'https://stg-livecountapp.mepdevelopment.com/login',
  clientIdQ: '&client_id=',
  consumerKey: '09c63cf8-8f33-412c-96db-b0846bec5989',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout?commonAuthLogout=true&type=samlsso&sessionDataKey=E294FEF4A64BF7E14940E2964F78E351&commonAuthCallerPath=http%3A%2F%2Flocalhost%3A4200%2Flogin',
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
};
