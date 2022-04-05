import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { Feature, LicenseType } from '@hcworkspace/shared/mep-license-v3/model';

import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  applicationHome: 'projects',
  applicationId: 'construction-xchange',
  applicationSettingsURI: 'https://euservices.trimbleplatform.com/applicationsettings',
  aptrinsicKey: 'AP-X1AUUBWKZXTL-2',
  authenticationURI: '',
  authorizationURI: '',
  clientIdQ: '',
  connectLicensesURI: 'https://app.connect.trimble.com/tc/api/2.0',
  connectURI: 'https://app21.connect.trimble.com/tc/api/2.0',
  consumerKey: '',
  contentProcurementManagerURI: 'https://euservices.trimbleplatform.ninja/contentprocurementmanager/bom',
  contentPricingSignalrURI: 'https://euservices.trimbleplatform.com/contentpricingmanager/contentpricingsignalrhub',
  contentProcurementManagerURI: 'https://euservices.trimbleplatform.com/contentprocurementmanager/bom',
  distributorManagementURI: 'https://cloud.dev.api.trimblecloud.com/topaz/distributor-relationship',
  distributorPricingURI: 'https://euservices.trimbleplatform.com/contentpricingmanager/distributorpricing',
  extendedProjectsURI: 'https://euservices.trimbleplatform.ninja/extendedprojects',
  featureFlagURI: 'https://services.trimbleplatform.com/featureflags',
  licenseFeatures: [<Feature>{ coreFeature: 'FEA-MEP-CORE', licenseType: LicenseType.EmsNamed }],
  licenseURI: '',
  loggerURI: '',
  logoutUrl: '',
  logRocketKey: 'nrtgow/construction-xchange',
  productId: '',
  production: true,
  redirectUrl: '',
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' },
  showToasts: true,
  termsCommonTag: 'MEP-COMMON',
  termsURI: 'https://services.trimbleplatform.com/termsofservices',
  tpaasUrl: '',
  type: 'prod',
};
