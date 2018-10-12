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
  consumerSecret: 'nzKenFgc7XL2SA5QkJbFMD81t44a',
  /*********************end tpaas vars***********************/

  authenicationURI: 'https://dev-services.trimbleplatform.ninja/authentications',
  licenseURI: 'https://dev-services.trimbleplatform.ninja/licenses',
  estimateURI: 'https://dev-services.trimbleplatform.ninja/estimates',
  takeoffURI: 'https://dev-portal.mepdevelopment.com/takeoff',
  drawingsURI: 'https://dev-portal.mepdevelopment.com',

  toolsURI: 'toolsuri-goes-here',
  settingsURI: 'settingsuri-goes-here',
  // from entitlements and used to fetch license
  honeycombProductSKU: 'HON-LCC-PROD-D',
  defaultLandingPage: 'estimates'
};
