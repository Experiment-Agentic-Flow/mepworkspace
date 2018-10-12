export const environment = {
  production: false,

  /*********************begin tpaas vars***********************/
  tpassUrl: 'https://identity.trimble.com/i/oauth2/authorize?scope=openid&response_type=code&redirect_uri=',
  //this redirectUrl is the registered tpass honeycomb for local, will need to register
  redirectUrl: 'https://stg-hcui.trimbleplatform.ninja/login',
  clientIdQ: '&client_id=',
  //product used for call into authentication
  //tpaas registerd honeycomb for local
  consumerKey: 'aq7xKXVZA5rzfYx8poH2XTC17yYa',
  consumerSecret: 'S6zkqtpPohgu245bLLwJzMNw2yca',
  /*********************end tpaas vars***********************/
  // auth
  authenicationURI: 'https://stg-services.trimbleplatform.ninja/authentications',
  licenseURI: 'https://stg-services.trimbleplatform.ninja/licenses',
  estimateURI: 'https://stg-services.trimbleplatform.ninja/estimates',
  honeycombProductSKU: 'HON-LCC-PROD-D',
  defaultLandingPage: 'estimates',
  takeoffURI: 'takeoffuri-goes-here',
  toolsURI: 'toolsuri-goes-here',
  settingsURI: 'settingsuri-goes-here',
  drawingsURI: 'https://stg-portal.mepdevelopment.com',
};

