import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { Feature, LicenseType, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  applicationHome: 'assemblies',
  applicationId: 'livecount-next',
  region: 'NA',
  type: 'stg',
  production: false,
  productId: '255791cc-b7d4-46d2-acf1-e57e6b8925e4',
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep-workspace-livecount-stg&response_type=code&redirect_uri=',
  redirectUrl: 'https://stg-livecountapp.trimbleplatform.ninja/login',
  clientIdQ: '&client_id=',
  consumerKey: '09c63cf8-8f33-412c-96db-b0846bec5989',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  drawingCompareSettings: {
    drawingCompareAutoURI: 'https://cloud.dev.api.trimblecloud.com/manta/drawing-compare-auto/v1.0',
    drawingCompareManualURI: 'https://cloud.dev.api.trimblecloud.com/manta/drawing-compare-manual/v1.0',
    drawingCompareFeatureCount: 5000,
    drawingCompareFeaturePercent: 40,
  },
  notificationsSettings: {
    notificationsURI: 'https://stg-portal.mepdevelopment.com/notifications',
    notificationsHubName: 'NotificationHub',
  },
  featureFlagURI: 'https://stg-services.trimbleplatform.ninja/featureflags',
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB', BE: 'nl-BE', NL: 'nl-NL' },
  licenseFeatures: [
    <Feature>{ coreFeature: 'FEA-LC-CORE-NAME', licenseType: LicenseType.EmsNamed },
    <Feature>{ coreFeature: 'FEA-LC-CORE-POOL', licenseType: LicenseType.EmsPooled },
    <Feature>{ coreFeature: 'FEA-MEP-ANYW-CORE-POOL', licenseType: LicenseType.EmsPooled },
  ],
  myTrimbleURI: 'https://sit.my.trimblecloud.com',
  lmpURI: 'https://lmp-stg.mepdevelopment.com',
  features: {
    settings: true,
    subJobs: true,
    craftTableAssemblyTakeoff: false,
    showBreadcrumbs: false,
    useLicenseV4: LicenseV4Using.On,
    organizeDrawings: false,
    isProjectAddressVisible: false,
  },
  scalesURI: 'https://stg-services.trimbleplatform.ninja/drawings/scales',
  organizerURI: 'https://org-api.us-east-1.stage.connect.trimble.com/v1/',
  connectEcomURI: 'https://ecom.stage.connect.trimble.com/v1/',
  logRocketKey: 'nrtgow/livecountnextstg',
  aptrinsicKey: 'AP-NVUWBBFGMDCF-2-2',
  termsCommonTag: 'MEP-COMMON',
  viewsURI: 'https://stg-services.trimbleplatform.ninja/drawings/view',
  connectURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  connectLicensesURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  extendedProjectsURI: 'https://stg-services.trimbleplatform.ninja/extendedprojects/project',
  trimbleConnectEnvironment: 'stage',
  psetsURI: 'https://pset-api.us-east-1.stage.connect.trimble.com/v1/',
  mantaEmailServiceURI: 'https://stg-services.trimbleplatform.ninja/emails',
};
