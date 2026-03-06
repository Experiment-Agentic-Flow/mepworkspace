import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { LicenseType, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  applicationHome: 'all-estimates',
  applicationId: 'mep',
  production: true,
  region: 'NA',
  type: 'prod',
  tpaasUrl:
    'https://id.trimble.com/oauth/authorize?scope=openid%20mep_hcui_prod%20iam&response_type=code&redirect_uri=',
  redirectUrl: 'https://estimationmep-na.trimble.com/login',
  clientIdQ: '&client_id=',
  consumerKey: 'c7cd95a1-05e7-4b16-9019-6c47cc6f87f6',
  productId: '977d407a-9ddb-4565-afc1-d1d054fe6d83',
  aptrinsicKey: 'AP-X1AUUBWKZXTL-2',
  trimbleConnectEnvironment: 'prod',
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB' },
  features: {
    useLicenseV4: LicenseV4Using.On,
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
  connectLicensesURI: 'https://app.connect.trimble.com/tc/api/2.0',
  connectEcomURI: 'https://ecom.connect.trimble.com/v1/',
  drawingCompareSettings: {
    drawingCompareAutoURI: 'https://cloud.api.trimble.com/manta/drawing-compare-auto/v1.0',
    drawingCompareManualURI: 'https://cloud.api.trimble.com/manta/drawing-compare-manual/v1.0',
    drawingCompareFeatureCount: 5000,
    drawingCompareFeaturePercent: 40,
  },
  featureFlagURI: 'https://services.trimbleplatform.com/featureflags',
  ipServiceURI: 'https://api.ipify.org?format=json',
  licenseFeatures: [{ coreFeature: 'FEA-MEP-CORE', licenseType: LicenseType.EmsNamed }],
  lmpURI: 'https://meplicensing.trimble.com',
  logoutUrl: 'https://id.trimble.com/oauth/logout',
  myTrimbleURI: 'https://my.trimble.com',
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
