import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { Feature, LicenseType } from '@hcworkspace/shared/platform/mep-license/model';
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  applicationHome: 'assemblies',
  applicationId: 'craft-table',
  applicationSettingsURI: 'https://euservices.trimbleplatform.com/applicationsettings',
  aptrinsicKey: '',
  assetURI: 'https://euservices.trimbleplatform.com/asset',
  authenticationURI: '',
  authorizationURI: '',
  clientIdQ: '',
  consumerKey: '',
  featureFlagURI: 'https://services.trimbleplatform.com/featureflags',
  licenseFeatures: [<Feature>{ coreFeature: 'FEA-MEP-CORE', licenseType: LicenseType.EmsNamed }],
  licenseURI: '',
  loggerURI: '',
  logoutUrl: '',
  logRocketKey: '',
  productId: '',
  production: true,
  redirectUrl: '',
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' },
  showToasts: true,
  termsCommonTag: 'MEP-COMMON',
  termsURI: 'https://services.trimbleplatform.com/termsofservices',
  tpassUrl: '',
  type: 'prod',
  topazURI: 'https://prod-topaz.trimbleplatform.net/consumer/v3',
  topazDiscoveryURI: 'https://cloud.api.trimble.com/topaz/discovery/v3',
};
