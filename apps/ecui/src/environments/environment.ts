// This file can be replaced during build by using the `fileReplacements` array.
// `ng build --prod` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

import { Feature, LicenseType } from '@hcworkspace/shared/platform/mep-license/model';

export const environment = {
  env: 'dev',
  applicationId: 'EstimationConstruct',
  isUnitTestEnvironment: false,
  production: false,
  showToasts: false,
  tpassUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=twineui_local_v4:all+openid&response_type=code&redirect_uri=',
  redirectUrl: 'http://localhost:4200/login',
  clientIdQ: '&client_id=',
  consumerKey: '73598169-891b-4e69-96f8-db4562543abb',
  productId: '0c86d31b-6538-431b-9593-cf572b555f8d',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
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
  laborEquipDatabasesURI: 'https://dev-services.trimbleplatform.ninja/ratestable',
  laborEquipTradesURI: 'https://dev-services.trimbleplatform.ninja/ratestable',
  unitURI: 'https://dev-services.trimbleplatform.ninja/units',
  wbsURI: 'https://dev-services.trimbleplatform.ninja/workbreakdowns',
  formulaEngineURI: 'https://dev-services.trimbleplatform.ninja/formulas',
  estimateTotalsURI: 'https://dev-services.trimbleplatform.ninja/estimatetotals',
  applicationSettingsURI: 'https://dev-services.trimbleplatform.ninja/applicationsettings',
  estimateItemURI: 'https://dev-services.trimbleplatform.ninja/constructestimateitem',
  drawingsURI: 'https://dev-services.trimbleplatform.ninja/drawings',
  drawingConvertServerlessURI: 'https://dev-mepplatform.azure-api.net/conversionserverless',
  drawingScalesURI: 'https://dev-services.trimbleplatform.ninja/canvasutilities',
  azureSignalRConnectionInfoURI: 'https://dev-mepplatform.azure-api.net/notificationserverless/RequestConnection',
  annotationsURI: 'https://dev-services.trimbleplatform.ninja/annotations',
  trimbleConversionURI: 'https://dev-portal.mepdevelopment.com/conversion',
  trimbleNotificationsURI: 'https://dev-portal.mepdevelopment.com/signalr',
  get drawingCompareSettings() {
    return {
      drawingCompareAutoURI: 'https://cloud.dev.api.trimblecloud.com/manta/drawing-compare-auto/v1.0',
      drawingCompareManualURI: 'https://cloud.dev.api.trimblecloud.com/manta/drawing-compare-manual/v1.0',
      drawingCompareFeatureCount: 5000,
      drawingCompareFeaturePercent: 40,
    };
  },
  get measurementReportURI() {
    return 'https://dev-services.trimbleplatform.ninja/measurementreports';
    // return "https://localhost:50020";
  },
  estimateDataURI: 'https://dev-services.trimbleplatform.ninja/estimatedata/estimate',
  annotationsStylesURI: 'https://dev-services.trimbleplatform.ninja/annotationsstyles',
  organizerURI: 'https://org-api.us-east-1.stage.connect.trimble.com/v1/',
  connectEcomURI: 'https://ecom.stage.connect.trimble.com/v1/',
  scalesURI: 'https://dev-services.trimbleplatform.ninja/drawings/scales',
  viewsURI: 'https://dev-services.trimbleplatform.ninja/drawings/view',
  symbolPointsURI: 'https://dev-portal.mepdevelopment.com/symbolpoint',
  systemURI: 'https://dev-services.trimbleplatform.ninja/estimates/system',
  autocountURI: 'https://dev-portal.mepdevelopment.com/autocount',
  measurementReportURI: 'https://dev-services.trimbleplatform.ninja/measurementreports',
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
  //laborEquipDatabasesURI: 'https://localhost:30402/ratestable',
  //laborEquipTradesURI: 'https://localhost:30402/ratestable',

  aptrinsicKey: 'AP-KX74ADFFEOFX-2-3',
  logRocketProjectId: 'nrtgow/estimationconstructloc',
  // To enable logrocket, uncomment the below line
  // logRocketProjectId: 'nrtgow/estimationconstructdev',
  coreFeature: 'FEA-SUB-EST-GC-BASE',
  licenseType: 'EmsNamed',
  useWijmo: true,
  wijmoLIC:
    'dev-ecui.trimbleplatform.ninja|stg-ecui.trimbleplatform.ninja,273519269422978#B0VYLZzL6Q7TxkDNsRHO9MWWPpGVnFTbTVVYmJUM7RESClmVFFjVzgleBx6aYR5KBJ7dldkbJNGSapVaUBXRNJHU8InVxRUQ6dXeidzLxJ7LTpVYvQTboBDTYV4KJVHTmFVdzAVT9JlQWJmdtdkR7EXaB54ShR7L0pXOzEkT82UdrIVSsh6ZGt6NMZGc9FnWNBTMxZzdwoEMC96cRB7Rrl5VzJ7MapVYWpXWv44NLdkZXVnbPlncBNzVa94MSNEZvwkesJka996MkRFUmBzSV5kcTJ5YhFHWn9WdQFXOUZDcq3iNCdUZSdnMFB5NrpnUxFjNvkTMHJnSxN6NvFlcRt4VLJGdyhEdydTMzFUQiojITJCLiYDN7QTR4U4NiojIIJCL8cjM8cTM4IzN0IicfJye35XX3JyMDBjQiojIDJCLiUmcvNEIv5mapdlI0IiTis7W0ICZyBlIsISN5kzM5ADI9AjNwIjMwIjI0ICdyNkIsISYq9Wau9Sby3mZ4FGbwVGbi5WayRnLpV7Yl5yZ4NHLhpmbp9mLtJ7bmRXYsBXZsJWbpJHdukWdjVWL6VGZiojIz5GRiwiIuMmbJBCLlxmYtlmcUJiOiEmTDJCLigzN9IjM4kjNykTM5MzNyIiOiQWSiwSfdtlOicGbmJCLiEjdyIDMyIiOiIXZ6JCLlNHbhZmOiI7ckJye0ICbuFkI1pjIEJCLi4TPRFHcHxUcVdlMxcVZFNHTylEax9mQ4VXZnhDewtkeLp7UY3iWHZmdGBlQVJ6KTJHZl96LPtWRrcjUahDarJzcUN6SpRVd44XNwA',
  showAptrinsic: true,
  setIdleTimeoutMinutes: 240,
  licenseFeatures: [
    <Feature>{ coreFeature: 'FEA-SUB-EST-GC-BASE', licenseType: LicenseType.EmsNamed }
  ],
  applicationHome: 'libraries',
  regionLocales: { US: 'en-US', CH: 'nl'},
  termsURI: 'https://dev-services.trimbleplatform.ninja/termsofservices',
  termsCommonTag: 'MEP-COMMON',
  features: {
    copyPasteAnnotations: false,
    addersElevation: false,
    settings: true,
    dimensionTool: false,
    arrowTool: false,
    highlighterTool: false,
    rectangularWorkspaceTool: false,
    showOnDrawing: false,
    drawingLegend: true,
    polarModeSettings: false,
    symbolPoints: false,
    polygonWorkspaceTool: false,
    manualCountTool: true,
    lengthTool: true,
    styles: false,
    annotationProperties: false,
    drawingExport: false,
    layers: false,
    autoCountTool: false,
    createJobs: false,
    areaTool: true,
    mergeSplit: false,
    canvasRendering: false,
    drawingCompare: false,
    keyboardShortcuts: false,
    multiPageRuns: true,
    detachedWindows: false,
    debugTools: false,
    selectionOutline: false,
    pinnedViews: false,
    linkedViews: false,
    craftTableAssemblyTakeoff: false,
    detachedWindowSelect: false,
    measurementSummary: false,
  },
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/plugins/zone-error';  // Included with Angular CLI.
