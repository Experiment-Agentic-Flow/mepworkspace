import { Product, LocalesRecord } from "@hcworkspace/data-models/estimate-models";
import { IEnvironment } from "./ienvironment";

export const environment: IEnvironment = {
  production: false,
  type: "dev",
  showToasts: true,
  tpassUrl: "https://identity-stg.trimble.com/i/oauth2/authorize?scope=openid&response_type=code&redirect_uri=",
  redirectUrl: "http://localhost:4200/login",
  clientIdQ: "&client_id=",
  consumerKey: "YVVr5F41kDheOVVQ1g4wjwhUjbAa",
  productId: "93f253ca-db35-432e-829b-1f3edb86c2cd",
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
  ],
  trialproductSKUs: [
    <Product>{ sku: 'SOF-TRUEST-TRIAL', product: 'TRUEST', type: 'TRIAL', regions: ['US', 'CA'] },
    <Product>{ sku: 'SOF-TRIMMET-BR-TRIAL', product: 'TRIMMET', type: 'TRIAL', regions: ['UK', 'CH'] }
  ],
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' },

  get ampURI() {
    return "https://ecom-stg.trimblepaas.com/account";
  },
  get annotationsURI() {
    return "https://dev-services.trimbleplatform.ninja/annotations";
    //return "http://localhost:49791/annotations";
  },
  get applicationSettingsURI() {
    return "https://dev-services.trimbleplatform.ninja/applicationsettings";
    //return "http://localhost:50009/applicationsettings";
  },
  get authenticationURI() {
    return "https://dev-services.trimbleplatform.ninja/authentications";
    //return "http://localhost:5000/authentications";
  },
  get authenticationURIv2() {
    return "https://dev-services.trimbleplatform.ninja/authentications/v2";
  },
  get closeoutURI() {
    return "https://dev-services.trimbleplatform.ninja/closeouts";
   //return "http://localhost:50011/closeouts";
  },
  get connectEcomURI() {
    return "https://ecom.stage.connect.trimble.com/v1/";
  },
  get consumerURI() {
    return "https://dev-services.trimbleplatform.ninja/estimates/consumer";
    //return "http://localhost:49791/estimates/consumer";
  },
  get contactsURI() {
    return "https://dev-services.trimbleplatform.ninja/contacts/contact";
    //return "http://localhost:49791/contacts/contact";
  },
  get contractManagementAppURI() {
    return "https://dev.mep-jasper.com";
  },
  get contractManagementURI() {
    return "https://dev-cmeuservices.mepdevelopment.com/jasper/legacy/estimating/api";
  },
  get contractsURI() {
    return "https://dev-services.trimbleplatform.ninja/contracts";
    //return "http://localhost:50292/contracts";
  },
  get directCostURI() {
    return "https://dev-services.trimbleplatform.ninja/directcosts";
    //return "http://localhost:50649/directcosts";
  },
  get drawingConvertURI() {
    return "https://dev-services.trimbleplatform.ninja/conversions";
  },
  get drawingConvertServerlessURI() {
  // return "https://dev-mepplatform.azure-api.net/conversionserverless";
     return "http://localhost:7071/api";
  },
  get drawingScalesURI() {
    return "https://dev-services.trimbleplatform.ninja/canvasutilities";
    //return "http://localhost:49795/canvasutilities";
  },
  get drawingsURI() {
    return "https://dev-services.trimbleplatform.ninja/drawings";
    //return "http://localhost:49791/drawings";
  },
  get estimateLineItemURI() {
    return "https://dev-services.trimbleplatform.ninja/estimatelineitem";
    //return "http://localhost:50648/estimatelineitem";
  },
  get estimateURI() {
    return "https://dev-services.trimbleplatform.ninja/estimates/estimate";
    //return "http://localhost:50012/estimates/estimate";
  },
  get favoriteURI() {
    return "https://dev-services.trimbleplatform.ninja/inventories/favorite";
    // return "http://localhost:5025/inventories/favorite";
  },
  get featureFlagURI() {
    return "https://dev-services.trimbleplatform.ninja/featureflags";
   // return "http://localhost:29798/featureflags"; 
  },
  get ipServiceURI() {
    return "https://api.ipify.org?format=json";
  },
  get itemManagerFolderURI() {
    return "https://dev-services.trimbleplatform.ninja/inventories/folder";
    //return "http://localhost:5025/inventories/folder";
  },
  get itemManagerPartURI() {
    return "https://dev-services.trimbleplatform.ninja/inventories/part";
    //return "http://localhost:5025/inventories/part";
  },
  get licenseURI() {
    return "https://dev-services.trimbleplatform.ninja/licenses";
    //return "http://localhost:5000/licenses";
  },
  get licenseURIv2() {
    return "https://dev-services.trimbleplatform.ninja/licenses/v2";
    //return "http://localhost:5000/licenses/v2";
  },
  get lmpURI() {
    return "https://lmp-stg.mepdevelopment.com";
  },
  get loggerURI() {
    return "";
  },
  get logoutUrl() {
    return "https://identity-stg.trimble.com/i/commonauth?commonAuthLogout=true&type=samlsso&sessionDataKey=E294FEF4A64BF7E14940E2964F78E351&commonAuthCallerPath=http%3A%2F%2Flocalhost%3A4200%2Flogin";
  },
  get luckinsURI() {
    return "https://dev-services.trimbleplatform.ninja/luckinsservice";
    //return "http://localhost:59792/luckinsservice";
  },
  get luckinsURIv2() {
    return "https://dev-services.trimbleplatform.ninja/luckinsservice/v2";
    //return "http://localhost:59792/luckinsservice/v2";
  },
  get mcaaWebLemURI() {
    return "https://dev-services.trimbleplatform.ninja/mcaaweblems";
  },
  get organizerURI() {
    return 'https://org-api.us-east-1.stage.connect.trimble.com/v1/';
  },
  get picklistURI() {
    return "https://dev-services.trimbleplatform.ninja/estimates/picklist";
    //return  "http://localhost:49791/estimates/picklist";
  },
  get pricingUpdateURI() {
    return "https://dev-services.trimbleplatform.ninja/priceupdates";
    //return "http://localhost:49769/priceupdates";
  },
  get procurementListsURI() {
    return "https://dev-services.trimbleplatform.ninja/procurementlistservice/procurementlist";
    //return "http://localhost:47000/procurementlistservice/procurementlist";
  },
  get purchaseOrderURI() {
    return "https://dev-services.trimbleplatform.ninja/purchaseorderservice/purchaseorder";
    //return "http://localhost:47791/purchaseorderservice/purchaseorder";
  },
  get scheduleItemsURI() {
    return "https://dev-services.trimbleplatform.ninja/estimates/scheduleitem";
    //return "http://localhost:49791/estimates/scheduleitem";
  },
  get sitesURI() {
    return "https://dev-services.trimbleplatform.ninja/sites/site";
    //return "http://localhost:47000/sites/site";
  },
  get summaryV2_URI() {
    return "https://dev-services.trimbleplatform.ninja/takeoffs/V2/summary";
    //return "http://localhost:49792/takeoffs/v2/summary";
  },
  get systemURI() {
    return "https://dev-services.trimbleplatform.ninja/estimates/system";
    //return "http://localhost:49791/estimates/system";
  },
  get takeoffV2_URI() {
    return "https://dev-services.trimbleplatform.ninja/takeoffs/V2";
    //return  "http://localhost:49792/takeoffs/v2";
  },
  get termsURI() {
    return "https://dev-services.trimbleplatform.ninja/termsofservices";
    //return "http://localhost:50010/termsofservices";
  },
  get toolsURI() {
    return "";
  },
  get topazAssemblyURI() {
    return "https://dev-topaz.mepdevelopment.net"
  },
  get topazURI() {
    return "https://dev-topaz.mepdevelopment.net/consumer/v3";
  },
  get trimbleEcom() {
    return "https://ecom-stg.trimblepaas.com/cart/#/buy?sku=SUB-TRUEST-12M&returnUrl=https%3A%2F%2Fdev-hcui.platform.ninja";
  },
  get wbsReferenceDataURI() {
    return "https://dev-services.trimbleplatform.ninja/wbsreferencedata"
    //return "http://localhost:50291/wbsreferencedata";
  },

};
