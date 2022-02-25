import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  envType: 'prod',
  applicationId: 'livecount-next',
  production: true,
  productId: '2b3c583c-73ce-4470-9cb5-97f3f533c781',
  tpaasUrl:
    'https://id.trimble.com/oauth/authorize?scope=openid%20mep-workspace-livecount-prod&response_type=code&redirect_uri=',
  redirectUrl: 'http://localhost:4200/login', // TODO:we have not yet deployment for PROD (also update logout url)
  clientIdQ: '&client_id=',
  consumerKey: '9fcc6073-ca7c-41c1-ae00-7e35dfc6ecff',
  logoutUrl: 'https://id.trimble.com/oauth/logout',
  authenticationURI: 'https://services.trimbleplatform.com/authentications/v3',
  authorizationURI: 'https://services.trimbleplatform.com/authorizations',
  autocountURI: 'https://services.trimbleplatform.com/autocount',
  annotationsURI: 'https://services.trimbleplatform.com/annotations',
  annotationsStylesURI: 'https://services.trimbleplatform.com/annotationsstyles',

  productSKUs: [
    //TODO:
  ],
  trialproductSKUs: [
    //TODO:
  ],
  licenseURIv2: '', // TODO:

  estimateDataURI: 'https://services.trimbleplatform.com/estimatedata/estimate',
  estimateURI: '', // TODO
  drawingsURI: '', //TODO
  drawingConvertURI: '',
  trimbleConversionURI: 'https://services.trimbleplatform.com/conversion',
  trimbleNotificationsURI: 'https://services.trimbleplatform.com/signalr',
  drawingScalesURI: '',
  notificationsSettings: {
    notificationsURI: 'https://livecount.trimble.com/notifications',
    notificationsHubName: 'NotificationHub',
  },
  featureFlagURI: 'https://services.trimbleplatform.com/featureflags',
  symbolPointsURI: 'https://services.trimbleplatform.com/symbolpoint',
  systemURI: 'https://services.trimbleplatform.com/estimates/system',
  applicationSettingsURI: 'https://services.trimbleplatform.com/applicationsettings',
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
  scalesURI: 'https://services.trimbleplatform.com/drawings/scales',
  connectEcomURI: 'https://ecom.connect.trimble.com/v1/',
  organizerURI: 'https://org-api.us-east-1.connect.trimble.com/v1/',
  logRocketKey: 'nrtgow/livecountnextprod',
  aptrinsicKey: 'AP-NVUWBBFGMDCF-2',
  termsURI: 'https://services.trimbleplatform.com/termsofservices',
};
