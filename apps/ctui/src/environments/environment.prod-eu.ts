import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  applicationHome: 'welcome',
  applicationId: 'craft-table',
  applicationSettingsURI: 'https://euservices.trimbleplatform.com/applicationsettings',
  aptrinsicKey: '',
  authenticationURI: '',
  authorizationURI: '',
  clientIdQ: '',
  consumerKey: '',
  featureFlagURI: 'https://services.trimbleplatform.com/featureflags',
  licenseURI: '',
  loggerURI: '',
  logoutUrl: '',
  productId: '',
  production: true,
  redirectUrl: '',
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' },
  showToasts: true,
  termsURI: 'https://services.trimbleplatform.com/termsofservices',
  tpassUrl: '',
  type: 'prod',
};
