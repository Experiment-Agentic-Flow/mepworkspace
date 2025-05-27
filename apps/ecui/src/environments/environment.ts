// This file can be replaced during build by using the `fileReplacements` array.
// `ng build --prod` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

import { Feature, LicenseType, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

export const environment = {
  env: 'dev',
  region: 'NA',
  applicationId: 'EstimationConstruct',
  isUnitTestEnvironment: false,
  production: false,
  tpassUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=twineui_local_v4:all+openid&response_type=code&redirect_uri=',
  redirectUrl: 'http://localhost:4200/login',
  clientIdQ: '&client_id=',
  consumerKey: '73598169-891b-4e69-96f8-db4562543abb',
  productId: '0c86d31b-6538-431b-9593-cf572b555f8d',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  featureFlagURI: 'https://dev-services.trimbleplatform.ninja/featureflags',
  projectURI: 'https://dev-services.mepdevelopment.net/projects', // 'https://localhost:2016/projects'
  costLibraryURI: 'https://localhost:38035/costlibraries', //'https://dev-services.trimbleplatform.ninja/costlibraries', // 'https://localhost:38035/costlibraries'
  laborEquipDatabasesURI: 'https://dev-services.mepdevelopment.net/ratestable', // 'https://localhost:30402/ratestable',
  unitURI: 'https://dev-services.mepdevelopment.net/units', // 'https://localhost:49991/units',
  wbsURI: 'https://dev-services.mepdevelopment.net/workbreakdowns', // wbsURI: 'https://localhost:60888/workbreakdowns',
  formulaEngineURI: 'https://dev-services.mepdevelopment.net/formulas', // 'https://localhost:56517/formulas',
  estimateTotalsURI: 'https://dev-services.trimbleplatform.ninja/estimatetotals', // 'https://localhost:55043/estimatetotals'
  estimateItemURI: 'https://dev-services.trimbleplatform.ninja/constructestimateitem', // 'https://localhost:49791/constructestimateitem',
  drawingScalesURI: 'https://dev-services.trimbleplatform.ninja/canvasutilities',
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
  // To enable logrocket, uncomment the below line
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
};
