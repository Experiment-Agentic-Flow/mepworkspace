import { IEnvironment } from './ienvironment';
import { LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

export const environment: IEnvironment = {
  applicationHome: 'projects',
  applicationId: 'building-materials-publications',
  applicationName: 'BuildingMaterialsPublications',
  aptrinsicKey: '',
  clientIdQ: '&client_id=',
  consumerKey: '27442286-51c1-4aba-9f4d-1640832c6ef3',
  featureFlagURI: 'https://stg-services.trimbleplatform.ninja/featureflags',
  licenseFeatures: [null],
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  productId: '77d6507e-518e-49ed-8154-8c5a58e53208',
  production: false,
  redirectUrl: 'https://stg-trimble-building-materials-publications.mepdevelopment.net/login',
  region: 'NA',
  termsCommonTag: 'MEP-COMMON',
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20agents%20mep_buildingmaterialspublications_stg%20Building-Materials-Publications-staging&response_type=code&redirect_uri=',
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
