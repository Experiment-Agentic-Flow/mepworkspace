import { Feature, LicenseType, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

export const environment = {
  env: 'prod',
  region: 'NA',
  applicationId: 'EstimationConstruct',
  isUnitTestEnvironment: false,
  production: true,
  tpassUrl:
    'https://id.trimble.com/oauth/authorize?scope=MEPWorkspace_prod_twine:all+openid&response_type=code&redirect_uri=',
  redirectUrl: 'https://estimationconstruct.trimble.com/login',
  clientIdQ: '&client_id=',
  consumerKey: 'e3e67240-f964-42fd-8121-f3937a426ac0',
  productId: '16045d19-774b-472d-b029-aa5492dc0212',
  logoutUrl: 'https://id.trimble.com/oauth/logout',
  featureFlagURI: 'https://services.trimbleplatform.com/featureflags',
  projectURI: 'https://services.trimbleplatform.net/projects',
  costLibraryURI: 'https://services.trimbleplatform.com/costlibraries',
  laborEquipDatabasesURI: 'https://services.trimbleplatform.net/ratestable',
  unitURI: 'https://services.trimbleplatform.net/units',
  wbsURI: 'https://services.trimbleplatform.net/workbreakdowns',
  formulaEngineURI: 'https://services.trimbleplatform.net/formulas',
  estimateTotalsURI: 'https://services.trimbleplatform.com/estimatetotals',
  estimateItemURI: 'https://services.trimbleplatform.com/constructestimateitem',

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
  scalesURI: 'https://services.trimbleplatform.com/drawings/scales',
  viewsURI: 'https://services.trimbleplatform.com/drawings/view',
  aptrinsicKey: 'AP-KX74ADFFEOFX-2',
  logRocketProjectId: 'nrtgow/estimationconstructprod',
  useWijmo: true,
  storeInLocal: false,
  showAptrinsic: true,
  setIdleTimeoutMinutes: 240,
  licenseFeatures: [<Feature>{ coreFeature: 'FEA-SUB-EST-GC-BASE', licenseType: LicenseType.EmsNamed }],
  applicationHome: 'estimates',
  regionLocales: { US: 'en-US', CH: 'nl' },
  termsCommonTag: 'MEP-COMMON',
  mantaEmailServiceURI: 'https://services.trimbleplatform.com/emails',
  features: {
    settings: true,
    craftTableAssemblyTakeoff: false,
    showBreadcrumbs: false,
    useLicenseV4: LicenseV4Using.Always,
  },
};

///log rocket account: twine@raj.mxdev.pro
