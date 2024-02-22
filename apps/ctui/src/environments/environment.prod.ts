import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { Discriminator, DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { Feature, LicenseType, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

import { IEnvironment } from './ienvironment';
import { RegionIndustries } from '@hcworkspace/shared/estimating/utilities/regions-industries';

export const environment: IEnvironment = {
  applicationHome: 'assemblies',
  applicationId: 'craft-table',
  applicationSettingsURI: 'https://services.trimbleplatform.com/applicationsettings',
  aptrinsicKey: 'AP-DWFABTWVGCBM-2',
  assetURI: 'https://services.trimbleplatform.com/asset',
  assemblyURI: 'https://services.trimbleplatform.com/assemblyservices',
  authenticationURI: 'https://services.trimbleplatform.com/authentications/v3',
  authorizationURI: 'https://services.trimbleplatform.com/authorizations',
  clientIdQ: '&client_id=',
  consumerKey: 'c3dab496-1143-436d-b26e-3fbbaa8561e1',
  featureFlagURI: 'https://services.trimbleplatform.com/featureflags',
  licenseFeatures: [<Feature>{ coreFeature: 'FEA-MEP-CRAFTTABLE', licenseType: LicenseType.EmsNamed }],
  licenseURI: 'https://services.trimbleplatform.com/licenses/v3',
  licenseURIv4: 'https://services.trimbleplatform.com/licenses/v4',
  loggerURI: '',
  logoutUrl: 'https://id.trimble.com/oauth/logout',
  logRocketKey: 'nrtgow/crafttableprod',
  productId: 'ab0cbbb3-7c4f-49ef-9734-68391444bc1f',
  production: true,
  redirectUrl: 'https://workbench-na.trimble.com/login',
  region: 'NA',
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB' },
  regionsIndustries: <RegionIndustries[]>[
    { region: Discriminator.US, industries: [DiscriminatorIndustry.Electrical] },
    { region: Discriminator.CA, industries: [DiscriminatorIndustry.Electrical] },
  ],
  showToasts: true,
  termsCommonTag: 'MEP-COMMON',
  tpassUrl: 'https://id.trimble.com/oauth/authorize?scope=openid%20mep_workbench_prod&response_type=code&redirect_uri=',
  type: 'prod',
  topazURI: 'https://prod-topaz.trimbleplatform.net/consumer/v3',
  topazDiscoveryURI: 'https://cloud.api.trimble.com/topaz',
  features: {
    showBreadcrumbs: false,
    useLicenseV4: LicenseV4Using.On,
  },
};
