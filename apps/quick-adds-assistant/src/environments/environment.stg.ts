import { IEnvironment } from './ienvironment';
import { Feature, LicenseType, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

export const environment: IEnvironment = {
  applicationHome: 'projects',
  applicationId: 'quick-adds-assistant',
  applicationName: 'QuickAddsAssistant',
  aptrinsicKey: 'AP-BG5ZNKRFUZHX-2-2',
  clientIdQ: '&client_id=',
  consumerKey: '2de9f0f5-0a78-4724-b5bf-b92a5ba9d3c5',
  featureFlagURI: 'https://stg-services.trimbleplatform.ninja/featureflags',
  licenseFeatures: [<Feature>{ coreFeature: 'FEA-MEP-3D-FERG-C-SU', licenseType: LicenseType.EmsNamed }],
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  productId: '58fa4534-8938-47e1-a877-35e0a2c9d436',
  production: false,
  redirectUrl: 'https://stg-quick-adds-assistant.mepdevelopment.net/login',
  region: 'NA',
  termsCommonTag: 'MEP-COMMON',
  tpaasUrl: 'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep_quick-adds-assistant_stg&response_type=code&redirect_uri=',
  type: 'stg',
  features: {
    showBreadcrumbs: false,
    useLicenseV4: LicenseV4Using.Off,
    isProjectAddressVisible: true,
    showDistributorStock: true,
    showCurrencySymbol: true,
    showRelationsAdditionalColumns: true,
  },
};
