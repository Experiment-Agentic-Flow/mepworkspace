import { Product, LocalesRecord } from '@hcworkspace/data-models/estimate-models';

export const environment = {
  isUnitTestEnvironment: false,
  production: true,
  showToasts: true,
  tpassUrl: 'https://identity.trimble.com/i/oauth2/authorize?scope=openid&response_type=code&redirect_uri=',
  redirectUrl: 'https://metrics.trimble.com/login',
  clientIdQ: '&client_id=',
  consumerKey: 'usiJoNbIc8_CnT7S98KyIvd5Fska',
  productId: '425c7ca5-3b90-424e-920a-db835b6a2005',
  aptrinsicKey: 'AP-X1AUUBWKZXTL-2',

  logoutUrl:
    'https://identity.trimble.com/i/commonauth?commonAuthLogout=true&type=samlsso&sessionDataKey=E294FEF4A64BF7E14940E2964F78E351&commonAuthCallerPath=https%3A%2F%2Fmetrics.trimble.com%3A%2Flogin',

  trimbleEcom:
    'https://ecom-prd.trimblepaas.com/cart/#/buy?sku=SUB-TRIMMET-BR-12M&returnUrl=https%3A%2F%2Fmetrics.trimble.com',
  ampURI: 'https://ecom-prd.trimblepaas.com/account',

  authenticationURI: 'https://services.trimbleplatform.com/authentications',
  authenticationURIv2: 'https://services.trimbleplatform.com/authentications/v2',
  licenseURI: 'https://services.trimbleplatform.com/licenses',
  licenseURIv2: 'https://services.trimbleplatform.com/licenses/v2',
  featureFlagURI: 'https://services.trimbleplatform.com/featureflags',

  estimateURI: 'https://euservices.trimbleplatform.com/estimates/estimate',
  consumerURI: 'https://euservices.trimbleplatform.com/estimates/consumer',
  picklistURI: 'https://euservices.trimbleplatform.com/estimates/picklist',
  systemURI: 'https://euservices.trimbleplatform.com/estimates/system',
  takeoffV2_URI: 'https://euservices.trimbleplatform.com/takeoffs/V2',
  summaryV2_URI: 'https://euservices.trimbleplatform.com/takeoffs/V2/summary',

  closeoutURI: 'https://euservices.trimbleplatform.com/closeouts',
  drawingsURI: 'https://euservices.trimbleplatform.com/drawings',
  drawingScalesURI: 'https://euservices.trimbleplatform.com/canvasutilities',
  drawingConvertURI: 'https://euservices.trimbleplatform.com/conversions',

  pricingUpdateURI: 'https://euservices.trimbleplatform.com/priceupdates',
  mcaaWebLemURI: 'https://euservices.trimbleplatform.com/mcaaweblems',
  scheduleItemsURI: 'https://euservices.trimbleplatform.com/estimates/scheduleitem',
  socketsURI: 'wss://euservices.trimbleplatform.com/sockets/ws',
  itemManagerURI: 'https://euservices.trimbleplatform.com/inventories/folder',
  termsURI: 'https://euservices.trimbleplatform.com/termsofservices',

  luckinsURI: 'https://euservices.trimbleplatform.com/luckinsservice',
  luckinsURIv2: 'https://euservices.trimbleplatform.com/luckinsservice/v2',
  ipServiceURI: 'https://api.ipify.org?format=json',
  companySettingsURI: 'https://euservices.trimbleplatform.com/companysettings',
  applicationSettingsURI: 'https://euservices.trimbleplatform.com/applicationsettings',
  contractManagementAppURI: 'https://contractmanagement.trimble.com',
  contractManagementURI: 'https://cmeuservices.trimbleplatform.com/jasper/legacy/estimating/api',

  contactsURI: 'https://euservices.trimbleplatform.com/contacts/contacts',

  toolsURI: 'toolsuri-goes-here',
  settingsURI: 'settingsuri-goes-here',
  loggerURI: '',
  topazURI: 'https://topaz-dev.mepdevops.com/v2.0',
  topazDB: 'pocbd',
  honeycombProductSKU: 'HON-LCC-PROD-D',

  productSKUs: [
    <Product>{ sku: 'SUB-TRIMMET-BR-12M', product: 'TRIMMET', type: 'SUBSCRIPTION', regions: ['UK', 'CH'] }
  ],
  trialproductSKUs: [
    <Product>{ sku: 'SOF-TRIMMET-BR-TRIAL', product: 'TRIMMET', type: 'TRIAL', regions: ['UK', 'CH'] }
  ],
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' }
};
