import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

import { environment as prodEnvironment } from './environment.prod';
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  ...prodEnvironment,
  applicationHome: 'all-estimates',
  applicationId: 'mep',
  production: true,
  region: 'NA',
  type: 'prod',
  tpaasUrl: 'https://id.trimble.com/oauth/authorize?scope=openid%20mep_hcui_prod&response_type=code&redirect_uri=',
  redirectUrl: 'http://localhost:4200/login',
  clientIdQ: '&client_id=',
  consumerKey: 'c7cd95a1-05e7-4b16-9019-6c47cc6f87f6',
  productId: '314cfd7d-4691-400d-b143-fc8f766ef8f3',
  aptrinsicKey: 'AP-X1AUUBWKZXTL-2',
  trimbleConnectEnvironment: 'prod',
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB' },
  features: {
    useLicenseV4: LicenseV4Using.Off,
    organizeDrawings: false,
    isProjectAddressVisible: false,
    showDistributorStock: false,
    showCurrencySymbol: false,
    showRelationsAdditionalColumns: false,
  },
  logRocketKey: 'nrtgow/truest',
  termsCommonTag: 'MEP-COMMON',

  ampURI: 'https://ecom-prd.trimblepaas.com/account',
  connectURI: 'https://app.connect.trimble.com/tc/api/2.0',
  connectEcomURI: 'https://ecom.connect.trimble.com/v1/',
  drawingCompareSettings: {
    drawingCompareAutoURI: 'https://cloud.api.trimble.com/manta/drawing-compare-auto/v1.0',
    drawingCompareManualURI: 'https://cloud.api.trimble.com/manta/drawing-compare-manual/v1.0',
    drawingCompareFeatureCount: 5000,
    drawingCompareFeaturePercent: 40,
  },
  featureFlagURI: 'https://services.trimbleplatform.com/featureflags',
  ipServiceURI: 'https://api.ipify.org?format=json',
  lmpURI: 'https://meplicensing.trimble.com',
  logoutUrl: 'https://id.trimble.com/oauth/logout',
  myTrimbleURI: 'https://my.trimble.com',
  myTrimbleProfileUrl: 'https://myprofile.trimble.com',
  trimbleProfileApiUri: 'https://cloud.api.trimble.com/access-management/1.0',
  organizerURI: 'https://org-api.us-east-1.connect.trimble.com/v1/',
  scalesURI: 'https://services.trimbleplatform.com/drawings/scales',
  toolsURI: '',
  topazURI: 'https://prod-topaz.trimbleplatform.net/consumer/v3',
  trimbleEcom:
    'https://ecom-prd.trimblepaas.com/cart/#/buy?sku=SUB-TRUEST-12M&returnUrl=https%3A%2F%2Ftruest.trimble.com',
  viewsURI: 'https://services.trimbleplatform.com/drawings/view',

  mantaEmailServiceURI: 'https://services.trimbleplatform.com/emails',

  requestSupplierFromAddress: 'noreply@trimble.com',
  requestSupplierFromName: 'Trade Service',
  requestSupplierToAddress: 'supplier-pricing-new-distributor-requests-ug@trimble.com',
  requestSupplierToName: 'Supplier Pricing New Distributor Requests UG',
  featureCompanyDetails: true,
};
