import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { Feature, LicenseType, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  applicationHome: 'assemblies',
  applicationId: 'livecount-next',
  region: 'EU',
  type: 'prod',
  production: true,
  productId: '0fee42c1-bb9d-46cb-b558-528f3f5ff724',
  tpaasUrl:
    'https://id.trimble.com/oauth/authorize?scope=openid%20mep_workspace_livecount_prod_eu&response_type=code&redirect_uri=',
  redirectUrl: 'https://livecount.trimble.eu/login',
  clientIdQ: '&client_id=',
  consumerKey: '2208a63f-d2e4-458c-b7a1-18ee48cb66bb',
  logoutUrl: 'https://id.trimble.com/oauth/logout',
  drawingCompareSettings: {
    drawingCompareAutoURI: 'https://cloud.api.trimble.com/manta/drawing-compare-auto/v1.0',
    drawingCompareManualURI: 'https://cloud.api.trimble.com/manta/drawing-compare-manual/v1.0',
    drawingCompareFeatureCount: 5000,
    drawingCompareFeaturePercent: 40,
  },
  featureFlagURI: 'https://services.trimbleplatform.com/featureflags',
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB', BE: 'nl-BE', NL: 'nl-NL' },
  licenseFeatures: [
    <Feature>{ coreFeature: 'FEA-LC-CORE-NAME', licenseType: LicenseType.EmsNamed },
    <Feature>{ coreFeature: 'FEA-LC-CORE-POOL', licenseType: LicenseType.EmsPooled },
  ],
  myTrimbleURI: 'https://my.trimble.com',
  lmpURI: 'https://meplicensing.trimble.com',
  features: {
    settings: true,
    subJobs: true,
    craftTableAssemblyTakeoff: false,
    showBreadcrumbs: false,
    useLicenseV4: LicenseV4Using.On,
    organizeDrawings: false,
    isProjectAddressVisible: false,
    supportAssistant: true,
  },
  scalesURI: 'https://euservices.trimbleplatform.com/drawings/scales',
  connectEcomURI: 'https://ecom.connect.trimble.com/v1/',
  organizerURI: 'https://org-api.eu-west-1.connect.trimble.com/v1/',
  logRocketKey: 'nrtgow/livecountnextprod',
  aptrinsicKey: 'AP-NVUWBBFGMDCF-2',
  termsCommonTag: 'MEP-COMMON',
  viewsURI: 'https://euservices.trimbleplatform.com/drawings/view',
  connectURI: 'https://app21.connect.trimble.com/tc/api/2.0',
  connectLicensesURI: 'https://app.connect.trimble.com/tc/api/2.0',
  extendedProjectsURI: 'https://euservices.trimbleplatform.ninja/extendedprojects/project',
  trimbleConnectEnvironment: 'prod',
  psetsURI: 'https://pset-api.eu-west-1.connect.trimble.com/v1/',
  mantaEmailServiceURI: 'https://services.trimbleplatform.com/emails',
  // No agent set up for prod at the moment, leaving this empty until one is set up
  cmsAuthUrl: '',
  agentName: ''
};
