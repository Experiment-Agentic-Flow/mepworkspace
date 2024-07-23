import { LicenseType, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

import { IEnvironment } from './ienvironment';
import { LocalesRecord } from '@hcworkspace/shared/application-settings/model';

export const environment: IEnvironment = {
  applicationHome: 'projects',
  applicationId: 'supplier-xchange',
  applicationName: 'SupplierXchange',
  aptrinsicKey: 'AP-HULTHRGJRD8X-2',
  clientIdQ: '&client_id=',
  connectLicensesURI: 'https://app.connect.trimble.com/tc/api/2.0',
  connectURI: 'https://app21.connect.trimble.com/tc/api/2.0',
  consumerKey: '',
  extendedProjectsURI: 'https://eu1.api.trimble.com/estimation-mep/extendedprojects/v1',
  featureFlagURI: 'https://services.trimbleplatform.com/featureflags',
  jobContentUrl: 'https://cloud.api.trimble.com/estimation-mep/fileuploads/v1',
  modelItemUrl: 'https://cloud.api.trimble.com/supplychain/modellineitem/v1',
  licenseFeatures: [{ coreFeature: 'FEA-MEP-CORE', licenseType: LicenseType.EmsNamed }],
  licenseURI: 'https://services.trimbleplatform.com/licenses/v3',
  licenseURIv4: 'https://services.trimbleplatform.com/licenses/v4',
  loggerURI: '',
  logoutUrl: 'https://id.trimble.com/oauth/logout',
  logRocketKey: 'nrtgow/supplier-xchange',
  productId: '',
  production: true,
  redirectUrl: '',
  region: 'EU',
  // eslint-disable-next-line @typescript-eslint/naming-convention
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB' },
  showToasts: false,
  termsCommonTag: 'MEP-COMMON',
  tpaasUrl: '',
  type: 'prod',
  mantaEmailServiceURI: 'https://services.trimbleplatform.com/emails',
  requestSupplierFromAddress: 'noreply@trimble.com',
  requestSupplierFromName: 'Trade Service',
  requestSupplierToAddress: 'tod_moore@trimble.com',
  requestSupplierToName: 'Tod Moore',
  features: {
    showBreadcrumbs: false,
    useLicenseV4: LicenseV4Using.Off,
    isProjectAddressVisible: true,
    showDistributorStock: true,
    showCurrencySymbol: true,
    showRelationsAdditionalColumns: true,
  },
};
