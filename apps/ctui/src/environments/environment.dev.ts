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
  consumerKey: '3ae742e9-e7b3-4120-97aa-ddbb88c729d2',
  licenseFeatures: [<Feature>{ coreFeature: 'FEA-MEP-CRAFTTABLE', licenseType: LicenseType.EmsNamed }],
  featureFlagURI: 'https://dev-services.trimbleplatform.ninja/featureflags',
  licenseURI: 'https://dev-services.trimbleplatform.ninja/licenses/v3',
  licenseURIv4: 'https://dev-services.trimbleplatform.ninja/licenses/v4',
  loggerURI: '',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  logRocketKey: 'nrtgow/crafttabledev',
  productId: '4c1eecf2-ea9a-4e34-8df0-cd6a03f4ec01',
  production: false,
  redirectUrl: 'https://dev-ctui.trimbleplatform.ninja/login',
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
  termsURI: 'https://dev-services.trimbleplatform.ninja/termsofservices',
  tpassUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep_workbench_dev&response_type=code&redirect_uri=',
  type: 'dev',
  topazURI: 'https://stg-topaz.mepdevelopment.net/consumer/v3',
  topazDiscoveryURI: 'https://cloud.stage.api.trimblecloud.com/topaz',
  features: {
    showBreadcrumbs: false,
    useLicenseV4: LicenseV4Using.On
  }
};
