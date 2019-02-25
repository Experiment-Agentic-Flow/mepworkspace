export const environment = {
  production: false,

  /*********************begin tpaas vars***********************/
  tpassUrl: 'https://identity.trimble.com/i/oauth2/authorize?scope=openid&response_type=code&redirect_uri=',
  //this redirectUrl is the registered tpass honeycomb for local, will need to register
  redirectUrl: 'https://stg-hcui.trimbleplatform.ninja/login',
  clientIdQ: '&client_id=',
  //product used for call into authentication
  //tpaas registerd honeycomb for stage
  consumerKey: 'aq7xKXVZA5rzfYx8poH2XTC17yYa',
  productId: '763d129c-b42c-492c-b42e-0f87315069e9',
  logoutUrl: 'https://identity.trimble.com/i/commonauth?commonAuthLogout=true&type=samlsso&sessionDataKey=E294FEF4A64BF7E14940E2964F78E351&commonAuthCallerPath=https%3A%2F%2Fstg-hcui.trimbleplatform.ninja%3A%2Flogin',
  /*********************end tpaas vars***********************/
  // auth
  authenicationURI: 'https://stg-services.trimbleplatform.ninja/authentications',
  licenseURI: 'https://stg-services.trimbleplatform.ninja/licenses',
  estimateURI: 'https://stg-services.trimbleplatform.ninja/estimates',
  honeycombProductSKU: 'HON-LCC-PROD-D',
  takeoffURI: 'https://stg-services.trimbleplatform.ninja/takeoffs',
  toolsURI: 'toolsuri-goes-here',
  settingsURI: 'settingsuri-goes-here',
  drawingsURI: 'https://stg-services.trimbleplatform.ninja/drawings',
  drawingsConvertURI: 'https://stg-services.trimbleplatform.ninja/conversions',
  drawingScalesURI: 'https://stg-services.trimbleplatform.ninja/canvasutilities',
  closeoutURI: 'TBD',
  summaryURI: 'tbd',
};

