import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  envType: 'prod-eu',
  applicationId: 'livecount-next',
  production: true,
  productId: '0fee42c1-bb9d-46cb-b558-528f3f5ff724',
  tpaasUrl:
    'https://id.trimble.com/oauth/authorize?scope=openid%20mep-workspace-livecount-prod-eu&response_type=code&redirect_uri=',
  redirectUrl: 'http://localhost:4200/login', // TODO:we have not yet deployment for PROD-EU (also update logout url)
  clientIdQ: '&client_id=',
  consumerKey: 'c8e1a1d9-5869-43cc-8091-6b5efa678af6',
  logoutUrl: 'https://id.trimble.com/oauth/logout',
  authenticationURI: 'https://services.trimbleplatform.com/authentications/v3',
  authorizationURI: 'https://services.trimbleplatform.com/authorizations',
  autocountURI: 'https://euservices.trimbleplatform.com/autocount',
  annotationsURI: 'https://euservices.trimbleplatform.com/annotations',
  annotationsStylesURI: 'https://euservices.trimbleplatform.com/annotationsstyles',

  productSKUs: [
    //TODO:
  ],
  trialproductSKUs: [
    //TODO:
  ],
  licenseURIv2: 'TODO',

  estimateDataURI: 'https://euservices.trimbleplatform.com/estimatedata/estimate',
  estimateURI: '', // TODO
  drawingsURI: '', //TODO
  drawingConvertURI: '',
  trimbleConversionURI: 'https://euservices.trimbleplatform.com/conversion',
  trimbleNotificationsURI: 'https://euservices.trimbleplatform.com/signalr',
  drawingScalesURI: '',
  notificationsSettings: {
    notificationsURI: 'https://livecount.trimble.co.uk/notifications',
    notificationsHubName: 'NotificationHub',
  },
  featureFlagURI: 'https://services.trimbleplatform.com/featureflags',
  systemURI: 'https://euservices.trimbleplatform.com/estimates/system',
  symbolPointsURI: 'https://euservices.trimbleplatform.com/symbolpoint',
  applicationSettingsURI: 'https://euservices.trimbleplatform.com/applicationsettings',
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
  scalesURI: 'https://euservices.trimbleplatform.com/drawings/scales',
  connectEcomURI: 'https://ecom.connect.trimble.com/v1/',
  organizerURI: 'https://org-api.eu-west-1.connect.trimble.com/v1/',
  logRocketKey: 'nrtgow/livecountnextprod',
  aptrinsicKey: 'AP-NVUWBBFGMDCF-2',
  termsURI: 'https://services.trimbleplatform.com/termsofservices',
};
