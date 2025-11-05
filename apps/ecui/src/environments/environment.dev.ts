import { Feature, LicenseType, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

export const environment = {
  env: 'dev',
  region: 'NA',
  applicationId: 'EstimationConstruct',
  isUnitTestEnvironment: false,
  production: false,
  tpassUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=twineui_dev_v4:all+openid&response_type=code&redirect_uri=',
  redirectUrl: 'https://dev-ecui.trimbleplatform.ninja/login',
  clientIdQ: '&client_id=',
  consumerKey: '8ca04dc6-a1cb-4942-b751-c4543e5bd9b9',
  productId: '92295166-2d31-4d61-a8df-c3d62793c311',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  featureFlagURI: 'https://dev-services.trimbleplatform.ninja/featureflags',
  projectURI: 'https://dev-services.mepdevelopment.net/projects',
  costLibraryURI: 'https://dev-services.trimbleplatform.ninja/costlibraries',
  laborEquipDatabasesURI: 'https://dev-services.mepdevelopment.net/ratestable',
  unitURI: 'https://dev-services.mepdevelopment.net/units',
  wbsURI: 'https://dev-services.mepdevelopment.net/workbreakdowns',
  formulaEngineURI: 'https://dev-services.mepdevelopment.net/formulas',
  estimateTotalsURI: 'https://dev-services.trimbleplatform.ninja/estimatetotals',
  estimateItemURI: 'https://dev-services.trimbleplatform.ninja/constructestimateitem',
  get drawingCompareSettings() {
    return {
      drawingCompareAutoURI: 'https://cloud.dev.api.trimblecloud.com/manta/drawing-compare-auto/v1.0',
      drawingCompareManualURI: 'https://cloud.dev.api.trimblecloud.com/manta/drawing-compare-manual/v1.0',
      drawingCompareFeatureCount: 5000,
      drawingCompareFeaturePercent: 40,
    };
  },
  organizerURI: 'https://org-api.us-east-1.stage.connect.trimble.com/v1/',
  connectEcomURI: 'https://ecom.stage.connect.trimble.com/v1/',
  scalesURI: 'https://dev-services.trimbleplatform.ninja/drawings/scales',
  viewsURI: 'https://dev-services.trimbleplatform.ninja/drawings/view',
  aptrinsicKey: 'AP-KX74ADFFEOFX-2-3',
  logRocketProjectId: 'nrtgow/estimationconstructloc',
  // To enable logrocket in dev, uncomment the below line
  // logRocketProjectId: 'nrtgow/estimationconstructdev',
  useWijmo: true,
  showAptrinsic: true,
  setIdleTimeoutMinutes: 240,
  licenseFeatures: [<Feature>{ coreFeature: 'FEA-SUB-EST-GC-BASE', licenseType: LicenseType.EmsNamed }],
  applicationHome: 'estimates',
  regionLocales: { US: 'en-US', CH: 'nl' },
  termsCommonTag: 'MEP-COMMON',
  mantaEmailServiceURI: 'https://dev-services.trimbleplatform.ninja/emails',
  features: {
    settings: true,
    craftTableAssemblyTakeoff: false,
    showBreadcrumbs: false,
    useLicenseV4: LicenseV4Using.Always,
  },
  featureCompanyDetails: true,
};
///log rocket account: vasistan account
