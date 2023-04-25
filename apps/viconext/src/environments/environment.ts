import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { Feature, LicenseType, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  envType: 'dev',
  applicationHome: 'assemblies',
  applicationId: 'viconext',
  production: false,
  productId: 'a21ccc1d-215a-4453-afa8-69a0ddbc3b1b',
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep-workspace-viconext-localhost&response_type=code&redirect_uri=',
  redirectUrl: 'http://localhost:4200/login',
  clientIdQ: '&client_id=',
  consumerKey: '0233b8e3-1271-4d10-ac23-e0e4fd748d25',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  authenticationURI: 'https://dev-services.trimbleplatform.ninja/authentications/v3',
  authorizationURI: 'https://dev-services.trimbleplatform.ninja/authorizations',
  get autocountURI() {
    return 'https://dev-services.trimbleplatform.ninja/autocount';
    // return "http://localhost:60088";
  },
  get annotationsURI() {
    return 'https://dev-services.trimbleplatform.ninja/annotations';
    //return 'http://localhost:12485/annotations';
  },
  get annotationsStylesURI() {
    return 'https://dev-services.trimbleplatform.ninja/annotationsstyles';
    //return 'http://localhost:49791/annotationsstyles';
  },

  get licenseURIv3() {
    return 'https://dev-services.trimbleplatform.ninja/licenses/v3';
    // return "http://localhost:5000/licenses/v3";
  },
  get licenseURIv4() {
    return 'https://dev-services.trimbleplatform.ninja/licenses/v4';
    // return "http://localhost:5000/licenses/v4";
  },

  get estimateDataURI() {
    return 'https://dev-services.trimbleplatform.ninja/estimatedata/estimate';
    // return 'http://localhost:50013/estimatedata/estimate';
  },
  estimateURI: 'https://dev-services.trimbleplatform.ninja/estimates/estimate',
  get drawingsURI() {
    return 'https://dev-services.trimbleplatform.ninja/drawings';
    // return "http://localhost:29791/drawings";
  },
  drawingCompareSettings: {
    drawingCompareAutoURI: 'https://cloud.dev.api.trimblecloud.com/manta/drawing-compare-auto/v1.0',
    drawingCompareManualURI: 'https://cloud.dev.api.trimblecloud.com/manta/drawing-compare-manual/v1.0',
    drawingCompareFeatureCount: 5000,
    drawingCompareFeaturePercent: 40,
  },
  get measurementReportURI() {
    return 'https://dev-services.trimbleplatform.ninja/measurementreports';
    // return "https://localhost:50020";
  },
  get trimbleConversionURI() {
    // return 'http://localhost:47162';
    return 'https://dev-services.trimbleplatform.ninja/conversion';
  },
  get trimbleNotificationsURI() {
    // return 'http://localhost:57009/signalr';
    return 'https://dev-services.trimbleplatform.ninja/signalr';
  },
  get connectURI() {
    return 'https://app.stage.connect.trimble.com/tc/api/2.0';
  },
  get connectLicensesURI() {
    return 'https://app.stage.connect.trimble.com/tc/api/2.0';
  },
  get extendedProjectsURI() {
    return 'https://dev-services.trimbleplatform.ninja/extendedprojects/project';
    //return "http://localhost:35663/extendedprojects/project";
  },
  drawingScalesURI: 'https://dev-services.trimbleplatform.ninja/canvasutilities',
  notificationsSettings: {
    notificationsURI: 'https://dev-portal.mepdevelopment.com/notifications',
    notificationsHubName: 'NotificationHub',
  },
  featureFlagURI: 'https://dev-services.trimbleplatform.ninja/featureflags',
  copyJobOrchestratorURI: 'https://dev-services.trimbleplatform.ninja/copyjoborchestrators',
  symbolPointsURI: 'https://dev-services.trimbleplatform.ninja/symbolpoint',
  systemURI: 'https://dev-services.trimbleplatform.ninja/estimates/system',
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' },
  licenseFeatures: [
    <Feature>{ coreFeature: 'FEA-LC-CORE-NAME', licenseType: LicenseType.EmsNamed },
    <Feature>{ coreFeature: 'FEA-LC-CORE-POOL', licenseType: LicenseType.EmsPooled },
    <Feature>{ coreFeature: 'FEA-MEP-ANYW-CORE-POOL', licenseType: LicenseType.EmsPooled },
  ],
  get myTrimbleURI() {
    return 'https://sit.my.trimblecloud.com';
  },
  get lmpURI() {
    return 'https://lmp-stg.mepdevelopment.com';
  },
  features: {
    addersElevation: true,
    settings: true,
    drawingLegend: true,
    symbolPoints: false,
    manualCountTool: true,
    lengthTool: true,
    autoCountTool: false,
    automateTakeoffTool: false,
    areaTool: true,
    mergeSplit: true,
    createJobs: false,
    keyboardShortcuts: false,
    multiPageRuns: true,
    detachedWindows: false,
    fakeLinked: false,
    debugTools: false,
    subJobs: true,
    selectionOutline: false,
    craftTableAssemblyTakeoff: false,
    detachedWindowSelect: false,
    measurementSummary: false,
    renderPDFOnCanvas: false,
    showBreadcrumbs: false,
    useLicenseV4: LicenseV4Using.On,
    organizeDrawings: false,
  },
  applicationSettingsURI: 'https://dev-services.trimbleplatform.ninja/applicationsettings',
  scalesURI: 'https://dev-services.trimbleplatform.ninja/drawings/scales',
  organizerURI: 'https://org-api.us-east-1.stage.connect.trimble.com/v1/',
  connectEcomURI: 'https://ecom.stage.connect.trimble.com/v1/',
 // logRocketKey: 'nrtgow/livecount2local', uncomment if needed
  logRocketKey:"",
  aptrinsicKey: 'AP-NVUWBBFGMDCF-2-2',
  termsURI: 'https://dev-services.trimbleplatform.ninja/termsofservices', //'https://localhost:50010/termsofservices'
  termsCommonTag: 'MEP-COMMON',
  viewsURI: 'https://dev-services.trimbleplatform.ninja/drawings/view',
};
