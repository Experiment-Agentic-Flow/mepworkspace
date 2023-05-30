import { LicenseV4Using } from "@hcworkspace/shared/platform/mep-license/model";

// NOTE: do not use optional fields on IEnvironment. Any field added here should be added everywhere IEnvironment is implemented.
export interface IEnvironment {
  readonly production: boolean;
  readonly tpaasUrl: string;
  readonly redirectUrl: string;
  readonly authenticationURI: string;
  readonly authorizationURI: string;
  readonly clientIdQ: string;
  readonly consumerKey: string;
  readonly productId: string;
  readonly logoutUrl: string;
  readonly type: string;
  readonly aptrinsicKey: string;
  readonly featureFlagURI: string;
  readonly VicoNext_Access: string;
  readonly drawingsURI: string;
  readonly drawingConvertServerlessURI: string;
  readonly drawingScalesURI: string;
  readonly azureSignalRConnectionInfoURI: string;
  readonly annotationsURI: string;
  readonly trimbleConversionURI: string;
  readonly trimbleNotificationsURI:string;
  readonly drawingCompareSettings: {
    drawingCompareAutoURI: string;
    drawingCompareManualURI: string;
    drawingCompareFeatureCount: number;
    drawingCompareFeaturePercent: number;
  };
  readonly measurementReportURI: string;
readonly annotationsStylesURI:string;
readonly viewsURI: string;
readonly symbolPointsURI:string;
readonly applicationSettingsURI:string;
readonly applicationId : string;
 features : IEnvironmentFeatures;
  readonly patternURI: string;
 scalesURI: string;
}

interface IEnvironmentFeatures {
  addersElevation: boolean;
  settings: boolean;
  drawingLegend: boolean;
  symbolPoints: boolean;
  manualCountTool: boolean;
  lengthTool: boolean;
  autoCountTool: boolean;
  automateTakeoffTool: boolean;
  areaTool: boolean;
  mergeSplit: boolean;
  multiPageRuns: boolean;
  debugTools: boolean;
  craftTableAssemblyTakeoff: boolean;
  measurementSummary: boolean;
  renderPDFOnCanvas: boolean;
  showBreadcrumbs: boolean;
  useLicenseV4: LicenseV4Using;
  organizeDrawings: boolean;
}

// This class is only used to provide a test instance of IEnvironment so we can check the keys of each environment file against it
// If you add a new field on IEnvironment, you need to add it here (null value is OK) in order for the tests to work
export class IEnvironmentTest implements IEnvironment {
  production = null;
  tpaasUrl = null;
  redirectUrl = null;
  authenticationURI = null;
  authorizationURI = null;
  clientIdQ = null;
  consumerKey = null;
  productId = null;
  logoutUrl = null;
  type = null;
  aptrinsicKey=null;
  featureFlagURI = null;
  VicoNext_Access = null;
  drawingsURI = null;
  drawingConvertServerlessURI = null;
  drawingScalesURI = null;
  azureSignalRConnectionInfoURI = null;
  annotationsURI = null;
  trimbleConversionURI = null;
 trimbleNotificationsURI = null; 
 measurementReportURI = null;
 drawingCompareSettings = null;
 annotationsStylesURI = null;
 viewsURI = null;
 symbolPointsURI = null;
 applicationSettingsURI = null;
 applicationId = null;
 features = null;
 scalesURI = null;
 patternURI = null;
}
