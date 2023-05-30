import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { Feature, LicenseType, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  production: false,
  productId: 'a21ccc1d-215a-4453-afa8-69a0ddbc3b1b',
  tpaasUrl:  'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep-workspace-viconext-localhost&response_type=code&redirect_uri=',
  redirectUrl: 'http://localhost:4200/login',
  clientIdQ: '&client_id=',
  consumerKey: '0233b8e3-1271-4d10-ac23-e0e4fd748d25',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  authenticationURI: 'https://dev-services.trimbleplatform.ninja/authentications/v3',
  authorizationURI: 'https://dev-services.trimbleplatform.ninja/authorizations',
  type: 'dev',
  aptrinsicKey: ' ',
  featureFlagURI: 'https://dev-services.trimbleplatform.ninja/featureflags',
  VicoNext_Access: 'VicoNext_Access',
  drawingsURI: 'https://dev-services.trimbleplatform.ninja/drawings',
  drawingConvertServerlessURI: 'https://dev-mepplatform.azure-api.net/conversionserverless',
  drawingScalesURI: 'https://dev-services.trimbleplatform.ninja/canvasutilities',
  azureSignalRConnectionInfoURI: 'https://dev-mepplatform.azure-api.net/notificationserverless/RequestConnection',
  annotationsURI: 'https://dev-services.trimbleplatform.ninja/annotations',
  trimbleConversionURI: 'https://dev-services.trimbleplatform.ninja/conversion',
  trimbleNotificationsURI: 'https://dev-services.trimbleplatform.ninja/signalr',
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
  annotationsStylesURI: 'https://dev-services.trimbleplatform.ninja/annotationsstyles',
  viewsURI: 'https://dev-services.trimbleplatform.ninja/drawings/view',
  symbolPointsURI: 'https://dev-services.trimbleplatform.ninja/symbolpoint',
  applicationSettingsURI: 'https://dev-services.trimbleplatform.ninja/applicationsettings',
  applicationId: 'VicoNext',
  features: {
    addersElevation: false,
    settings: true,
    drawingLegend: true,
    symbolPoints: false,
    manualCountTool: true,
    lengthTool: true,
    autoCountTool: false,
    automateTakeoffTool: false,
    areaTool: true,
    mergeSplit: false,
    multiPageRuns: true,
    debugTools: false,
    craftTableAssemblyTakeoff: false,
    measurementSummary: false,
    renderPDFOnCanvas: false,
    showBreadcrumbs: false,
    useLicenseV4: LicenseV4Using.Off,
    organizeDrawings: false,
  },
  scalesURI: 'https://dev-services.trimbleplatform.ninja/drawings/scales',
  get patternURI() {
    return 'https://dev-services.trimbleplatform.ninja/autocount';
    // return "http://localhost:60088";
  },
};
