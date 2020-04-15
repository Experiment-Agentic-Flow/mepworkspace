import { Product } from "@hcworkspace/data-models/estimate-models";

export const environment = {
  isUnitTestEnvironment : false,
  production : false,
  showToasts: true,
  tpassUrl : "https://identity-stg.trimble.com/i/oauth2/authorize?scope=openid&response_type=code&redirect_uri=",
  redirectUrl : "https://euhcui.trimbleplatform.com/login",
  clientIdQ : "&client_id=",
  consumerKey : "wATHJypmW7Z3jN7Ac8v4icrOdhUa",
  productId : "c5e23f86-b817-475c-9933-2eae8d836b68",
  logoutUrl : "https://identity-stg.trimble.com/i/commonauth?commonAuthLogout=true&type=samlsso&sessionDataKey=E294FEF4A64BF7E14940E2964F78E351&commonAuthCallerPath=https%3A%2F%2Fdev-hcui.trimbleplatform.ninja%3A%2Flogin",
  authenticationURI : "https://dev-services.trimbleplatform.ninja/authentications",
  licenseURI : "https://dev-services.trimbleplatform.ninja/licenses",
  estimateURI : "https://euservices.trimbleplatform.ninja/estimates/estimate",
  consumerURI : "https://euservices.trimbleplatform.ninja/estimates/consumer",
  picklistURI : "https://euservices.trimbleplatform.ninja/estimates/picklist",
  systemURI : "https://euservices.trimbleplatform.ninja/estimates/system",
  takeoffURI : "https://euservices.trimbleplatform.ninja/takeoffs",
  takeoffV2_URI: "https://euservices.trimbleplatform.ninja/takeoffs/V2",
  toolsURI : "toolsuri-goes-here",
  settingsURI : "settingsuri-goes-here",
  closeoutURI : "https://euservices.trimbleplatform.ninja/closeouts",
  drawingsURI : "https://euservices.trimbleplatform.ninja/drawings",
  drawingScalesURI : "https://euservices.trimbleplatform.ninja/canvasutilities",
  honeycombProductSKU : "HON-LCC-PROD-D",
  drawingConvertURI : "https://euservices.trimbleplatform.ninja/conversions",
  summaryURI : "https://euservices.trimbleplatform.ninja/summaries/summary",
  summaryV2_URI: "https://euservices.trimbleplatform.ninja/takeoffs/V2/summary",
  pricingUpdateURI : "https://euservices.trimbleplatform.ninja/priceupdates",
  mcaaWebLemURI : "https://euservices.trimbleplatform.ninja/mcaaweblems",

  scheduleItemsURI : "https://euservices.trimbleplatform.ninja/estimates/scheduleitem",

  socketsURI : "wss://euservices.trimbleplatform.ninja/sockets/ws",
  loggerURI : "",

  licenseURIv2 : "https://dev-services.trimbleplatform.ninja/licenses/v2",
  authenticationURIv2 : "https://dev-services.trimbleplatform.ninja/authentications/v2",
  featureFlagURI : "https://dev-services.trimbleplatform.ninja/featureflags",

  productSKUs: [
    <Product>{ sku: 'SUB-TRIMMET-BR-12M', product: 'TRIMMET', type: 'SUBSCRIPTION', regions: ['UK', 'CH'] }
  ],
  trialproductSKUs: [
    <Product>{ sku: 'SOF-TRIMMET-BR-TRIAL', product: 'TRIMMET', type: 'TRIAL', regions: ['UK', 'CH'] }
  ],

  luckinsURI : "https://euservices.trimbleplatform.ninja/luckinsservice",
  trimbleEcom: "https://ecom-stg.trimblepaas.com/cart/#/buy?sku=SUB-TRIMMET-BR-12M&returnUrl=https%3A%2F%2Fdev-hcui.trimbleplatform.ninja",
  ipServiceURI: "https://api.ipify.org?format=json",
  ampURI: "https://ecom-stg.trimblepaas.com/account",
  useTakeoffV2: true,
  companySettingsURI: "https://euservices.trimbleplatform.ninja/companysettings",
  contractManagementAppURI: "https://test.mep-jasper.com",
  contractManagementURI: 'https://stg-cmeuservices.mepdevelopment.com/jasper/legacy/estimating/api',
  itemManagerURI: "https://euservices.trimbleplatform.ninja/inventories/folder"
};
