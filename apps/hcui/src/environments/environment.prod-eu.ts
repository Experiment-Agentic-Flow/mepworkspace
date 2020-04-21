import { Product } from '@hcworkspace/data-models/estimate-models';

export const environment = {
  isUnitTestEnvironment: false,
  production: false,
  showToasts: true,
  tpassUrl: 'https://identity-stg.trimble.com/i/oauth2/authorize?scope=openid&response_type=code&redirect_uri=',
  redirectUrl: 'https://euhcui.trimbleplatform.com/login',
  clientIdQ: '&client_id=',
  consumerKey: 'wATHJypmW7Z3jN7Ac8v4icrOdhUa',
  productId: 'c5e23f86-b817-475c-9933-2eae8d836b68',
  logoutUrl:
    'https://identity-stg.trimble.com/i/commonauth?commonAuthLogout=true&type=samlsso&sessionDataKey=E294FEF4A64BF7E14940E2964F78E351&commonAuthCallerPath=https%3A%2F%2Feuhcui.trimbleplatform.com%3A%2Flogin',

  trimbleEcom:
    'https://ecom-stg.trimblepaas.com/cart/#/buy?sku=SUB-TRIMMET-BR-12M&returnUrl=https%3A%2F%2Feuhcui.trimbleplatform.com',
  ampURI: 'https://ecom-stg.trimblepaas.com/account',

  authenticationURI: 'https://dev-services.trimbleplatform.ninja/authentications',
  authenticationURIv2: 'https://dev-services.trimbleplatform.ninja/authentications/v2',
  licenseURI: 'https://dev-services.trimbleplatform.ninja/licenses',
  licenseURIv2: 'https://dev-services.trimbleplatform.ninja/licenses/v2',
  featureFlagURI: 'https://dev-services.trimbleplatform.ninja/featureflags',

  estimateURI: 'https://euservices.trimbleplatform.com/estimates/estimate',
  consumerURI: 'https://euservices.trimbleplatform.com/estimates/consumer',
  picklistURI: 'https://euservices.trimbleplatform.com/estimates/picklist',
  systemURI: 'https://euservices.trimbleplatform.com/estimates/system',
  takeoffURI: 'https://euservices.trimbleplatform.com/takeoffs',
  takeoffV2_URI: 'https://euservices.trimbleplatform.com/takeoffs/V2',
  summaryURI: 'https://euservices.trimbleplatform.com/summaries/summary',
  summaryV2_URI: 'https://euservices.trimbleplatform.com/takeoffs/V2/summary',
  useTakeoffV2: true,

  closeoutURI: 'https://euservices.trimbleplatform.com/closeouts',
  drawingsURI: 'https://euservices.trimbleplatform.com/drawings',
  drawingScalesURI: 'https://euservices.trimbleplatform.com/canvasutilities',
  drawingConvertURI: 'https://euservices.trimbleplatform.com/conversions',

  pricingUpdateURI: 'https://euservices.trimbleplatform.com/priceupdates',
  mcaaWebLemURI: 'https://euservices.trimbleplatform.com/mcaaweblems',
  scheduleItemsURI: 'https://euservices.trimbleplatform.com/estimates/scheduleitem',
  socketsURI: 'wss://euservices.trimbleplatform.com/sockets/ws',
  itemManagerURI: 'https://euservices.trimbleplatform.com/inventories/folder',

  luckinsURI: 'https://euservices.trimbleplatform.com/luckinsservice',
  ipServiceURI: 'https://api.ipify.org?format=json',
  companySettingsURI: 'https://euservices.trimbleplatform.com/companysettings',
  applicationSettingsURI: "https://euservices.trimbleplatform.ninja/applicationsettings",
  contractManagementAppURI: 'https://test.mep-jasper.com',
  contractManagementURI: 'https://stg-cmeuservices.mepdevelopment.com/jasper/legacy/estimating/api',

  toolsURI: 'toolsuri-goes-here',
  settingsURI: 'settingsuri-goes-here',
  loggerURI: '',
  honeycombProductSKU: 'HON-LCC-PROD-D',

  productSKUs: [
    <Product>{ sku: 'SUB-TRIMMET-BR-12M', product: 'TRIMMET', type: 'SUBSCRIPTION', regions: ['UK', 'CH'] }
  ],
  trialproductSKUs: [<Product>{ sku: 'SOF-TRIMMET-BR-TRIAL', product: 'TRIMMET', type: 'TRIAL', regions: ['UK', 'CH'] }]
};
