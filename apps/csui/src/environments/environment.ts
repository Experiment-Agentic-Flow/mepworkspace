import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { Feature, LicenseType, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  // TODO - TODOs apply to all environments
  ampURI: 'https://ecom-stg.trimblepaas.com/account',
  applicationHome: '',
  applicationId: 'csui',
  applicationSettingsURI: 'https://dev-services.trimbleplatform.ninja/applicationsettings',
  aptrinsicKey: '', //TODO - gainsight
  authenticationURI: 'https://dev-services.trimbleplatform.ninja/authentications/v3',
  authorizationURI: 'https://dev-services.trimbleplatform.ninja/authorizations',
  clientIdQ: '&client_id=',
  connectURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  connectLicensesURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  profilesURI:'https://cloud.stage.api.trimblecloud.com/tcloud-profiles-stage/1.0/profiles',
  extendedProjectsURI: 'https://cloud.stage.api.trimblecloud.com/estimation-mep/extendedprojects/v1',
  consumerKey: 'b020abc0-4d73-497c-bad5-9324dbe4e508',
  hvacShopDCSURI: 'https://cloud.stage.api.trimblecloud.com/construction-hvac/shop-dcs/v1',
   // 'https://localhost:49652/shop-dcs',
  featureFlagURI: 'https://dev-services.trimbleplatform.ninja/featureflags',
  licenseFeatures: [<Feature>{ coreFeature: 'FEA-MEP-CORE', licenseType: LicenseType.EmsNamed }], // TODO - what is the correct core feature(s)
  licenseURI: 'https://dev-services.trimbleplatform.ninja/licenses/v3',
  licenseURIv4: '',
  loggerURI: '', //TODO - not set in other places as well, what's the purpose?
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  logRocketKey: 'nrtgow/csui',  // TODO - to be tested
  productId: '54293f71-d243-4087-bce4-d12196da027f',
  production: false,
  redirectUrl: 'http://localhost:4200/login',
  regionLocales:  <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' },
  showToasts: false,
  termsCommonTag: 'MEP-COMMON', // TODO - copied from SXUI, is this the same?
  termsURI: 'https://dev-services.trimbleplatform.ninja/termsofservices',
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20Construction-Specifications-UI-preprod&response_type=code&redirect_uri=',
  type: 'dev',
   mantaEmailServiceURI: 'https://dev-services.trimbleplatform.ninja/emails',
   features: {
    showBreadcrumbs: false,
    useLicenseV4: LicenseV4Using.Off,
    isProjectAddressVisible: false,
  },
};
