// This file can be replaced during build by using the `fileReplacements` array.
// `ng build ---prod` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
  production: false,
  isUnitTestEnvironment: false,

  /*********************begin tpaas vars***********************/
  tpassUrl: 'https://identity.trimble.com/i/oauth2/authorize?scope=openid&response_type=code&redirect_uri=',
  //this redirectUrl is the registered tpass honeycomb for local, will need to register
  redirectUrl: 'http://localhost:4200/login',
  clientIdQ: '&client_id=',
  //product used for call into authentication
  //tpaas registerd honeycomb for local
  consumerKey: 'BLmZfjGSUH0AEPp7SEU1z0vNgrQa',
  productId: '93f253ca-db35-432e-829b-1f3edb86c2cd',
  logoutUrl: 'https://identity.trimble.com/i/commonauth?commonAuthLogout=true&type=samlsso&sessionDataKey=E294FEF4A64BF7E14940E2964F78E351&commonAuthCallerPath=http%3A%2F%2Flocalhost%3A4200%2Flogin',
  /*********************end tpaas vars***********************/

  // local
  // authenicationURI: 'http://localhost:5000/authentications',
  // licenseURI: 'http://localhost:5000/licenses',
  //estimateURI: 'http://localhost:49791/estimates',
  // takeoffURI: 'http://localhost:49792/takeoffs',

  //dev
  authenicationURI: 'https://dev-services.trimbleplatform.ninja/authentications',
  licenseURI: 'https://dev-services.trimbleplatform.ninja/licenses',
  //takeoffURI: 'https://dev-services.trimbleplatform.ninja/takeoffs',
  ticksheetURI: 'deprecated',
  // estimateURI: 'http://localhost:49791/estimates',
  // takeoffURI: 'http://localhost:49792/takeoffs',
  //dev
  takeoffURI: 'https://dev-services.trimbleplatform.ninja/takeoffs',
  toolsURI: 'toolsuri-goes-here',
  settingsURI: 'settingsuri-goes-here',
  estimateURI: 'https://dev-services.trimbleplatform.ninja/estimates',
  drawingsURI: 'https://dev-services.trimbleplatform.ninja/drawings',
  drawingsConvertURI: 'https://dev-services.trimbleplatform.ninja/conversions',
  drawingsConvertURI1: 'http://127.0.0.1:49798/conversions',
  drawingScalesURI: 'https://dev-portal.mepdevelopment.com', //temp till we find a new home for scales
  // from entitlements and used to fetch license
  honeycombProductSKU: 'HON-LCC-PROD-D'
};

/*
 * In development mode, to ignore zone related error stack frames such as
 * `zone.run`, `zoneDelegate.invokeTask` for easier debugging, you can
 * import the following file, but please comment it out in production mode
 * because it will have performance impact when throw error
 */
// import 'zone.js/dist/zone-error';  // Included with Angular CLI.
