import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  production: true,
  type: 'prod',
  applicationId: 'construction-xchange',
  tpaasUrl: '',
  redirectUrl: '',
  clientIdQ: '',
  consumerKey: '',
  authenticationURI: '',
  authorizationURI: '',
  productId: '',
  logoutUrl: '',
  licenseURI: '',
  loggerURI: '',
  showToasts: true,
  applicationSettingsURI: 'https://services.trimbleplatform.com/applicationsettings',
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' },
  featureFlagURI: 'https://services.trimbleplatform.com/featureflags',
  applicationHome: 'projects',
  aptrinsicKey: 'AP-X1AUUBWKZXTL-2',
  termsURI: 'https://services.trimbleplatform.com/termsofservices',
  distributorManagementURI: 'http://prod-topaz.mepdevelopment.net/distributors',
  logRocketKey: 'nrtgow/construction-xchange',
  connectURI: 'https://app21.connect.trimble.com/tc/api/2.0',
  connectLicensesURI: 'https://app.connect.trimble.com/tc/api/2.0',
};
