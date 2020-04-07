// This file can be replaced during build by using the `fileReplacements` array.
// `ng build --prod` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
  env: "dev",
  production: false,
  showToasts: false,
  isUnitTestEnvironment: false,
  tpassUrl: "https://identity-stg.trimble.com/i/oauth2/authorize?scope=openid&response_type=code&redirect_uri=",
  redirectUrl: "http://localhost:4200/login",
  clientIdQ: "&client_id=",
  consumerKey: "VbUjqLHYdCYuLf6ArBW1bWXDOaga",
  productId: "94ca3ebb-5fe6-41dd-a0a2-9e47505a0d4c",
  logoutUrl: "https://identity-stg.trimble.com/i/commonauth?commonAuthLogout=true&type=samlsso&sessionDataKey=E294FEF4A64BF7E14940E2964F78E351&commonAuthCallerPath=http%3A%2F%2Flocalhost%3A4200%2Flogin",
  closeoutURI: "https://dev-services.trimbleplatform.ninja/closeouts",
  authenticationURI: "https://dev-services.trimbleplatform.ninja/authentications",
  licenseURI: "https://dev-services.trimbleplatform.ninja/licenses",
  takeoffURI: "https://dev-services.trimbleplatform.ninja/takeoffs/v2/takeoff",
  toolsURI: "toolsuri-goes-here",
  settingsURI: "settingsuri-goes-here",
  estimateURI: "https://dev-services.trimbleplatform.ninja/estimates/estimate",
  consumerURI: "https://dev-services.trimbleplatform.ninja/estimates/consumer",
  picklistURI: "https://dev-services.trimbleplatform.ninja/estimates/picklist/v2",
  systemURI: "https://dev-services.trimbleplatform.ninja/estimates/system/v2",
  drawingsURI: "https://dev-services.trimbleplatform.ninja/drawings",
  drawingScalesURI: "https://dev-services.trimbleplatform.ninja/canvasutilities",
  honeycombProductSKU: "HON-LCC-PROD-D",
  drawingConvertURI: "https://dev-services.trimbleplatform.ninja/conversions",
  summaryURI: "https://dev-services.trimbleplatform.ninja/summaries/summary",
  pricingUpdateURI: "https://dev-services.trimbleplatform.ninja/priceupdates",
  mcaaWebLemURI: "https://dev-services.trimbleplatform.ninja/mcaaweblems",

  socketsURI: "wss://dev-services.trimbleplatform.ninja/sockets/ws",
  loggerURI: "",
  licenseURIv2: "https://dev-services.trimbleplatform.ninja/licenses/v2",

  productSKUs: [{ sku: "TEKLA-TWINE-FULL" }],
  trialproductSKUs: [{ sku: "SOF-TRUEST-TRIAL" }],
  twineSKU: "Twine",

  authenticationURIv2: "https://dev-services.trimbleplatform.ninja/authentications/v2",
  featureFlagURI: "https://dev-services.trimbleplatform.ninja/featureflags",

  luckinsURI: "https://dev-services.trimbleplatform.ninja/luckinsservice",
  trimbleEcom: "https://ecom-stg.trimblepaas.com/cart/#/buy?sku=SUB-TRUEST-12M&returnUrl=https%3A%2F%2Fdev-hcui.platform.ninja",
  ipServiceURI: "https://api.ipify.org?format=json",
  ampURI: "https://ecom-stg.trimblepaas.com/account",

  costLibraryURI: "http://localhost:49992/costlibraries",
  unitURI: "http://localhost:49991/units",
  wbsURI: "http://localhost:60888/workbreakdowns",
  // costLibraryURI: "https://dev-services.trimbleplatform.ninja/costlibraries",
  // unitURI: "https://dev-services.trimbleplatform.ninja/units",
  // wbsURI: "https://dev-services.trimbleplatform.ninja/workbreakdowns",

  logRocketProjectId: "4ozw0m/twine-localhost",
  companySettingsURI:  "https://dev-services.trimbleplatform.ninja/companysettings",
  contractManagementURI: "http://test.mep-jasper.com/jasper/legacy/estimating/api",
  contractManagementAppURI: "https://test.mep-jasper.com",
  useWijmo: false,
  wijmoLIC: ""
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/dist/zone-error';  // Included with Angular CLI.
