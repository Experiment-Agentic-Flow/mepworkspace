import { LicenseType, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  applicationHome: 'content',
  applicationId: 'construction-content-portal',
  applicationName: 'Construction Content Portal',
  applicationSettingsURI: 'https://stg-services.trimbleplatform.ninja/applicationsettings',
  aptrinsicKey: 'AP-HULTHRGJRD8X-2-2',
  authenticationURI: 'https://stg-services.trimbleplatform.ninja/authentications/v3',
  authorizationURI: 'https://stg-services.trimbleplatform.ninja/authorizations',
  clientIdQ: '&client_id=',
  connectLicensesURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  connectURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  consumerKey: 'c8724c5b-7ef6-455d-89d7-24d5a4c005ff',
  featureFlagURI: 'https://stg-services.trimbleplatform.ninja/featureflags',
  features: {
    useLicenseV4: LicenseV4Using.Off
  },
  licenseFeatures: [{ coreFeature: 'FEA-MEP-CORE', licenseType: LicenseType.EmsNamed }],
  licenseURI: 'https://stg-services.trimbleplatform.ninja/licenses/v3',
  licenseURIv4: 'https://stg-services.trimbleplatform.ninja/licenses/v4',
  loggerURI: '',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  logRocketKey: '',
  productId: 'a9fdbe00-eb2e-4129-b10f-ad2eb1eec063',
  production: false,
  redirectUrl: 'https://stg-ccui.mepdevelopment.net/login',
  regionLocales: { US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' },
  showToasts: false,
  termsCommonTag: 'MEP-COMMON',
  termsURI: 'https://stg-services.trimbleplatform.ninja/termsofservices',
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep_cxui_stg&response_type=code&redirect_uri=',
  type: 'stg',
  mantaEmailServiceURI: 'https://stg-services.trimbleplatform.ninja/emails',
  features: {
   showBreadcrumbs: false,
 }
};
