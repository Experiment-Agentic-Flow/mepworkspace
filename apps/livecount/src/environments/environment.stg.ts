import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  envType: 'stg',
  applicationId: 'livecount-next',
  production: false,
  productId: 'edb2161f-a79e-45c5-b3d3-2d477b2edc12',
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep-workspace-livecount-stg&response_type=code&redirect_uri=',
  redirectUrl: 'https://stg-livecountapp.mepdevelopment.com/login',
  clientIdQ: '&client_id=',
  consumerKey: '09c63cf8-8f33-412c-96db-b0846bec5989',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  autocountURI: 'https://stg-services.trimbleplatform.ninja/autocount',
  authenticationURI: 'https://stg-services.trimbleplatform.ninja/authentications/v3',
  authorizationURI: 'https://stg-services.trimbleplatform.ninja/authorizations',
  annotationsURI: 'https://stg-services.trimbleplatform.ninja/annotations',
  annotationsStylesURI: 'https://stg-services.trimbleplatform.ninja/annotationsstyles',

  productSKUs: [
    //TODO:
  ],
  trialproductSKUs: [
    //TODO:
  ],
  licenseURIv2: '', // TODO:

  estimateDataURI: 'https://stg-services.trimbleplatform.ninja/estimatedata/estimate',
  estimateURI: '', // TODO
  drawingsURI: '', //TODO
  drawingConvertURI: '',
  trimbleConversionURI: 'https://stg-services.trimbleplatform.ninja/conversion',
  trimbleNotificationsURI: 'https://stg-services.trimbleplatform.ninja/signalr',
  drawingScalesURI: '',
  notificationsSettings: {
    notificationsURI: 'https://stg-portal.mepdevelopment.com/notifications',
    notificationsHubName: 'NotificationHub',
  },
  featureFlagURI: 'https://stg-services.trimbleplatform.ninja/featureflags',
  symbolPointsURI: 'https://stg-services.trimbleplatform.ninja/symbolpoint',
  systemURI: 'https://stg-services.trimbleplatform.ninja/estimates/system',
  applicationSettingsURI: 'https://stg-services.trimbleplatform.ninja/applicationsettings',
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
  scalesURI: 'https://dev-portal.mepdevelopment.com/drawings/scales',
  organizerURI: 'https://org-api.us-east-1.stage.connect.trimble.com/v1/',
  connectEcomURI: 'https://ecom.stage.connect.trimble.com/v1/',
  logRocketKey: 'nrtgow/livecountnextstg',
  aptrinsicKey: 'AP-NVUWBBFGMDCF-2-2',
  termsURI: 'https://stg-services.trimbleplatform.ninja/termsofservices',
};
