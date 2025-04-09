import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { Feature, LicenseType, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  applicationHome: 'assemblies',
  applicationId: 'livecount-next',
  region: 'NA',
  type: 'dev',
  production: false,
  productId: '35b3b9a7-1b4a-4b6c-95db-5169312f339c',
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep-workspace-livecount-dev&response_type=code&redirect_uri=',
  redirectUrl: 'https://dev-livecountapp.mepdevelopment.com/login',
  clientIdQ: '&client_id=',
  consumerKey: 'b5d3af03-1a3b-45db-a2fa-24d8051bd727',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  drawingCompareSettings: {
    drawingCompareAutoURI: 'https://cloud.dev.api.trimblecloud.com/manta/drawing-compare-auto/v1.0',
    drawingCompareManualURI: 'https://cloud.dev.api.trimblecloud.com/manta/drawing-compare-manual/v1.0',
    drawingCompareFeatureCount: 5000,
    drawingCompareFeaturePercent: 40,
  },
  notificationsSettings: {
    notificationsURI: 'https://dev-portal.mepdevelopment.com/notifications',
    notificationsHubName: 'NotificationHub',
  },
  featureFlagURI: 'https://dev-services.trimbleplatform.ninja/featureflags',
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB', BE: 'nl-BE', NL: 'nl-NL' },
  licenseFeatures: [
    <Feature>{ coreFeature: 'FEA-LC-CORE-NAME', licenseType: LicenseType.EmsNamed },
    <Feature>{ coreFeature: 'FEA-LC-CORE-POOL', licenseType: LicenseType.EmsPooled },
    <Feature>{ coreFeature: 'FEA-MEP-ANYW-CORE-POOL', licenseType: LicenseType.EmsPooled },
    <Feature>{ coreFeature: 'FEA-MEPGC-AIM-SUB', licenseType: LicenseType.EmsNamed },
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
  scalesURI: 'https://dev-services.trimbleplatform.ninja/drawings/scales',
  organizerURI: 'https://org-api.us-east-1.stage.connect.trimble.com/v1/',
  connectEcomURI: 'https://ecom.stage.connect.trimble.com/v1/',
  logRocketKey: 'nrtgow/livecountnextdev',
  aptrinsicKey: 'AP-NVUWBBFGMDCF-2-2',
  termsCommonTag: 'MEP-COMMON',
  viewsURI: 'https://dev-services.trimbleplatform.ninja/drawings/view',
  connectURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  connectLicensesURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  extendedProjectsURI: 'https://dev-services.trimbleplatform.ninja/extendedprojects/project',
  trimbleConnectEnvironment: 'stage',
  psetsURI: 'https://pset-api.us-east-1.stage.connect.trimble.com/v1/',
};
