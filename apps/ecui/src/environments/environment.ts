// This file can be replaced during build by using the `fileReplacements` array.
// `ng build --prod` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
  env: 'dev',
  isUnitTestEnvironment: false,
  production: false,
  showToasts: false,
  tpassUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=twineui_local_v4:all+openid&response_type=code&redirect_uri=',
  redirectUrl: 'http://localhost:4200/login',
  clientIdQ: '&client_id=',
  consumerKey: '73598169-891b-4e69-96f8-db4562543abb',
  productId: '0c86d31b-6538-431b-9593-cf572b555f8d',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout?id_token_hint=',
  logoutRedirectUrl: '&post_logout_redirect_uri=',
  authenticationURI: 'https://dev-services.trimbleplatform.ninja/authentications/v3',
  refreshAuthenticationURI: 'https://dev-services.trimbleplatform.ninja/authentications/v3/Authentication/refresh/',
  authorizationURI: 'https://dev-services.trimbleplatform.ninja/authorizations',
  licenseURI: 'https://dev-services.trimbleplatform.ninja/licenses/V3',
  takeoffURI: 'https://dev-services.trimbleplatform.ninja/takeoffs/v2/takeoff',
  batchTakeoffURI: 'https://dev-services.trimbleplatform.ninja/takeoffs/v2/batchtakeoff',
  estimateURI: 'https://dev-services.trimbleplatform.ninja/estimates/estimate',
  featureFlagURI: 'https://dev-services.trimbleplatform.ninja/featureflags',
  projectURI: 'https://dev-services.trimbleplatform.ninja/projects',
  costLibraryURI: 'https://dev-services.trimbleplatform.ninja/costlibraries',
  unitURI: 'https://dev-services.trimbleplatform.ninja/units',
  wbsURI: 'https://dev-services.trimbleplatform.ninja/workbreakdowns',
  formulaEngineURI: 'https://dev-services.trimbleplatform.ninja/formulas',
  estimateTotalsURI: 'https://dev-services.trimbleplatform.ninja/estimatetotals',
  applicationSettingsURI: 'https://dev-services.trimbleplatform.ninja/applicationsettings',
  estimateItemURI: 'https://dev-services.trimbleplatform.ninja/constructestimateitem',

  // local URIs
  //projectURI: "http://localhost:2016/projects",
  // costLibraryURI: 'http://localhost:38035/costlibraries',
  // unitURI: "http://localhost:49991/units",
  // wbsURI: "http://localhost:49791/workbreakdowns",
  //formulaEngineURI: "http://localhost:56517/formulas",
  //estimateTotalsURI:"http://localhost:55043/estimatetotals",
  //takeoffURI: "http://localhost:49792/takeoffs/v2/takeoff",
  //batchTakeoffURI: "http://localhost:49792/takeoffs/v2/batchtakeoff",
  //estimateItemURI: 'http://localhost:49791/constructestimateitem',

  aptrinsicKey: 'AP-KX74ADFFEOFX-2-3',
  logRocketProjectId: undefined,
  // To enable logrocket, uncomment the below line
  // logRocketProjectId: 'nrtgow/estimationconstructdev',
  coreFeature: 'FEA-SUB-EST-GC-BASE',
  licenseType: 'EmsNamed',
  useWijmo: true,
  wijmoLIC:
  'trimbleplatform|dev-twine.trimbleplatform.ninja|stg-twine.trimbleplatform.ninja|prod-twine.trimbleplatform.com,945544433573373#B0Lc6eJplciJFepZGSlpGcGNzRGVTb6ZDTxg6MoVEcntUMSBVa8EWRTt4cGBjTWxmVENjSLlESCRFSrljbMZ6bR54NvQXaZRHejdlcrY7Tql6QxcEVDdFc9hlRTNHWz9mUClDa7U5aodGMpNlVpdkRG94dHJ6K6UXavlXVDVkZrgkbtpGb6B5QOF7N6A7RhZXbrJDMlNFUPd7KsREbqRXao9kU9cTOuJ6crFVRs5WWXtmYKBlU6kGNwhmcndXTW3SNGRVb5IVZnN6Z7xWR4YzTwd6Z9p6KF9keHNnWIN5a84EMHJ5dY56coN7KXhWWYpUe7AlTxglazlXYI5WUMVVYyImW5BHVohDaDdWS8tmWoVme8dlewFEa6x6NLpncRRnZll5cw2kI0IyUiwiIBRjN9YTOBRjI0ICSiwyMzMjN9MDN8ATM0IicfJye#4Xfd5nIzMEMCJiOiMkIsISZy36Qg2Wbql6ViojIOJyebpjIkJHUiwiIzQTN4ATMgMjM8ATMyAjMiojI4J7QiwiIt36Yu4mcvZGdhxGclxmYtlmc49SZul6d45CZvJHcsEmaulmbu4mcvZGdhxGclxmYtlmc49SZul6d45yZ4NHLhpmbp9mLtJ7bmRXYsBXZsJWbpJHduUmbpdHdtYXZkxSby3mZ4FGbwVGbi5WayRnI0IyctRkIsIiLj9WSgwSZsJWbpJHViojIh94QiwiIzczMzcTNzMDN4QTN5QTOiojIklkIs4XXbpjInxmZiwiIyYXMyAjMiojIyVmdiwSZzxWYmpjIyNHZisnOiwmbBJye0ICRiwiI34zZNdjQiJ4VWp7Nqh7K7w4N8NFcWhzNJ36LFhUQ6BlVMVGTDdENtVjRS9ERQFmVeJZN',
  showAptrinsic: true,
  setIdleTimeoutMinutes: 240
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/plugins/zone-error';  // Included with Angular CLI.
