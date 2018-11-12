// This file can be replaced during build by using the `fileReplacements` array.
// `ng build ---prod` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
  production: false,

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
  // estimateURI: 'http://localhost:49791/estimates',
  //dev
  authenicationURI: 'https://dev-services.trimbleplatform.ninja/authentications',
  licenseURI: 'https://dev-services.trimbleplatform.ninja/licenses',
<<<<<<< HEAD

=======
  takeoffURI: 'https://dev-services.trimbleplatform.ninja/audits',
  ticksheetURI: 'https://dev-services.trimbleplatform.ninja/audits',
  toolsURI: 'toolsuri-goes-here',
  settingsURI: 'settingsuri-goes-here',
  estimateURI: 'https://dev-services.trimbleplatform.ninja/estimates',
  drawingsURI: 'https://dev-portal.mepdevelopment.com',
>>>>>>> 4533cff11710f53d30685de997f9af61c8a9a70c
  // from entitlements and used to fetch license
  honeycombProductSKU: 'HON-LCC-PROD-D',
  defaultLandingPage: 'estimates',

  takeoffURI: 'https://dev-portal.mepdevelopment.com/takeoff',
  toolsURI: 'toolsuri-goes-here',
  settingsURI: 'settingsuri-goes-here',
  estimateURI: 'https://dev-services.trimbleplatform.ninja/estimates',
  drawingsURI: 'https://dev-portal.mepdevelopment.com',
};

/*
 * In development mode, to ignore zone related error stack frames such as
 * `zone.run`, `zoneDelegate.invokeTask` for easier debugging, you can
 * import the following file, but please comment it out in production mode
 * because it will have performance impact when throw error
 */
// import 'zone.js/dist/zone-error';  // Included with Angular CLI.
