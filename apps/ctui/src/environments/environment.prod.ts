import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { Discriminator, DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { RegionsIndustriesConfig } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { Feature, LicenseType, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  applicationHome: 'assemblies',
  applicationId: 'craft-table',
  applicationSettingsURI: 'https://services.trimbleplatform.com/applicationsettings',
  aptrinsicKey: 'AP-DWFABTWVGCBM-2',
  assetURI: 'https://services.trimbleplatform.com/asset',
  authenticationURI: 'https://services.trimbleplatform.com/authentications/v3',
  authorizationURI: 'https://services.trimbleplatform.com/authorizations',
  clientIdQ: '&client_id=',
  consumerKey: 'eee80d2a-c5b8-43d3-8462-2be2e406d5ec',
  featureFlagURI: 'https://services.trimbleplatform.com/featureflags',
  licenseFeatures: [<Feature>{coreFeature:'FEA-MEP-CRAFTTABLE', licenseType: LicenseType.EmsNamed}],
  licenseURI: 'https://services.trimbleplatform.com/licenses/v3',
  licenseURIv4: 'https://services.trimbleplatform.com/licenses/v4',
  loggerURI: '',
  logoutUrl: 'https://id.trimble.com/oauth/logout',
  logRocketKey: 'nrtgow/crafttableprod',
  productId: '830491b8-6a2e-4369-bf25-792e9ab23e95',
  production: true,
  redirectUrl: 'https://workbench-na.trimble.com/login',
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' },
  regionsIndustriesConfig: <RegionsIndustriesConfig>{
    regionsIndustries: [
      { region: Discriminator.US, industries: [DiscriminatorIndustry.Electrical] },
      { region: Discriminator.CA, industries: [DiscriminatorIndustry.Electrical] },
    ],
  },
  showToasts: true,
  termsCommonTag: 'MEP-COMMON',
  termsURI: 'https://services.trimbleplatform.com/termsofservices',
  tpassUrl: 'https://id.trimble.com/oauth/authorize?scope=openid%20mep_ctui_prod&response_type=code&redirect_uri=',
  type: 'prod',
  topazURI: 'https://prod-topaz.trimbleplatform.net/consumer/v3',
  topazDiscoveryURI: 'https://cloud.api.trimble.com/topaz/discovery/v3',
  features: {
    showBreadcrumbs: false,
    useLicenseV4: LicenseV4Using.On
  }
};
