import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { Feature, LicenseType, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  ampURI: 'https://ecom-prd.trimblepaas.com/account ',
  applicationHome: '',
  applicationId: 'csui',
  applicationSettingsURI: 'https://euservices.trimbleplatform.com/applicationsettings',
  aptrinsicKey: '',
  authenticationURI: 'https://services.trimbleplatform.com/authentications/v3',
  authorizationURI: 'https://services.trimbleplatform.com/authorizations',
  clientIdQ: '&client_id=',
  consumerKey: '4fcfde90-3d97-4ed6-8025-de3449236c45',
  hvacShopDataURI: '',
  featureFlagURI: 'https://services.trimbleplatform.com/featureflags',
  licenseFeatures: [<Feature>{ coreFeature: 'FEA-MEP-CORE', licenseType: LicenseType.EmsNamed }],
  licenseURI: 'https://services.trimbleplatform.com/licenses/v3',
  licenseURIv4: '',
  loggerURI: '',
  logoutUrl: 'https://id.trimble.com/oauth/logout',
  logRocketKey: 'nrtgow/csui',
  productId: '68303ff3-c91e-4688-bad9-caefd472e69f',
  production: true,
  redirectUrl: 'https://csui-eu.trimbleplatform.com/login',
  regionLocales:  <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' },
  showToasts: false,
  termsCommonTag: 'MEP-COMMON',
  termsURI: 'https://services.trimbleplatform.com/termsofservices',
  tpaasUrl: 'https://id.trimble.com/oauth/authorize?scope=openid%20Construction-Specifications-UI-prod&response_type=code&redirect_uri=',
  type: 'prod',
  mantaEmailServiceURI: 'https://services.trimbleplatform.com/emails',
  features: {
    showBreadcrumbs: false,
    useLicenseV4: LicenseV4Using.Off,
    showSiteUnderConstruction: false
  }
};
