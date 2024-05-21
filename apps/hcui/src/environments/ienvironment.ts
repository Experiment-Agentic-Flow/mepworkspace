import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { RegionIndustries } from '@hcworkspace/shared/estimating/utilities/regions-industries';
import { Feature, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

// NOTE: Do not use optional fields on IEnvironment. Any field added here should be added everywhere IEnvironment is implemented.
export interface IEnvironment {
  readonly applicationHome: string;
  readonly applicationId: string;
  readonly production: boolean;
  readonly region: 'NA' | 'EU';
  readonly type: 'dev' | 'stg' | 'prod';
  readonly showToasts: boolean;
  readonly tpaasUrl: string;
  readonly redirectUrl: string;
  readonly clientIdQ: string;
  readonly consumerKey: string;
  readonly productId: string;
  readonly aptrinsicKey: string;
  readonly trimbleConnectEnvironment: string;
  readonly regionLocales: LocalesRecord;
  readonly features: IEnvironmentFeatures;
  readonly logRocketKey: string;

  readonly ampURI: string;
  readonly assembliesURI: string;
  readonly assetsURI: string;
  readonly authenticationURI: string;
  readonly authorizationURI: string;
  readonly connectURI: string;
  readonly connectLicensesURI: string;
  readonly connectEcomURI: string;
  readonly consumerURI: string;
  readonly drawingCompareSettings: {
    drawingCompareAutoURI: string;
    drawingCompareManualURI: string;
    drawingCompareFeatureCount: number;
    drawingCompareFeaturePercent: number;
  };
  readonly extendedProjectsURI: string;
  readonly favoriteURI: string;
  readonly featureFlagURI: string;
  readonly ipServiceURI: string;
  readonly itemManagerFolderURI: string;
  readonly itemManagerPartURI: string;
  readonly licenseFeatures: Array<Feature>;
  readonly licenseURI: string;
  readonly licenseURIv2: string;
  readonly licenseURIv4: string;
  readonly lmpURI: string;
  readonly loggerURI: string;
  readonly logoutUrl: string;
  readonly myTrimbleURI: string;
  readonly organizerURI: string;
  readonly scalesURI: string;
  readonly summaryV2_URI: string;
  readonly termsCommonTag: string;
  readonly toolsURI: string;
  readonly topazURI: string;
  readonly trimbleEcom: string;
  readonly viewsURI: string;
  readonly workbenchRegionsIndustries: RegionIndustries[];
  readonly mantaEmailServiceURI: string;
  readonly requestSupplierFromAddress: string;
  readonly requestSupplierFromName: string;
  readonly requestSupplierToAddress: string;
  readonly requestSupplierToName: string;
}

interface IEnvironmentFeatures {
  addersElevation: boolean;
  settings: boolean;
  symbolPoints: boolean;
  layerTemplates: boolean;
  autoCountTool: boolean;
  automateTakeoffTool: boolean;
  areaTool: boolean;
  mergeSplit: boolean;
  multiPageRuns: boolean;
  debugTools: boolean;
  craftTableAssemblyTakeoff: boolean;
  showBreadcrumbs: boolean;
  useLicenseV4: LicenseV4Using;
  organizeDrawings: boolean;
  isProjectAddressVisible: boolean;
  showDistributorStock: boolean;
  showCurrencySymbol: boolean;
  showRelationsAdditionalColumns: boolean;
}

// This class is only used to provide a test instance of IEnvironment so we can check the keys of each environment file against it
// If you add a new field on IEnvironment, you need to add it here (null value is OK) in order for the tests to work
export class IEnvironmentTest implements IEnvironment {
  applicationHome = null;
  applicationId = null;
  production = null;
  type = null;
  region = null;
  showToasts = null;
  tpaasUrl = null;
  redirectUrl = null;
  clientIdQ = null;
  consumerKey = null;
  productId = null;
  aptrinsicKey = null;
  trimbleConnectEnvironment = null;
  regionLocales = null;
  workbenchRegionsIndustries = null;
  features = null;
  ampURI = null;
  assembliesURI = null;
  assetsURI = null;
  authenticationURI = null;
  authorizationURI = null;
  connectURI = null;
  connectLicensesURI = null;
  connectEcomURI = null;
  consumerURI = null;
  drawingCompareSettings = null;
  extendedProjectsURI = null;
  favoriteURI = null;
  featureFlagURI = null;
  ipServiceURI = null;
  itemManagerFolderURI = null;
  itemManagerPartURI = null;
  licenseFeatures = null;
  licenseURI = null;
  licenseURIv2 = null;
  licenseURIv4 = null;
  lmpURI = null;
  loggerURI = null;
  logoutUrl = null;
  myTrimbleURI = null;
  organizerURI = null;
  scalesURI = null;
  summaryV2_URI = null;
  termsCommonTag = null;
  toolsURI = null;
  topazURI = null;
  trimbleEcom = null;
  viewsURI = null;
  logRocketKey = null;
  mantaEmailServiceURI = null;
  requestSupplierFromAddress = null;
  requestSupplierFromName = null;
  requestSupplierToAddress = null;
  requestSupplierToName = null;
}
