// This file can be replaced during build by using the `fileReplacements` array.
// `ng build --prod` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.
import { LocalesRecord } from "@hcworkspace/data-models/estimate-models";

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

  productSKUs: [{ sku: "Twine" }],
  trialproductSKUs: [{ sku: "Twine" }],

  authenticationURIv2: "https://dev-services.trimbleplatform.ninja/authentications/v2",
  featureFlagURI: "https://dev-services.trimbleplatform.ninja/featureflags",

  luckinsURI: "https://dev-services.trimbleplatform.ninja/luckinsservice",
  trimbleEcom: "https://ecom-stg.trimblepaas.com/cart/#/buy?sku=SUB-TRUEST-12M&returnUrl=https%3A%2F%2Fdev-hcui.platform.ninja",
  ipServiceURI: "https://api.ipify.org?format=json",
  ampURI: "https://ecom-stg.trimblepaas.com/account",
  regionLocales: <LocalesRecord>{ US: 'en-US' , CA: 'en-US', UK: 'en-GB', CH: 'de-CH' },

  // costLibraryURI: "http://localhost:49992/costlibraries",
  // unitURI: "http://localhost:49991/units",
  // wbsURI: "http://localhost:60888/workbreakdowns",
  costLibraryURI: "https://dev-services.trimbleplatform.ninja/costlibraries",
  unitURI: "https://dev-services.trimbleplatform.ninja/units",
  wbsURI: "https://dev-services.trimbleplatform.ninja/workbreakdowns",

  logRocketProjectId: "4ozw0m/twine-localhost",
  companySettingsURI:  "https://dev-services.trimbleplatform.ninja/companysettings",
  applicationSettingsURI: "https://dev-services.trimbleplatform.ninja/applicationsettings",
  contractManagementURI: "http://test.mep-jasper.com/jasper/legacy/estimating/api",
  contractManagementAppURI: "https://test.mep-jasper.com",
  useWijmo: true,
  wijmoLIC: "Trimble,trimbleplatform|dev-twine.trimbleplatform.ninja,189333918686117#B0ed8UThlUXFWT0dFZVpXW7lTexglTqZTS4RWS9MUWsdnN7QlSaNkep3USKJ6K7ZjNHlXQQlVbNVlR8JUTyonbnhnS5hnT4IUNvxEVvcVMTRTT9tmRQlkaGV6MnJkc6MGO7oWVUJGTkFTTjNEUT3EMyR4N7RDMv8Wa4lGcRpUTT3EZOFGVRtyb9RGaalHVOpUSBF5U7g7SjBXYTNzcFdTeN3kUmxmaVN7S7k5K9wGe0Rmcs3SOxQTdDJkSxgkRYF4Z6Ynb5dDVrYWVspGdDtSZ7hFW75keQNGVQtCZBRneFdXWkxER5N6UlxGaiJEcKt4a8p4bYt6VpN7Yi3ia5VlI0IyUiwiI5ADO7Y4MwEjI0ICSiwSOxEDN4IzM7kTM0IicfJye#4Xfd5nIzMEMCJiOiMkIsISZy36Qg2Wbql6ViojIOJyebpjIkJHUiwiI9ETOxUDMgMDMzADMyAjMiojI4J7QiwiIhpmbp9mLtJ7bmRXYsBXZsJWbpJHduUmbpdHdtYXZkxSby3mZ4FGbwVGbi5WayRnI0IyctRkIsISZsJWbpJHViojIh94QiwiI7ETM6gjN8ETOzMzM9gTMiojIklkIs4nIxYHMyAjMiojIyVmdiwSZzxWYmpjIyNHZisnOiwmbBJye0ICRiwiI34zdIRUTm34ZSZnQ7FFe5IWO6pVVVFDeQJFShVDVBV5ZPlWcy2iS7ZmZw3SMu9Gbz54QwhVS85EewgHTi3WSqhjTz86VxhDOoNXNm3kb096a4oUa6YXefNdO",
  showAptrinsic: false
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/dist/zone-error';  // Included with Angular CLI.
