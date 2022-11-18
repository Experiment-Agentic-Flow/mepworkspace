import { Feature, LicenseType } from '@hcworkspace/shared/platform/mep-license/model';

export const environment = {
  env: 'prod',
  applicationId: 'EstimationConstruct',
  isUnitTestEnvironment: false,
  production: true,
  showToasts: false,
  tpassUrl:
    'https://id.trimble.com/oauth/authorize?scope=MEPWorkspace_prod_twine:all+openid&response_type=code&redirect_uri=',
  redirectUrl: 'https://estimationconstruct.trimble.com/login',
  clientIdQ: '&client_id=',
  consumerKey: 'e3e67240-f964-42fd-8121-f3937a426ac0',
  productId: '16045d19-774b-472d-b029-aa5492dc0212',
  logoutUrl: 'https://id.trimble.com/oauth/logout',
  logoutRedirectUrl: '&post_logout_redirect_uri=',
  authenticationURI: 'https://services.trimbleplatform.com/authentications/v3',
  refreshAuthenticationURI: 'https://services.trimbleplatform.com/authentications/v3/Authentication/refresh/',
  authorizationURI: 'https://services.trimbleplatform.com/authorizations',
  licenseURI: 'https://services.trimbleplatform.com/licenses/V3',
  takeoffURI: 'https://services.trimbleplatform.com/takeoffs/v2/takeoff',
  batchTakeoffURI: 'https://services.trimbleplatform.com/takeoffs/v2/batchtakeoff',
  estimateURI: 'https://services.trimbleplatform.com/estimates/estimate',
  featureFlagURI: 'https://services.trimbleplatform.com/featureflags',
  projectURI: 'https://services.trimbleplatform.com/projects',
  costLibraryURI: 'https://services.trimbleplatform.com/costlibraries',
  laborEquipDatabasesURI: 'https://services.trimbleplatform.com/ratestable',
  laborEquipTradesURI: 'https://services.trimbleplatform.com/ratestable',
  unitURI: 'https://services.trimbleplatform.com/units',
  wbsURI: 'https://services.trimbleplatform.com/workbreakdowns',
  formulaEngineURI: 'https://services.trimbleplatform.com/formulas',
  estimateTotalsURI: 'https://services.trimbleplatform.com/estimatetotals',
  applicationSettingsURI: 'https://services.trimbleplatform.com/applicationsettings',
  estimateItemURI: 'https://services.trimbleplatform.com/constructestimateitem',
  get drawingsURI() {
    return 'https://services.trimbleplatform.com/drawings';
  },
  get drawingConvertServerlessURI() {
    return '';
  },
  get drawingScalesURI() {
    return 'https://services.trimbleplatform.com/canvasutilities';
  },
  get azureSignalRConnectionInfoURI() {
    return '';
  },
  get annotationsURI() {
    return 'https://services.trimbleplatform.com/annotations';
  },
  get trimbleConversionURI() {
    return 'https://services.trimbleplatform.com/conversion';
  },
  get trimbleNotificationsURI() {
    return 'https://services.trimbleplatform.com/signalr';
  },
  get drawingCompareSettings() {
    return {
      drawingCompareAutoURI: 'https://cloud.dev.api.trimblecloud.com/manta/drawing-compare-auto/v1.0',
      drawingCompareManualURI: 'https://cloud.dev.api.trimblecloud.com/manta/drawing-compare-manual/v1.0',
      drawingCompareFeatureCount: 5000,
      drawingCompareFeaturePercent: 40,
    };
  },
  measurementReportURI: 'https://services.trimbleplatform.com/measurementreports',
  get estimateDataURI() {
    return 'https://services.trimbleplatform.com/estimatedata/estimate';
  },
  annotationsStylesURI: 'https://services.trimbleplatform.com/annotationsstyles',
  organizerURI: 'https://org-api.us-east-1.stage.connect.trimble.com/v1/',
  connectEcomURI: 'https://ecom.stage.connect.trimble.com/v1/',
  scalesURI: 'https://services.trimbleplatform.com/drawings/scales',
  viewsURI: 'https://services.trimbleplatform.com/drawings/view',
  symbolPointsURI: 'https://services.trimbleplatform.com/symbolpoint',
  systemURI: 'https://services.trimbleplatform.com/estimates/system',
  autocountURI: 'https://services.trimbleplatform.com/autocount',
  measurementReportURI: 'https://services.trimbleplatform.com/measurementreports',
  aptrinsicKey: 'AP-KX74ADFFEOFX-2',
  logRocketProjectId: 'nrtgow/estimationconstructprod',
  coreFeature: 'FEA-SUB-EST-GC-BASE',
  licenseType: 'EmsNamed',
  useWijmo: true,
  wijmoLIC:
    'trimble|estimationconstruct.trimble.com,945544433573373#B0vBXRyRzdLJ6N45GMKJFRPFzRK5EZ7d7Qnd7YuFFRndVb9xWS9NTdilETKVHWhZ5aIhnZylUexFmQPF4RThjUBhEax3WZX5EbXJ4YQJkUiVlYLxkZvcVbkdlZqVXVCp4QRNzR6VkMQtmUyEDbYZHSnl5dxpmS53WZEh4YnhGMIpkNMFDcqJjcRR7b6ZncVtGVtJXVERHRzYnd4BzaLh7MUZVOHdWdSV6Zy84SUxWOohUWrQzYE3kZzEmYvMTRLlET9ATN7V6Yw3UUGZmUiJTSKlFM5tmN8Q4TNtyQrl6c5kTQI9mULhla7FXUyg7cMtyVt34V8klQVZ7attEdR5kW0BlTiojITJCLiQURyQjQwgTNiojIIJCL9EjMyIDOzcTO0IicfJye#4Xfd5nIzMEMCJiOiMkIsISZy36Qg2Wbql6ViojIOJyebpjIkJHUiwiIwQzNyYDMggTMwETMyAjMiojI4J7QiwiIt36YuUGbi5WayRnL4NWdyR7cu36Yu3Wa4FWbpR7clxSZsJWbpJHdiojIz5GRiwiIuMmbJBCLlxmYtlmcUJiOiEmTDJCLiMzNzMzN5MzM4QDN5UDN9IiOiQWSiwSfdtlOicGbmJCLiIjdxIDMyIiOiIXZ6JCLlNHbhZmOiI7ckJye0ICbuFkI1pjIEJCLi4TP73SZ8dkcI5EZwxWdVlWQDh6VqJFa4hDNi3CUIVFclNXW7EzTYRXZxNmUu96bDhEOlR7NZJ5LPFTSjR6L0VlSvF7R64UWC3CWVdXS82SY8RnTZNXc',
  // 'estimationconstruct.trimble.com,189333918686117#B0gZ5ZsVUc5lDRxlVellFMn3kSoRGVZVnQnFnRmBTWYp5botGSkp6Yn5GbldzVKhVU4gEWGF7LzYWauRzQyAjaNJTTHJ5cDhEc9gUcOR4aGFzQyFmSOFlcClUUIRmRvV4SshjcNBlZwYEcrsSRsh6aUB7MjVHVyh4S796YpZDewc6YmlEUwUmMvc7YD9Ga6kzcDllYu5WcTVTT42GdEhmcCpEV5BjRzETdTRmWrRzYwkGRzYkbtRmYWRmUW5EMBFjRFlHewpHN8RTVhRDdBN6TpRHa4dVdEd7ZWVDSwUVTldTdy5WMEV6d8djQhZUbmVGeyNUarJkTiojITJCLiYTQxkDNzEENiojIIJCL6UTN8ETOyYTO0IicfJye35XX3JyMDBjQiojIDJCLiUmcvNEIv5mapdlI0IiTis7W0ICZyBlIsIiMyITN6ADIzEDMxEjMwIjI0ICdyNkIsISbvNmLlxmYtlmc49CdjVnc4NnbvNmbvlGdh5Wa4NXZiojIz5GRiwiIlxmYtlmcUJiOiEmTDJCLicTMxYDO6gTM9MzMzkDOxIiOiQWSiwSfiEjdwIDMyIiOiIXZ6JCLlNHbhZmOiI7ckJye0ICbuFkI1pjIEJCLi4TPRFHeDFkQMFVWsplU8wWT68maOlDOrJnWrVlYhl4UIFWM8UWbXdXNvEkTYdWZv54Y4glU5pmTodjY4cDZ0dTToNkawcXRYlHa8RjcEZnTxcEeypFdr4WM526QxVHNxd5O',
  storeInLocal: false,
  showAptrinsic: true,
  setIdleTimeoutMinutes: 240,
  licenseFeatures: [
    <Feature>{ coreFeature: 'FEA-SUB-EST-GC-BASE', licenseType: LicenseType.EmsNamed }
  ],
  applicationHome: 'libraries',
  regionLocales: { US: 'en-US', CH: 'nl' },
  termsURI: 'https://services.trimbleplatform.com/termsofservices',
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

///log rocket account: twine@raj.mxdev.pro
