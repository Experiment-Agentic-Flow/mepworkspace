import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  production: false,
  productId: '35b3b9a7-1b4a-4b6c-95db-5169312f339c',
  tpassUrl: 'https://identity-stg.trimble.com/i/oauth2/authorize?scope=openid&response_type=code&redirect_uri=',
  redirectUrl: 'https://dev-livecountapp.mepdevelopment.com/login',
  clientIdQ: '&client_id=',
  consumerKey: 'bIlKT0T8UPnzj5zYxroDNrmrcUMa',
  logoutUrl:
    'https://identity-stg.trimble.com/i/commonauth?commonAuthLogout=true&type=samlsso&sessionDataKey=E294FEF4A64BF7E14940E2964F78E351&commonAuthCallerPath=https%3A%2F%2Fdev-livecountapp.mepdevelopment.com%2Flogin',
  authenticationURI: 'https://dev-services.trimbleplatform.ninja/authentications',

  productSKUs: [
    // TODO: these are HCUI specific skus
    { sku: 'SUB-TRUEST-12M', product: 'TRUEST', type: 'SUBSCRIPTION', regions: ['US', 'CA'] },
    { sku: 'SUB-TRIMMET-BR-12M', product: 'TRIMMET', type: 'SUBSCRIPTION', regions: ['UK', 'CH'] },
    { sku: 'SUB-TRUEST-EDU', product: 'TRUEST', type: 'SUBSCRIPTION', regions: ['US', 'CA'] },
    { sku: 'SUB-ESTMEP-PRO-D', product: 'TRUEST', type: 'SUBSCRIPTION', regions: ['US', 'CA'] },
    { sku: 'SUB-ACEEST-D', product: 'TRUEST', type: 'SUBSCRIPTION', regions: ['US', 'CA'] },
    { sku: 'SUB-ABEST-D', product: 'TRUEST', type: 'SUBSCRIPTION', regions: ['US', 'CA'] },
    { sku: 'SUB-ESTDEST-D', product: 'TRUEST', type: 'SUBSCRIPTION', regions: ['US', 'CA'] },
    { sku: 'SUB-EST-ALL-D-NFR', product: 'TRUEST', type: 'SUBSCRIPTION', regions: ['US', 'CA'] },
  ],
  trialproductSKUs: [
    // TODO: these are HCUI specific skus; should LC even have a trial?
    { sku: 'SOF-TRUEST-TRIAL', product: 'TRUEST', type: 'TRIAL', regions: ['US', 'CA'] },
    { sku: 'SOF-TRIMMET-BR-TRIAL', product: 'TRIMMET', type: 'TRIAL', regions: ['UK', 'CH'] },
  ],
  licenseURIv2: 'https://dev-services.trimbleplatform.ninja/licenses/v2',
  estimateURI: 'https://dev-services.trimbleplatform.ninja/estimates/estimate',
  drawingsURI: 'https://dev-services.trimbleplatform.ninja/drawings',
  drawingConvertURI: 'https://dev-services.trimbleplatform.ninja/conversions',
  drawingScalesURI: 'https://dev-services.trimbleplatform.ninja/canvasutilities',
  notificationsSettings: {
    notificationsURI: 'https://dev-portal.mepdevelopment.com/notifications',
    notificationsHubName: 'NotificationHub',
  },
};
