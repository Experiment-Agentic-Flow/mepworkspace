import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  envType: 'stg',
  applicationHome: 'assemblies',
  applicationId: 'livecount-next',
  production: false,
  productId: '77a8fe40-dd4b-4c02-b800-2deae40086f5',
  tpaasUrl: 'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep-workspace-livecount-stg&response_type=code&redirect_uri=',
  redirectUrl: 'http://localhost:4200/login',
  clientIdQ: '&client_id=',
  consumerKey: '09c63cf8-8f33-412c-96db-b0846bec5989',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  patternURI: 'https://stg-services.trimbleplatform.ninja/autocount',
  authenticationURI: 'https://stg-services.trimbleplatform.ninja/authentications/v3',
  authorizationURI: 'https://stg-services.trimbleplatform.ninja/authorizations',
  annotationsURI: 'https://stg-services.trimbleplatform.ninja/annotations',
  annotationsStylesURI: 'https://stg-services.trimbleplatform.ninja/annotationsstyles',
  copyJobOrchestratorURI: 'https://stg-services.trimbleplatform.ninja/copyjoborchestrators',

  licenseURIv3: 'https://stg-services.trimbleplatform.ninja/licenses/v3',
  licenseURIv4: 'https://stg-services.trimbleplatform.ninja/licenses/v4',
  estimateDataURI: 'https://stg-services.trimbleplatform.ninja/estimatedata/estimate',
  estimateDataURIV2: 'https://stg-services.trimbleplatform.ninja/estimatedata/v2/estimate',
  estimateURI: 'https://stg-services.trimbleplatform.ninja/estimates/estimate',
  drawingsURI: 'https://stg-services.trimbleplatform.ninja/drawings',
  drawingCompareSettings: {
    drawingCompareAutoURI: 'https://cloud.dev.api.trimblecloud.com/manta/drawing-compare-auto/v1.0',
    drawingCompareManualURI: 'https://cloud.dev.api.trimblecloud.com/manta/drawing-compare-manual/v1.0',
    drawingCompareFeatureCount: 5000,
    drawingCompareFeaturePercent: 40,
  },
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
    multiPageRuns: true,
    debugTools: false,
    subJobs: true,
    craftTableAssemblyTakeoff: false,
    measurementSummary: false,
    showBreadcrumbs: false,
    useLicenseV4: LicenseV4Using.On,
    organizeDrawings: false,
    isProjectAddressVisible: false
  },
  scalesURI: 'https://stg-services.trimbleplatform.ninja/drawings/scales',
  organizerURI: 'https://org-api.us-east-1.stage.connect.trimble.com/v1/',
  connectEcomURI: 'https://ecom.stage.connect.trimble.com/v1/',
  logRocketKey: 'nrtgow/livecountnextstg',
  aptrinsicKey: 'AP-NVUWBBFGMDCF-2-2',
  termsURI: 'https://stg-services.trimbleplatform.ninja/termsofservices',
  termsCommonTag: 'MEP-COMMON',
  viewsURI: 'https://stg-services.trimbleplatform.ninja/drawings/view',
  trimbleConnectEnvironment: 'stage'
};
