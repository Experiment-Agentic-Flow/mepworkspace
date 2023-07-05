import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { Discriminator, DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { RegionsIndustriesConfig } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { Feature, LicenseType, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  applicationHome: 'assemblies',
  applicationId: 'craft-table',
  applicationSettingsURI: 'https://stg-services.trimbleplatform.ninja/applicationsettings',
  aptrinsicKey: 'AP-DWFABTWVGCBM-2-2',
  assetURI: 'https://stg-services.trimbleplatform.ninja/asset',
  authenticationURI: 'https://stg-services.trimbleplatform.ninja/authentications/v3',
  authorizationURI: 'https://stg-services.trimbleplatform.ninja/authorizations',
  clientIdQ: '&client_id=',
  consumerKey: '90c049cb-d65c-4cd0-b08f-8ebe9eb9d9b9',
  featureFlagURI: 'https://stg-services.trimbleplatform.ninja/featureflags',
  licenseFeatures: [<Feature>{ coreFeature: 'FEA-MEP-CRAFTTABLE', licenseType: LicenseType.EmsNamed }],
  licenseURI: 'https://stg-services.trimbleplatform.ninja/licenses/v3',
  licenseURIv4: 'https://stg-services.trimbleplatform.ninja/licenses/v4',
  loggerURI: '',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  logRocketKey: 'nrtgow/crafttablestg',
  productId: '7bb35220-3e73-4762-a406-a80db6f2c543',
  production: true,
  redirectUrl: 'https://stg-ctui.trimbleplatform.ninja/login',
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' },
  regionsIndustriesConfig: <RegionsIndustriesConfig>{
    regionsIndustries: [
      { region: Discriminator.US, industries: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical] },
      { region: Discriminator.CA, industries: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical] },
      { region: Discriminator.UK, industries: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical] },
    ],
  },
  showToasts: true,
  termsCommonTag: 'MEP-COMMON',
  termsURI: 'https://stg-services.trimbleplatform.ninja/termsofservices',
  tpassUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep_workbench_stg&response_type=code&redirect_uri=',
  type: 'stg',
  topazURI: 'https://stg-topaz.mepdevelopment.net/consumer/v3',
  topazDiscoveryURI: 'https://cloud.stage.api.trimblecloud.com/topaz',
  features: {
    showBreadcrumbs: false,
    useLicenseV4: LicenseV4Using.On
  }
};
