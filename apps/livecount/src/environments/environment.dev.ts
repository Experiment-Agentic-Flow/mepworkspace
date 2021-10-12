import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  applicationId: 'livecount-next',
  production: false,
  productId: '35b3b9a7-1b4a-4b6c-95db-5169312f339c',
  tpassUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep-workspace-livecount-dev&response_type=code&redirect_uri=',
  redirectUrl: 'https://dev-livecountapp.mepdevelopment.com/login',
  clientIdQ: '&client_id=',
  consumerKey: 'b5d3af03-1a3b-45db-a2fa-24d8051bd727',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  authenticationURI: 'https://dev-services.trimbleplatform.ninja/authentications/v3',
  authorizationURI: 'https://dev-services.trimbleplatform.ninja/authorizations',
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
  drawingConvertURI: 'https://dev-services.trimbleplatform.ninja/conversions',
  drawingScalesURI: 'https://dev-services.trimbleplatform.ninja/canvasutilities',
  notificationsSettings: {
    notificationsURI: 'https://dev-portal.mepdevelopment.com/notifications',
    notificationsHubName: 'NotificationHub',
  },
  featureFlagURI: 'https://dev-services.trimbleplatform.ninja/featureflags',
  systemURI: 'https://dev-services.trimbleplatform.ninja/estimates/system',
  symbolPointsURI: 'https://dev-services.trimbleplatform.ninja/symbolpoint',
  applicationSettingsURI: 'https://dev-services.trimbleplatform.ninja/applicationsettings',
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' },
  features: {
    copyPasteAnnotations: false,
    drawingList: false,
    newScales: false,
    addersElevation: false,
    settings: false,
    dimensionTool: false,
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
    filters: false
  },
  scalesURI: 'https://dev-services.trimbleplatform.ninja/drawings/scales',
};
