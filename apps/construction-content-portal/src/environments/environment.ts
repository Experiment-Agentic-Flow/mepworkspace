import { LicenseType } from '@hcworkspace/shared/platform/mep-license/model';

import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  applicationHome: 'content',
  applicationId: 'construction-content-portal',
  applicationName: 'Construction Content Portal',
  applicationSettingsURI: 'https://dev-services.trimbleplatform.ninja/applicationsettings',
  aptrinsicKey: 'AP-HULTHRGJRD8X-2-4',
  authenticationURI: 'https://dev-services.trimbleplatform.ninja/authentications/v3',
  authorizationURI: 'https://dev-services.trimbleplatform.ninja/authorizations',
  clientIdQ: '&client_id=',
  connectLicensesURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  connectURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  consumerKey: '39ae41e4-03ef-45b0-bf58-367f9f69db1d',
  featureFlagURI: 'https://dev-services.trimbleplatform.ninja/featureflags',
  licenseFeatures: [{ coreFeature: 'FEA-MEP-CORE', licenseType: LicenseType.EmsNamed }],
  licenseURI: 'https://dev-services.trimbleplatform.ninja/licenses/v3',
  loggerURI: '',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  logRocketKey: '',
  productId: '0e02177b-bae3-4303-979b-75eb23dd91d4',
  production: false,
  redirectUrl: 'http://localhost:4200/login',
  // eslint-disable-next-line @typescript-eslint/naming-convention
  regionLocales: { US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' },
  showToasts: false,
  termsCommonTag: 'MEP-COMMON',
  termsURI: 'https://dev-services.trimbleplatform.ninja/termsofservices', //'https://localhost:50010/termsofservices',
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep_cxui_local&response_type=code&redirect_uri=',
  type: 'dev',
  mantaEmailServiceURI: 'https://dev-services.trimbleplatform.ninja/emails'
};
