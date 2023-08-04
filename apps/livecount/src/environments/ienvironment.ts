import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { Feature, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

// NOTE: do not use optional fields on IEnvironment. Any field added here should be added everywhere IEnvironment is implemented.
export interface IEnvironment {
  envType: string;
  applicationHome: string;
  applicationId: string;
  readonly production: boolean;
  tpaasUrl: string;
  redirectUrl: string;
  clientIdQ: string;
  consumerKey: string;
  productId: string;
  logoutUrl: string;
  authenticationURI: string;
  authorizationURI: string;
  featureFlagURI: string;
  copyJobOrchestratorURI: string;
  systemURI: string;

  readonly licenseURIv3: string;
  readonly licenseURIv4: string;
  readonly estimateDataURI: string;
  readonly estimateDataURIV2: string;
  readonly estimateURI: string;
  readonly drawingsURI: string;
  readonly trimbleConversionURI: string;
  readonly trimbleNotificationsURI: string;
  readonly drawingScalesURI: string;
  readonly annotationsURI: string;
  readonly patternURI: string;
  readonly annotationsStylesURI: string;
  readonly symbolPointsURI: string;
  readonly applicationSettingsURI: string;
  readonly scalesURI: string;
  readonly regionLocales: LocalesRecord;
  readonly features: IEnvironmentFeatures;
  readonly notificationsSettings: {
    notificationsURI: string;
    notificationsHubName: string;
  };
  readonly organizerURI: string;
  readonly connectEcomURI: string;
  readonly logRocketKey: string;
  readonly aptrinsicKey: string;
  readonly termsURI: string;
  readonly licenseFeatures: Array<Feature>;
  readonly drawingCompareSettings: {
    drawingCompareAutoURI: string;
    drawingCompareManualURI: string;
    drawingCompareFeatureCount: number;
    drawingCompareFeaturePercent: number;
  };
  readonly measurementReportURI: string;
  readonly termsCommonTag: string;
  readonly lmpURI: string;
  readonly myTrimbleURI: string;
  readonly viewsURI: string;
  readonly connectURI: string;
  readonly connectLicensesURI: string;
  readonly extendedProjectsURI: string;
  readonly profilesURI: string;
  readonly trimbleConnectEnvironment: string;
  readonly psetsURI: string;
  readonly quantityTakeoffURI: string;
}

interface IEnvironmentFeatures {
  addersElevation: boolean;
  settings: boolean;
  drawingLegend: boolean;
  symbolPoints: boolean;
  layerTemplates: boolean;
  manualCountTool: boolean;
  lengthTool: boolean;
  autoCountTool: boolean;
  automateTakeoffTool: boolean;
  areaTool: boolean;
  mergeSplit: boolean;
  createJobs: boolean;
  multiPageRuns: boolean;
  debugTools: boolean;
  subJobs: boolean;
  craftTableAssemblyTakeoff: boolean;
  measurementSummary: boolean;
  showBreadcrumbs: boolean;
  useLicenseV4: LicenseV4Using;
  organizeDrawings: boolean;
  isProjectAddressVisible: boolean;
}

// This class is only used to provide a test instance of IEnvironment so we can check the keys of each environment file against it
// If you add a new field on IEnvironment, you need to add it here (null value is OK) in order for the tests to work
export class IEnvironmentTest implements IEnvironment {
  connectURI = null;
  connectLicensesURI = null;
  extendedProjectsURI = null;
  profilesURI = null;
  envType = null;
  applicationHome = null;
  applicationId = null;
  production = null;
  tpaasUrl = null;
  redirectUrl = null;
  clientIdQ = null;
  consumerKey = null;
  productId = null;
  logoutUrl = null;
  authenticationURI = null;
  authorizationURI = null;
  featureFlagURI = null;
  copyJobOrchestratorURI = null;
  systemURI = null;

  licenseURIv3 = null;
  licenseURIv4 = null;
  estimateDataURI = null;
  estimateDataURIV2 = null;
  estimateURI = null;
  drawingsURI = null;
  trimbleConversionURI = null;
  trimbleNotificationsURI = null;
  drawingScalesURI = null;
  notificationsSettings = null;
  patternURI = null;
  annotationsURI = null;
  annotationsStylesURI = null;
  regionLocales = null;
  features = null;
  applicationSettingsURI = null;
  scalesURI = null;
  symbolPointsURI = null;
  organizerURI = null;
  connectEcomURI = null;
  logRocketKey = null;
  aptrinsicKey = null;
  termsURI = null;
  drawingCompareSettings = null;
  measurementReportURI = null;
  licenseFeatures = null;
  termsCommonTag = null;
  lmpURI = null;
  myTrimbleURI = null;
  viewsURI = null;
  trimbleConnectEnvironment = null;
  psetsURI = null;
  quantityTakeoffURI = null;
}
