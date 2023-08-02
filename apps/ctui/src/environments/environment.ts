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
  assetURI: 'https://dev-services.trimbleplatform.ninja/asset', //'https://localhost:19832/asset',
  authenticationURI: 'https://dev-services.trimbleplatform.ninja/authentications/v3',
  authorizationURI: 'https://dev-services.trimbleplatform.ninja/authorizations',
  clientIdQ: '&client_id=',
  consumerKey: 'c324c8de-b791-405d-b33b-d2d85cee4458',
  featureFlagURI: 'https://dev-services.trimbleplatform.ninja/featureflags',
  licenseFeatures: [<Feature>{ coreFeature: 'FEA-MEP-CRAFTTABLE', licenseType: LicenseType.EmsNamed }],
  licenseURI: 'https://dev-services.trimbleplatform.ninja/licenses/v3',
  licenseURIv4: 'https://dev-services.trimbleplatform.ninja/licenses/v4',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  loggerURI: '',
  logRocketKey: 'nrtgow/crafttabledev',
  productId: 'fb745104-af85-4a3c-bfc6-41e4a29ae070',
  production: false,
  redirectUrl: 'http://localhost:4200/login',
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
  termsURI: 'https://dev-services.trimbleplatform.ninja/termsofservices', //'https://localhost:50010/termsofservices';
  tpassUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep_workbench_local&response_type=code&redirect_uri=',
  type: 'dev',
  topazURI: 'https://stg-topaz.mepdevelopment.net/consumer/v3',
  topazDiscoveryURI: 'https://cloud.stage.api.trimblecloud.com/topaz',
  features: {
    showBreadcrumbs: false,
    useLicenseV4: LicenseV4Using.On
  }
};
