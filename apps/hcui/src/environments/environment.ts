import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { Product } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Discriminator, DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { RegionsIndustriesConfig } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { LicenseType, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

import { IEnvironment } from './ienvironment';

// Note: Kept applicationId as 'mep' for compatibility as this is how it used in APIs for honeycomb
export const environment: IEnvironment = {
  applicationHome: 'projects',
  applicationId: 'mep',
  production: false,
  type: 'dev',
  showToasts: true,
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep_hcui_local&response_type=code&redirect_uri=',
  redirectUrl: 'http://localhost:4200/login',
  clientIdQ: '&client_id=',
  consumerKey: '29a1e17f-dd66-40f4-84fe-0cd4b9aed1ab',
  productId: '3a7124ae-532e-4403-b9be-4943c90ffce5',
  aptrinsicKey: 'AP-X1AUUBWKZXTL-2-2',
  productSKUs: [
    <Product>{ sku: 'SUB-TRUEST-12M', product: 'TRUEST', type: 'SUBSCRIPTION', regions: ['US', 'CA'] },
    <Product>{ sku: 'SUB-TRIMMET-BR-12M', product: 'TRIMMET', type: 'SUBSCRIPTION', regions: ['UK', 'CH'] },
    <Product>{ sku: 'SUB-TRUEST-EDU', product: 'TRUEST', type: 'SUBSCRIPTION', regions: ['US', 'CA'] },
    <Product>{ sku: 'SUB-ESTMEP-PRO-D', product: 'TRUEST', type: 'SUBSCRIPTION', regions: ['US', 'CA'] },
    <Product>{ sku: 'SUB-ACEEST-D', product: 'TRUEST', type: 'SUBSCRIPTION', regions: ['US', 'CA'] },
    <Product>{ sku: 'SUB-ABEST-D', product: 'TRUEST', type: 'SUBSCRIPTION', regions: ['US', 'CA'] },
    <Product>{ sku: 'SUB-ESTDEST-D', product: 'TRUEST', type: 'SUBSCRIPTION', regions: ['US', 'CA'] },
    <Product>{ sku: 'SUB-EST-ALL-D-NFR', product: 'TRUEST', type: 'SUBSCRIPTION', regions: ['US', 'CA'] },
    <Product>{ sku: 'SUB-ESTMEP-PRO-EDU', product: 'TRUEST', type: 'SUBSCRIPTION', regions: ['US', 'CA'] },
    <Product>{ sku: 'SUB-ABEST-EDU', product: 'TRUEST', type: 'SUBSCRIPTION', regions: ['US', 'CA'] },
    <Product>{ sku: 'SUB-ACEST-EDU', product: 'TRUEST', type: 'SUBSCRIPTION', regions: ['US', 'CA'] },
    <Product>{ sku: 'SUB-VDCPROPLUS-D', product: 'TRUEST', type: 'SUBSCRIPTION', regions: ['US', 'CA'] },
    <Product>{ sku: 'SUB-VDCPROPLUS-EDU', product: 'TRUEST', type: 'SUBSCRIPTION', regions: ['US', 'CA'] },
    <Product>{ sku: 'SUB-CADPROPLUS-NFR', product: 'TRUEST', type: 'SUBSCRIPTION', regions: ['US', 'CA'] },
    <Product>{ sku: 'SUB-UKEST-ELEC-D', product: 'TRIMMET', type: 'SUBSCRIPTION', regions: ['UK'] },
    <Product>{ sku: 'SUB-UKEST-MECH-D', product: 'TRIMMET', type: 'SUBSCRIPTION', regions: ['UK'] },
    <Product>{ sku: 'SUB-UKEST-COMBO-D', product: 'TRIMMET', type: 'SUBSCRIPTION', regions: ['UK'] },
    <Product>{ sku: 'SUB-UKESTPLUS-ELEC-D', product: 'TRIMMET', type: 'SUBSCRIPTION', regions: ['UK'] },
    <Product>{ sku: 'SUB-UKESTPLUS-MECH-D', product: 'TRIMMET', type: 'SUBSCRIPTION', regions: ['UK'] },
    <Product>{ sku: 'SUB-UKESTPLUS-COMB-D', product: 'TRIMMET', type: 'SUBSCRIPTION', regions: ['UK'] },
    <Product>{ sku: 'SUB-TC1VDCPROPLUS-D', product: 'TRUEST', type: 'SUBSCRIPTION', regions: ['US', 'CA'] },
    <Product>{ sku: 'SUB-TC1ABEST-D', product: 'TRUEST', type: 'SUBSCRIPTION', regions: ['US', 'CA'] },
    <Product>{ sku: 'SUB-TC1ACEEST-D', product: 'TRUEST', type: 'SUBSCRIPTION', regions: ['US', 'CA'] },
    <Product>{ sku: 'SUB-CON-SPOOL-D', product: 'CONNECT2FAB', type: 'SUBSCRIPTION', regions: ['US', 'CA'] },
    <Product>{ sku: 'SUB-PM-D', product: 'TRUEST', type: 'SUBSCRIPTION', regions: ['US', 'CA'] },
  ],
  trialproductSKUs: [
    <Product>{ sku: 'SOF-TRUEST-TRIAL', product: 'TRUEST', type: 'TRIAL', regions: ['US', 'CA'] },
    <Product>{ sku: 'SOF-TRIMMET-BR-TRIAL', product: 'TRIMMET', type: 'TRIAL', regions: ['UK', 'CH'] },
  ],
  trimbleConnectEnvironment: 'stage',
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' },

  features: {
    copyPasteAnnotations: false,
    addersElevation: false,
    settings: true,
    dimensionTool: false,
    arrowTool: false,
    highlighterTool: false,
    rectangularWorkspaceTool: false,
    showOnDrawing: false,
    drawingLegend: false,
    polarModeSettings: false,
    symbolPoints: false,
    polygonWorkspaceTool: false,
    manualCountTool: false,
    lengthTool: false,
    annotationProperties: false,
    drawingExport: false,
    autoCountTool: false,
    areaTool: false,
    mergeSplit: false,
    canvasRendering: false,
    drawingCompare: false,
    keyboardShortcuts: false,
    multiPageRuns: false,
    detachedWindows: false,
    debugTools: false,
    selectionOutline: false,
    pinnedViews: false,
    linkedViews: false,
    craftTableAssemblyTakeoff: false,
    detachedWindowSelect: false,
    measurementSummary: false,
    renderPDFOnCanvas: false,
    showBreadcrumbs: false,
    useLicenseV4: LicenseV4Using.Off,
  },
  logRocketKey: 'nrtgow/truest',
  termsCommonTag: 'MEP-COMMON',
  workbenchRegionsIndustriesConfig: <RegionsIndustriesConfig>{
    regionsIndustries: [
      { region: Discriminator.US, industries: [DiscriminatorIndustry.Electrical] },
      { region: Discriminator.CA, industries: [DiscriminatorIndustry.Electrical] },
      { region: Discriminator.UK, industries: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical] },
    ],
  },
  licenseFeatures: [{ coreFeature: 'FEA-MEP-CORE', licenseType: LicenseType.EmsNamed }],
  get ampURI() {
    return 'https://ecom-stg.trimblepaas.com/account';
  },
  get autocountURI() {
    return 'https://dev-services.trimbleplatform.ninja/autocount';
    // return "http://localhost:60088";
  },
  get annotationsURI() {
    return 'https://dev-services.trimbleplatform.ninja/annotations';
    //return "http://localhost:12485/annotations";
  },
  get annotationsStylesURI() {
    return 'https://dev-services.trimbleplatform.ninja/annotationsstyles';
    // return "http://localhost:36713/annotationsstyles";
  },
  get applicationSettingsURI() {
    return 'https://dev-services.trimbleplatform.ninja/applicationsettings';
    //return "http://localhost:50009/applicationsettings";
  },
  get assembliesURI() {
    return 'https://dev-services.trimbleplatform.ninja/assemblyservices';
    //return "https://localhost:55272/assemblyservices";
  },
  get assetsURI() {
    return 'https://dev-services.trimbleplatform.ninja/asset';
    //return "http://localhost:19832/asset";
  },
  get authenticationURI() {
    return 'https://dev-services.trimbleplatform.ninja/authentications/v3';
    //return "http://localhost:5000/authentications";
  },
  get authorizationURI() {
    return 'https://dev-services.trimbleplatform.ninja/authorizations';
  },
  get azureSignalRConnectionInfoURI() {
    return 'https://dev-mepplatform.azure-api.net/notificationserverless/RequestConnection';
  },
  get closeoutURI() {
    return 'https://dev-services.trimbleplatform.ninja/closeouts';
    //return "http://localhost:50011/closeouts";
  },
  get connectEcomURI() {
    return 'https://ecom.stage.connect.trimble.com/v1/';
  },
  get connectURI() {
    return 'https://app.stage.connect.trimble.com/tc/api/2.0';
  },
  get connectLicensesURI() {
    return 'https://app.stage.connect.trimble.com/tc/api/2.0';
  },
  get consumerURI() {
    return 'https://dev-services.trimbleplatform.ninja/estimates/consumer';
    //return 'http://localhost:50012/estimates/consumer';
  },
  get contactsURI() {
    return 'https://dev-services.trimbleplatform.ninja/contacts/contact';
    //return "http://localhost:49791/contacts/contact";
  },
  get contentPricingSignalrURI() {
    return 'https://dev-services.trimbleplatform.ninja/contentpricingmanager/contentpricingsignalrhub';
    //return 'http://localhost:60015/contentpricingmanager/contentpricingsignalrhub';
  },
  get distributorManagementURI() {
    return 'https://cloud.dev.api.trimblecloud.com/supplier-xchange/distributor-relationship';
    //return "https://cloud.stage.api.trimblecloud.com/supplier-xchange/distributor-relationship";
  },
  get distributorPricingURI() {
    return 'https://dev-services.trimbleplatform.ninja/contentpricingmanager/distributorpricing';
    //return 'http://localhost:60015/contentpricingmanager/distributorpricing';
  },
  get drawingConvertServerlessURI() {
    return 'https://dev-mepplatform.azure-api.net/conversionserverless';
  },
  get trimbleConversionURI() {
    // return 'http://localhost:47162';
    return 'https://dev-services.trimbleplatform.ninja/conversion';
  },
  get trimbleNotificationsURI() {
    // return 'http://localhost:57009/signalr';
    return 'https://dev-services.trimbleplatform.ninja/signalr';
  },
  get drawingScalesURI() {
    return 'https://dev-services.trimbleplatform.ninja/canvasutilities';
    //return "http://localhost:49795/canvasutilities";
  },
  get drawingsURI() {
    return 'https://dev-services.trimbleplatform.ninja/drawings';
    //return "http://localhost:29791/drawings";
  },
  get estimateDataURI() {
    return 'https://dev-services.trimbleplatform.ninja/estimatedata/estimate';
    //return 'http://localhost:50013/estimatedata/estimate';
  },
  get drawingCompareSettings() {
    return {
      drawingCompareAutoURI: 'https://cloud.dev.api.trimblecloud.com/manta/drawing-compare-auto/v1.0',
      drawingCompareManualURI: 'https://cloud.dev.api.trimblecloud.com/manta/drawing-compare-manual/v1.0',
      drawingCompareFeatureCount: 5000,
      drawingCompareFeaturePercent: 40,
    };
  },
  get estimateLineItemURI() {
    return 'https://dev-services.trimbleplatform.ninja/estimatelineitem';
    //return "http://localhost:50649/estimatelineitem";
  },
  get estimateLineItemURIV2() {
    return 'https://dev-services.trimbleplatform.ninja/estimatelineitem/v2';
    //return "http://localhost:50649/estimatelineitem/v2";
  },
  get estimateURI() {
    return 'https://dev-services.trimbleplatform.ninja/estimates/estimate';
    //return 'http://localhost:50012/estimates/estimate';
  },
  get extendedProjectsURI() {
    return 'https://dev-services.trimbleplatform.ninja/extendedprojects/project';
    //return "http://localhost:35663/extendedprojects/project";
  },
  get favoriteURI() {
    return 'https://dev-services.trimbleplatform.ninja/inventories/favorite';
    //return "http://localhost:5025/inventories/favorite";
  },
  get featureFlagURI() {
    return 'https://dev-services.trimbleplatform.ninja/featureflags';
  },
  get ipServiceURI() {
    return 'https://api.ipify.org?format=json';
  },
  get itemManagerFolderURI() {
    return 'https://dev-services.trimbleplatform.ninja/inventories/folder';
    //return "http://localhost:5025/inventories/folder";
  },
  get itemManagerPartURI() {
    return 'https://dev-services.trimbleplatform.ninja/inventories/part';
    //return "http://localhost:5025/inventories/part";
  },
  get licenseURI() {
    return 'https://dev-services.trimbleplatform.ninja/licenses/v3';
    //return "http://localhost:5000/licenses/v3";
  },
  get licenseURIv2() {
    return 'https://dev-services.trimbleplatform.ninja/licenses/v2';
    //return "http://localhost:5000/licenses/v2";
  },
  get licenseURIv4() {
    return 'https://dev-services.trimbleplatform.ninja/licenses/v4';
    //return "http://localhost:5000/licenses/v4";
  },
  get lmpURI() {
    return 'https://lmp-stg.mepdevelopment.com';
  },
  get loggerURI() {
    return '';
  },
  get logoutUrl() {
    return 'https://stage.id.trimblecloud.com/oauth/logout';
  },
  get luckinsURI() {
    return 'https://dev-services.trimbleplatform.ninja/luckinsservice';
    //return "http://localhost:59792/luckinsservice";
  },
  get luckinsURIv2() {
    return 'https://dev-services.trimbleplatform.ninja/luckinsservice/v2';
    //return "http://localhost:59792/luckinsservice/v2";
  },
  get measurementReportURI() {
    return 'https://dev-services.trimbleplatform.ninja/measurementreports';
    // return "https://localhost:50020";
  },
  get mcaaWebLemURI() {
    return 'https://dev-services.trimbleplatform.ninja/mcaaweblems';
  },
  get myTrimbleURI() {
    return 'https://sit.my.trimblecloud.com';
  },
  get nodesolverURI() {
    return 'https://stg-nodesolverws.mepdevelopment.com';
  },
  get organizerURI() {
    return 'https://org-api.us-east-1.stage.connect.trimble.com/v1/';
  },
  get picklistURI() {
    return 'https://dev-services.trimbleplatform.ninja/estimates/picklist';
    //return  "http://localhost:50012/estimates/picklist";
  },
  get pricingUpdateURI() {
    return 'https://dev-services.trimbleplatform.ninja/priceupdates';
    //return "http://localhost:49769/priceupdates";
  },
  get scalesURI() {
    return 'https://dev-services.trimbleplatform.ninja/drawings/scales';
    //return 'http://localhost:29791/drawings/scales';
  },
  get sitesURI() {
    return 'https://dev-services.trimbleplatform.ninja/sites/site';
    //return "http://localhost:47000/sites/site";
  },
  get symbolPointsURI() {
    return 'https://dev-services.trimbleplatform.ninja/symbolpoint';
  },
  get summaryV2_URI() {
    return 'https://dev-services.trimbleplatform.ninja/takeoffs/V2/summary';
    //return 'http://localhost:49792/takeoffs/v2/summary';
  },
  get systemURI() {
    return 'https://dev-services.trimbleplatform.ninja/estimates/system';
    //return 'http://localhost:50012/estimates/system';
  },
  get takeoffOrchestratorURI() {
    return 'https://dev-services.trimbleplatform.ninja/takeofforchestrators/takeofforchestrator';
    //return 'http://localhost:57947/takeofforchestrators/takeofforchestrator';
  },
  get takeoffSagaHubConfig() {
    return {
      hubName: 'CreateLineItemsAnnotation',
      url: 'https://dev-services.trimbleplatform.ninja/takeofforchestrators/createlineitemsannotation',
    };
    //return { hubName: 'CreateLineItemsAnnotation', url: 'http://localhost:57947/takeofforchestrators/createlineitemsannotation' };
  },
  get takeoffV2_URI() {
    return 'https://dev-services.trimbleplatform.ninja/takeoffs/V2';
    //return 'http://localhost:49792/takeoffs/v2';
  },
  get termsURI() {
    return 'https://dev-services.trimbleplatform.ninja/termsofservices';
    //return "https://localhost:50010/termsofservices";
  },
  get toolsURI() {
    return '';
  },
  get topazAssembliesURI() {
    return 'https://stg-topaz.mepdevelopment.net/assembly';
  },
  get topazDiscoveryURI() {
    return 'https://cloud.stage.api.trimblecloud.com/topaz';
  },
  get topazURI() {
    return 'https://stg-topaz.mepdevelopment.net/consumer/v3';
  },
  get trimbleEcom() {
    return 'https://ecom-stg.trimblepaas.com/cart/#/buy?sku=SUB-TRUEST-12M&returnUrl=https%3A%2F%2Fdev-hcui.platform.ninja';
  },
  get viewsURI() {
    return 'https://dev-services.trimbleplatform.ninja/drawings/view';
    //return 'http://localhost:29791/view';
  },
  get wbsReferenceDataURI() {
    return 'https://dev-services.trimbleplatform.ninja/wbsreferencedata';
    //return "http://localhost:50291/wbsreferencedata";
  },
  get contentProcurementManagerURI() {
    return 'https://dev-services.trimbleplatform.ninja/contentprocurementmanager';
    // return 'http://localhost:39417/contentprocurementmanager';
  },

  get mantaEmailServiceURI() {
    //return 'http://localhost:50015/emails';
    return 'https://dev-services.trimbleplatform.ninja/emails';
  },

  get requestSupplierFromAddress() {
    return 'noreply@trimble.com';
  },
  get requestSupplierFromName() {
    return 'Trade Service';
  },
  get requestSupplierToAddress() {
    return 'suppliertoaddress_local@mailinator.com';
  },
  get requestSupplierToName() {
    return 'Supplier To Name';
  },
};
