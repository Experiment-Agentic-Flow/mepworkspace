import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  envType: 'dev',
  applicationId: 'livecount-next',
  production: false,
  productId: '7aac7237-b154-4263-85c4-c432e633792e',
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep-workspace-livecount-localhost&response_type=code&redirect_uri=',
  redirectUrl: 'http://localhost:4200/login',
  clientIdQ: '&client_id=',
  consumerKey: '3ed728f3-6447-4ac6-b315-ac8c2b141c7f',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  authenticationURI: 'https://dev-services.trimbleplatform.ninja/authentications/v3',
  authorizationURI: 'https://dev-services.trimbleplatform.ninja/authorizations',
  get autocountURI() {
    return 'https://dev-portal.mepdevelopment.com/autocount';
    // return "http://localhost:60088";
  },
  annotationsURI: 'https://dev-services.trimbleplatform.ninja/annotations',
  annotationsStylesURI: 'https://dev-services.trimbleplatform.ninja/annotationsstyles',
  productSKUs: [
    // TODO: these are HCUI specific skus
    { sku: 'SUB-TRUEST-12M', product: 'TRUEST', type: 'SUBSCRIPTION', regions: ['US', 'CA'] },
    { sku: 'SUB-TRIMMET-BR-12M', product: 'TRIMMET', type: 'SUBSCRIPTION', regions: ['UK', 'CH'] },
    { sku: 'SUB-TRUEST-EDU', product: 'TRUEST', type: 'SUBSCRIPTION', regions: ['US', 'CA'] },
    { sku: 'SUB-ESTMEP-PRO-D', product: 'TRUEST', type: 'SUBSCRIPTION', regions: ['US', 'CA'] },
    { sku: 'SUB-ACEEST-D', product: 'TRUEST', type: 'SUBSCRIPTION', regions: ['US', 'CA'] },
    { sku: 'SUB-ABEST-D', product: 'TRUEST', type: 'SUBSCRIPTION', regions: ['US', 'CA'] },
    { sku: 'SUB-ESTDEST-D', product: 'TRUEST', type: 'SUBSCRIPTION', regions: ['US', 'CA'] },
    { sku: 'SUB-EST-ALL-D-NFR', product: 'TRUEST', type: 'SUBSCRIPTION', regions: ['US', 'CA'] },
  ],
  trialproductSKUs: [
    // TODO: these are HCUI specific skus; should LC even have a trial?
    { sku: 'SOF-TRUEST-TRIAL', product: 'TRUEST', type: 'TRIAL', regions: ['US', 'CA'] },
    { sku: 'SOF-TRIMMET-BR-TRIAL', product: 'TRIMMET', type: 'TRIAL', regions: ['UK', 'CH'] },
  ],
  licenseURIv2: 'https://dev-services.trimbleplatform.ninja/licenses/v2',

  estimateDataURI: 'https://dev-services.trimbleplatform.ninja/estimatedata/estimate',
  estimateURI: 'https://dev-services.trimbleplatform.ninja/estimates/estimate',
  drawingsURI: 'https://dev-services.trimbleplatform.ninja/drawings',
  drawingCompareURI: 'https://dev-services.trimbleplatform.ninja/drawingcompare',
  drawingConvertURI: 'https://dev-services.trimbleplatform.ninja/conversions',
  get trimbleConversionURI() {
    // return 'http://localhost:47162';
    return 'https://dev-portal.mepdevelopment.com/conversion';
  },
  get trimbleNotificationsURI() {
    // return 'http://localhost:57009/signalr';
    return 'https://dev-portal.mepdevelopment.com/signalr';
  },
  drawingScalesURI: 'https://dev-services.trimbleplatform.ninja/canvasutilities',
  notificationsSettings: {
    notificationsURI: 'https://dev-portal.mepdevelopment.com/notifications',
    notificationsHubName: 'NotificationHub',
  },
  featureFlagURI: 'https://dev-services.trimbleplatform.ninja/featureflags',
  symbolPointsURI: 'https://dev-portal.mepdevelopment.com/symbolpoint',
  systemURI: 'https://dev-services.trimbleplatform.ninja/estimates/system',
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' },
  features: {
    copyPasteAnnotations: false,
    addersElevation: false,
    settings: true,
    dimensionTool: false,
    arrowTool: false,
    highlighterTool: false,
    rectangularWorkspaceTool: false,
    showOnDrawing: false,
    polarModeSettings: false,
    symbolPoints: false,
    polygonWorkspaceTool: false,
    manualCountTool: false,
    lengthTool: false,
    styles: false,
    annotationProperties: false,
    drawingExport: false,
    layers: false,
    autoCountTool: false,
    areaTool: false,
    filters: false,
    mergeSplit: false,
    canvasRendering: false,
    insertPoint: false,
    createJobs: false,
    drawingCompare: false,
    keyboardShortcuts: false,
    multiPageRuns: false,
    detachedWindows: false,
    fakeLinked: false,
    debugTools: false,
    subJobs: true,
    selectionOutline: false,
  },
  applicationSettingsURI: 'https://dev-services.trimbleplatform.ninja/applicationsettings',
  scalesURI: 'https://dev-services.trimbleplatform.ninja/drawings/scales',
  organizerURI: 'https://org-api.us-east-1.stage.connect.trimble.com/v1/',
  connectEcomURI: 'https://ecom.stage.connect.trimble.com/v1/',
  logRocketKey: 'nrtgow/livecount2local',
  aptrinsicKey: 'AP-NVUWBBFGMDCF-2-2',
  termsURI:'https://dev-services.trimbleplatform.ninja/termsofservices',
};
