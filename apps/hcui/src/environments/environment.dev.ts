export const environment = {
    production: false,


/*********************begin tpaas vars***********************/
tpassUrl: 'https://identity.trimble.com/i/oauth2/authorize?scope=openid&response_type=code&redirect_uri=',
//this redirectUrl is the registered tpass honeycomb for local, will need to register
redirectUrl: 'https://dev-hcui.trimbleplatform.ninja/login',
clientIdQ: '&client_id=',
//product used for call into authentication
//tpaas registerd honeycomb for local
consumerKey: 'rw0f6OqywRENHawlh49Ho9Ndj8ca',
productId: '24f2b8c5-e2d9-4dee-812d-70e5afb9394a',
logoutUrl: 'https://identity.trimble.com/i/commonauth?commonAuthLogout=true&type=samlsso&sessionDataKey=E294FEF4A64BF7E14940E2964F78E351&commonAuthCallerPath=https%3A%2F%2Fdev-hcui.trimbleplatform.ninja%3A%2Flogin',
/*********************end tpaas vars***********************/

  authenicationURI: 'https://dev-services.trimbleplatform.ninja/authentications',
  licenseURI: 'https://dev-services.trimbleplatform.ninja/licenses',
  estimateURI: 'https://dev-services.trimbleplatform.ninja/estimates',
  takeoffURI: 'https://dev-services.trimbleplatform.ninja/takeoffs',
  toolsURI: 'toolsuri-goes-here',
  settingsURI: 'settingsuri-goes-here',
  drawingsURI: 'https://dev-services.trimbleplatform.ninja/drawings',
  drawingsConvertURI: 'https://dev-services.trimbleplatform.ninja/conversions',
  closeoutURI: 'TBD',
  drawingScalesURI: 'https://dev-services.trimbleplatform.ninja/canvasutilities',
  summaryURI: 'tbd',
  // from entitlements and used to fetch license
  honeycombProductSKU: 'HON-LCC-PROD-D'
};
