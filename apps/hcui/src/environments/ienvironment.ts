import { LocalesRecord, Product } from '@hcworkspace/data-models/estimate-models';

// NOTE: Do not use optional fields on IEnvironment. Any field added here should be added everywhere IEnvironment is implemented.
export interface IEnvironment {
  readonly applicationId: string;
  readonly production: boolean;
  readonly type: string;
  readonly showToasts: boolean;
  readonly tpaasUrl: string;
  readonly redirectUrl: string;
  readonly clientIdQ: string;
  readonly consumerKey: string;
  readonly productId: string;
  readonly aptrinsicKey: string;
  readonly productSKUs: Array<Product>;
  readonly trialproductSKUs: Array<Product>;
  readonly trimbleConnectEnvironment: string;
  readonly regionLocales: LocalesRecord;
  readonly features: IEnvironmentFeatures;
  readonly logRocketKey: string;

  readonly ampURI: string;
  readonly autocountURI: string;
  readonly annotationsURI: string;
  readonly annotationsStylesURI: string;
  readonly applicationSettingsURI: string;
  readonly authenticationURI: string;
  readonly authorizationURI: string;
  readonly azureSignalRConnectionInfoURI: string;
  readonly closeoutURI: string;
  readonly connectURI: string;
  readonly connectLicensesURI: string;
  readonly connectEcomURI: string;
  readonly consumerURI: string;
  readonly contactsURI: string;
  readonly contentPricingSignalrURI: string;
  readonly distributorManagementURI: string;
  readonly distributorPricingURI: string;
  readonly drawingConvertServerlessURI: string;
  readonly drawingConvertURI: string;
  readonly trimbleConversionURI: string;
  readonly trimbleNotificationsURI: string;
  readonly drawingScalesURI: string;
  readonly drawingsURI: string;
  readonly drawingCompareSettings: {
    drawingCompareURI: string,
    drawingCompareFeatureCount: number,
    drawingCompareFeaturePercent: number
  },
  readonly estimateDataURI: string;
  readonly estimateLineItemURI: string;
  readonly estimateURI: string;
  readonly extendedProjectsURI: string;
  readonly favoriteURI: string;
  readonly featureFlagURI: string;
  readonly ipServiceURI: string;
  readonly itemManagerFolderURI: string;
  readonly itemManagerPartURI: string;
  readonly licenseURI: string;
  readonly licenseURIv2: string;
  readonly lmpURI: string;
  readonly loggerURI: string;
  readonly logoutUrl: string;
  readonly luckinsURI: string;
  readonly luckinsURIv2: string;
  readonly mcaaWebLemURI: string;
  readonly organizerURI: string;
  readonly picklistURI: string;
  readonly pricingUpdateURI: string;
  readonly scalesURI: string;
  readonly sitesURI: string;
  readonly symbolPointsURI: string;
  readonly summaryV2_URI: string;
  readonly systemURI: string;
  readonly takeoffV2_URI: string;
  readonly termsCommonTag: string;
  readonly termsURI: string;
  readonly toolsURI: string;
  readonly topazAssemblyURI: string;
  readonly topazDiscoveryURI: string;
  readonly topazURI: string;
  readonly trimbleEcom: string;
  readonly wbsReferenceDataURI: string;
}

interface IEnvironmentFeatures {
  copyPasteAnnotations: boolean;
  addersElevation: boolean;
  settings: boolean;
  dimensionTool: boolean;
  arrowTool: boolean;
  highlighterTool: boolean;
  rectangularWorkspaceTool: boolean;
  showOnDrawing: boolean;
  polarModeSettings: boolean;
  symbolPoints: boolean;
  polygonWorkspaceTool: boolean;
  manualCountTool: boolean;
  lengthTool: boolean;
  styles: boolean;
  annotationProperties: boolean;
  drawingExport: boolean;
  layers: boolean;
  autoCountTool: boolean;
  areaTool: boolean;
  filters: boolean;
  mergeSplit: boolean;
  canvasRendering: boolean;
  insertPoint: boolean;
  drawingCompare: boolean;
  keyboardShortcuts: boolean;
  multiPageRuns: boolean;
  detachedWindows: boolean;
  debugTools: boolean;
  selectionOutline: boolean;
}

// This class is only used to provide a test instance of IEnvironment so we can check the keys of each environment file against it
// If you add a new field on IEnvironment, you need to add it here (null value is OK) in order for the tests to work
export class IEnvironmentTest implements IEnvironment {
  applicationId = null;
  production = null;
  type = null;
  showToasts = null;
  tpaasUrl = null;
  redirectUrl = null;
  clientIdQ = null;
  consumerKey = null;
  productId = null;
  aptrinsicKey = null;
  productSKUs = null;
  trialproductSKUs = null;
  trimbleConnectEnvironment = null;
  regionLocales = null;
  features = null;

  ampURI = null;
  autocountURI = null;
  annotationsURI = null;
  annotationsStylesURI = null;
  applicationSettingsURI = null;
  authenticationURI = null;
  authorizationURI = null;
  azureSignalRConnectionInfoURI = null;
  closeoutURI = null;
  connectURI = null;
  connectLicensesURI = null;
  connectEcomURI = null;
  consumerURI = null;
  contactsURI = null;
  contentPricingSignalrURI = null;
  distributorManagementURI = null;
  distributorPricingURI = null;
  drawingConvertServerlessURI = null;
  drawingConvertURI = null;
  trimbleConversionURI = null;
  trimbleNotificationsURI = null;
  drawingScalesURI = null;
  drawingsURI = null;
  drawingCompareSettings = null;
  estimateDataURI = null;
  estimateLineItemURI = null;
  estimateURI = null;
  extendedProjectsURI = null;
  favoriteURI = null;
  featureFlagURI = null;
  ipServiceURI = null;
  itemManagerFolderURI = null;
  itemManagerPartURI = null;
  licenseURI = null;
  licenseURIv2 = null;
  lmpURI = null;
  loggerURI = null;
  logoutUrl = null;
  luckinsURI = null;
  luckinsURIv2 = null;
  mcaaWebLemURI = null;
  organizerURI = null;
  picklistURI = null;
  pricingUpdateURI = null;
  scalesURI = null;
  sitesURI = null;
  symbolPointsURI = null;
  summaryV2_URI = null;
  systemURI = null;
  takeoffV2_URI = null;
  termsCommonTag = null;
  termsURI = null;
  toolsURI = null;
  topazAssemblyURI = null;
  topazDiscoveryURI = null;
  topazURI = null;
  trimbleEcom = null;
  wbsReferenceDataURI = null;
  logRocketKey = null;
}
