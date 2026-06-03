import { Feature, LicenseType, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

export const environment = {
  env: 'stg',
  region: 'NA',
  applicationId: 'EstimationConstruct',
  production: true,
  tpassUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=twineui_stg_v4:all%20iam+openid&response_type=code&redirect_uri=',
  redirectUrl: 'https://stg-ecui.trimbleplatform.ninja/login',
  clientIdQ: '&client_id=',
  consumerKey: '82651a5a-a733-4047-a889-afe79f58a72e',
  productId: 'd78c884b-4f40-421a-a542-6b36d7e13ba8',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  featureFlagURI: 'https://stg-services.trimbleplatform.ninja/featureflags',
  projectURI: 'https://stg-services.mepdevelopment.net/projects',
  costLibraryURI: 'https://stg-services.trimbleplatform.ninja/costlibraries',
  laborEquipDatabasesURI: 'https://stg-services.mepdevelopment.net/ratestable',
  unitURI: 'https://stg-services.mepdevelopment.net/units',
  wbsURI: 'https://stg-services.mepdevelopment.net/workbreakdowns',
  formulaEngineURI: 'https://stg-services.mepdevelopment.net/formulas',
  estimateTotalsURI: 'https://stg-services.trimbleplatform.ninja/estimatetotals',
  estimateItemURI: 'https://stg-services.trimbleplatform.ninja/constructestimateitem',
  drawingCompareSettings: {
    drawingCompareAutoURI: 'https://cloud.dev.api.trimblecloud.com/manta/drawing-compare-auto/v1.0',
    drawingCompareManualURI: 'https://cloud.dev.api.trimblecloud.com/manta/drawing-compare-manual/v1.0',
    drawingCompareFeatureCount: 5000,
    drawingCompareFeaturePercent: 40,
  },
  organizerURI: 'https://org-api.us-east-1.stage.connect.trimble.com/v1/',
  connectEcomURI: 'https://ecom.stage.connect.trimble.com/v1/',
  scalesURI: 'https://stg-services.trimbleplatform.ninja/drawings/scales',
  viewsURI: 'https://stg-services.trimbleplatform.ninja/drawings/view',
  aptrinsicKey: 'AP-KX74ADFFEOFX-2-2',
  logRocketProjectId: 'nrtgow/estimationconstructstg',
  licenseFeatures: [<Feature>{ coreFeature: 'FEA-SUB-EST-GC-BASE', licenseType: LicenseType.EmsNamed }],
  applicationHome: 'estimates',
  regionLocales: { US: 'en-US', CH: 'nl' },
  termsCommonTag: 'MEP-COMMON',
  mantaEmailServiceURI: 'https://stg-services.trimbleplatform.ninja/emails',
  features: {
    useLicenseV4: LicenseV4Using.Always,
  },
  featureCompanyDetails: true,
};

///log rocket account: twine@mxdev.pro
