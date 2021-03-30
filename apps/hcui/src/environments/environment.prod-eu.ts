import { Product, LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  production: true,
  type: "prod",
  showToasts: true,
  tpassUrl: 'https://identity.trimble.com/i/oauth2/authorize?scope=openid&response_type=code&redirect_uri=',
  redirectUrl: 'https://metrics.trimble.com/login',
  clientIdQ: '&client_id=',
  consumerKey: 'usiJoNbIc8_CnT7S98KyIvd5Fska',
  productId: '425c7ca5-3b90-424e-920a-db835b6a2005',
  aptrinsicKey: 'AP-X1AUUBWKZXTL-2',
  productSKUs: [
    <Product>{ sku: 'SUB-TRIMMET-BR-12M', product: 'TRIMMET', type: 'SUBSCRIPTION', regions: ['UK', 'CH'] }
  ],
  trialproductSKUs: [
    <Product>{ sku: 'SOF-TRIMMET-BR-TRIAL', product: 'TRIMMET', type: 'TRIAL', regions: ['UK', 'CH'] }
  ],
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' },

  ampURI: 'https://ecom-prd.trimblepaas.com/account',
  annotationsURI: "https://euservices.trimbleplatform.com/annotations",
  applicationSettingsURI: 'https://euservices.trimbleplatform.com/applicationsettings',
  authenticationURI: 'https://services.trimbleplatform.com/authentications',
  authenticationURIv2: 'https://services.trimbleplatform.com/authentications/v2',
  closeoutURI: 'https://euservices.trimbleplatform.com/closeouts',
  companySettingsURI: 'https://euservices.trimbleplatform.com/companysettings',
  consumerURI: 'https://euservices.trimbleplatform.com/estimates/consumer',
  contactsURI: 'https://euservices.trimbleplatform.com/contacts/contact',
  contractManagementAppURI: 'https://contractmanagement.trimble.com',
  contractManagementURI: 'https://cmeuservices.trimbleplatform.com/jasper/legacy/estimating/api',
  drawingConvertURI: 'https://euservices.trimbleplatform.com/conversions',
  drawingScalesURI: 'https://euservices.trimbleplatform.com/canvasutilities',
  drawingsURI: 'https://euservices.trimbleplatform.com/drawings',
  estimateLineItemURI: "https://euservices.trimbleplatform.com/estimatelineitem",
  estimateURI: 'https://euservices.trimbleplatform.com/estimates/estimate',
  featureFlagURI: 'https://services.trimbleplatform.com/featureflags',
  ipServiceURI: 'https://api.ipify.org?format=json',
  itemManagerFolderURI: 'https://euservices.trimbleplatform.com/inventories/folder',
  itemManagerPartURI: 'https://euservices.trimbleplatform.com/inventories/part',
  licenseURI: 'https://services.trimbleplatform.com/licenses',
  licenseURIv2: 'https://services.trimbleplatform.com/licenses/v2',
  lmpURI: 'https://meplicensing.trimble.com',
  loggerURI: '',
  logoutUrl:
    'https://identity.trimble.com/i/commonauth?commonAuthLogout=true&type=samlsso&sessionDataKey=E294FEF4A64BF7E14940E2964F78E351&commonAuthCallerPath=https%3A%2F%2Fmetrics.trimble.com%3A%2Flogin',
  luckinsURI: 'https://euservices.trimbleplatform.com/luckinsservice',
  luckinsURIv2: 'https://euservices.trimbleplatform.com/luckinsservice/v2',
  mcaaWebLemURI: 'https://euservices.trimbleplatform.com/mcaaweblems',
  organizerURI: 'https://org-api.eu-west-1.connect.trimble.com/v1/',
  picklistURI: 'https://euservices.trimbleplatform.com/estimates/picklist',
  pricingUpdateURI: 'https://euservices.trimbleplatform.com/priceupdates',
  procurementListsURI: "https://euservices.trimbleplatform.com/procurementlistservice/procurementlist",
  purchaseOrderURI: "https://euservices.trimbleplatform.com/purchaseorderservice/purchaseorder",
  scheduleItemsURI: 'https://euservices.trimbleplatform.com/estimates/scheduleitem',
  sitesURI: "https://euservices.trimbleplatform.com/sites/site",
  summaryV2_URI: 'https://euservices.trimbleplatform.com/takeoffs/V2/summary',
  systemURI: 'https://euservices.trimbleplatform.com/estimates/system',
  takeoffV2_URI: 'https://euservices.trimbleplatform.com/takeoffs/V2',
  termsURI: 'https://services.trimbleplatform.com/termsofservices',
  toolsURI: '',
  topazAssemblyURI: "https://prod-topaz.trimbleplatform.net",
  topazURI: "https://prod-topaz.trimbleplatform.net/consumer/v3",
  trimbleEcom:
    'https://ecom-prd.trimblepaas.com/cart/#/buy?sku=SUB-TRIMMET-BR-12M&returnUrl=https%3A%2F%2Fmetrics.trimble.com',
  wbsReferenceDataURI: 'https://euservices.trimbleplatform.com/wbsreferencedata'
};
