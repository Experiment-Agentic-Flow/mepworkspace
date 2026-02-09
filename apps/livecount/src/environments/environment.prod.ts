import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { Feature, LicenseType, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  applicationHome: 'assemblies',
  applicationId: 'livecount-next',
  region: 'NA',
  type: 'prod',
  production: true,
  productId: '2b3c583c-73ce-4470-9cb5-97f3f533c781',
  tpaasUrl:
    'https://id.trimble.com/oauth/authorize?scope=openid%20mep_workspace_livecount_prod&response_type=code&redirect_uri=',
  redirectUrl: 'https://livecount.trimble.com/login',
  clientIdQ: '&client_id=',
  consumerKey: 'dc84e429-f2f4-4be9-9cae-93a0d6ace9bc',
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
    <Feature>{ coreFeature: 'FEA-MEP-ANYW-CORE-POOL', licenseType: LicenseType.EmsPooled },
  ],
  lmpURI: 'https://meplicensing.trimble.com',
  myTrimbleURI: 'https://my.trimble.com',
  myTrimbleProfileUrl: 'https://myprofile.trimble.com',
  trimbleProfileApiUri: 'https://cloud.api.trimble.com/access-management/1.0',
  features: {
    subJobs: true,
    useLicenseV4: LicenseV4Using.On,
    organizeDrawings: false,
    isProjectAddressVisible: false,    
  },
  scalesURI: 'https://services.trimbleplatform.com/drawings/scales',
  connectEcomURI: 'https://ecom.connect.trimble.com/v1/',
  organizerURI: 'https://org-api.us-east-1.connect.trimble.com/v1/',
  logRocketKey: 'nrtgow/livecountnextprod',
  aptrinsicKey: 'AP-NVUWBBFGMDCF-2',
  termsCommonTag: 'MEP-COMMON',
  viewsURI: 'https://services.trimbleplatform.com/drawings/view',
  connectURI: 'https://app.connect.trimble.com/tc/api/2.0',
  connectLicensesURI: 'https://app.connect.trimble.com/tc/api/2.0',
  extendedProjectsURI: 'https://services.trimbleplatform.ninja/extendedprojects/project',
  trimbleConnectEnvironment: 'prod',
  psetsURI: 'https://pset-api.us-east-1.connect.trimble.com/v1/',
  mantaEmailServiceURI: 'https://services.trimbleplatform.com/emails',  
  cmsAuthUrl: 'https://services.trimbleplatform.com/cmsauthtokens',
  agentName: 'LiveCountAssistantAgent'
};
