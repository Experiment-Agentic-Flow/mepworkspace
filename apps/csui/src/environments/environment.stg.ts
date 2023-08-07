import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { Feature, LicenseType, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  ampURI: 'https://ecom-stg.trimblepaas.com/account',
  applicationHome: '',
  applicationId: 'csui',
  applicationSettingsURI: 'https://stg-services.trimbleplatform.ninja/applicationsettings',
  aptrinsicKey: '',
  authenticationURI: 'https://stg-services.trimbleplatform.ninja/authentications/v3',
  authorizationURI: 'https://stg-services.trimbleplatform.ninja/authorizations',
  clientIdQ: '&client_id=',
  connectURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  connectLicensesURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  profilesURI: 'https://cloud.stage.api.trimblecloud.com/tcloud-profiles-stage/1.0/profiles',
  consumerKey: 'b020abc0-4d73-497c-bad5-9324dbe4e508',
  extendedProjectsURI: 'https://cloud.stage.api.trimblecloud.com/estimation-mep/extendedprojects/v1',
  hvacShopDataURI: 'https://cloud.stage.api.trimblecloud.com/construction-hvac/shop-dcs/v1',
  featureFlagURI: 'https://stg-services.trimbleplatform.ninja/featureflags',
  licenseFeatures: [<Feature>{ coreFeature: 'FEA-MEP-CORE', licenseType: LicenseType.EmsNamed }],
  licenseURI: 'https://stg-services.trimbleplatform.ninja/licenses/v3',
  licenseURIv4: '',
  loggerURI: '',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  logRocketKey: 'nrtgow/csui',
  productId: '51d2c61b-5e02-4ed5-8092-927c87bd38b1',
  production: true,
  redirectUrl: 'https://stg-csui.trimbleplatform.ninja/login',
  regionLocales:  <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' },
  showToasts: false,
  termsCommonTag: 'MEP-COMMON',
  termsURI: 'https://stg-services.trimbleplatform.ninja/termsofservices',
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20Construction-Specifications-UI-preprod&response_type=code&redirect_uri=',
  type: 'stg',
  mantaEmailServiceURI: 'https://stg-services.trimbleplatform.ninja/emails',
  features: {
    showBreadcrumbs: false,
    useLicenseV4: LicenseV4Using.Off,
    isProjectAddressVisible: false,
  },
};
