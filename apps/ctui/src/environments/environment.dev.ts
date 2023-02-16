import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { Discriminator, DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { RegionsIndustriesConfig } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { Feature, LicenseType, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  applicationHome: 'assemblies',
  applicationId: 'craft-table',
  applicationSettingsURI: 'https://dev-services.trimbleplatform.ninja/applicationsettings',
  aptrinsicKey: 'AP-DWFABTWVGCBM-2',
  assetURI: 'https://dev-services.trimbleplatform.ninja/asset',
  authenticationURI: 'https://dev-services.trimbleplatform.ninja/authentications/v3',
  authorizationURI: 'https://dev-services.trimbleplatform.ninja/authorizations',
  clientIdQ: '&client_id=',
  consumerKey: 'e7e64ec7-9d98-4532-939f-2c55bb494135',
  licenseFeatures: [<Feature>{ coreFeature: 'FEA-MEP-CRAFTTABLE', licenseType: LicenseType.EmsNamed }],
  featureFlagURI: 'https://dev-services.trimbleplatform.ninja/featureflags',
  licenseURI: 'https://dev-services.trimbleplatform.ninja/licenses/v3',
  licenseURIv4: 'https://dev-services.trimbleplatform.ninja/licenses/v4',
  loggerURI: '',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  logRocketKey: 'nrtgow/crafttabledev',
  productId: 'a71a3d50-658f-4f2c-8a24-096738f38785',
  production: false,
  redirectUrl: 'https://dev-ctui.trimbleplatform.ninja/login',
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' },
  regionsIndustriesConfig: <RegionsIndustriesConfig>{
    regionsIndustries: [
      { region: Discriminator.US, industries: [DiscriminatorIndustry.Electrical] },
      { region: Discriminator.CA, industries: [DiscriminatorIndustry.Electrical] },
      { region: Discriminator.UK, industries: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical] },
    ],
  },
  showToasts: true,
  termsCommonTag: 'MEP-COMMON',
  termsURI: 'https://dev-services.trimbleplatform.ninja/termsofservices',
  tpassUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep_ctui_dev&response_type=code&redirect_uri=',
  type: 'dev',
  topazURI: 'https://stg-topaz.mepdevelopment.net/consumer/v3',
  topazDiscoveryURI: 'https://stg-topaz.mepdevelopment.net/discovery/v3',
  features: {
    showBreadcrumbs: false,
    useLicenseV4: LicenseV4Using.On
  }
};
