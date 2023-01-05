import { LicenseType } from '@hcworkspace/shared/platform/mep-license/model';

import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  applicationHome: 'content',
  applicationId: 'construction-content-portal',
  applicationName: 'Construction Content Portal',
  applicationSettingsURI: 'https://services.trimbleplatform.com/applicationsettings',
  aptrinsicKey: 'AP-HULTHRGJRD8X-2',
  authenticationURI: 'https://services.trimbleplatform.com/authentications/v3',
  authorizationURI: 'https://services.trimbleplatform.com/authorizations',
  clientIdQ: '&client_id=',
  connectLicensesURI: 'https://app.connect.trimble.com/tc/api/2.0',
  connectURI: 'https://app21.connect.trimble.com/tc/api/2.0',
  consumerKey: 'f6995a2e-1804-4498-a435-67e368fd132b',
  featureFlagURI: 'https://services.trimbleplatform.com/featureflags',
  licenseFeatures: [{ coreFeature: 'FEA-MEP-CORE', licenseType: LicenseType.EmsNamed }],
  licenseURI: 'https://services.trimbleplatform.com/licenses/v3',
  loggerURI: '',
  logoutUrl: 'https://id.trimble.com/oauth/logout',
  logRocketKey: '',
  productId: '034e1eb1-10c4-455a-a2fc-ed5fb532c84e',
  production: true,
  redirectUrl: 'https://constructioncontent.trimble.com/login',
  // eslint-disable-next-line @typescript-eslint/naming-convention
  regionLocales: { US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' },
  showToasts: false,
  termsCommonTag: 'MEP-COMMON',
  termsURI: 'https://services.trimbleplatform.com/termsofservices',
  tpaasUrl: 'https://id.trimble.com/oauth/authorize?scope=openid%20mep_construction-content_prod&response_type=code&redirect_uri=',
  type: 'prod',
  mantaEmailServiceURI: 'https://services.trimbleplatform.com/emails',
};
