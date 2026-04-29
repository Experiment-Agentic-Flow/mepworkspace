import { IEnvironment } from './ienvironment';
import { LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

export const environment: IEnvironment = {
  applicationHome: 'projects',
  applicationId: 'building-materials-publications',
  applicationName: 'BuildingMaterialsPublications',
  aptrinsicKey: '',
  clientIdQ: '&client_id=',
  consumerKey: 'bf7536c0-4bf2-464f-b088-57730288fa23',
  featureFlagURI: 'https://dev-services.trimbleplatform.ninja/featureflags',
  licenseFeatures: [null],
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  productId: '3ba7ead0-1d21-46c0-8c52-cc3090ea69d1',
  production: false,
  redirectUrl: 'http://localhost:4200/login',
  region: 'NA',
  termsCommonTag: 'MEP-COMMON',
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20agents%20mep_buildingmaterialspublications_local%20Building-Materials-Publications-development&response_type=code&redirect_uri=',
  type: 'dev',
  features: {
    showBreadcrumbs: false,
    useLicenseV4: LicenseV4Using.Off,
    isProjectAddressVisible: true,
    showDistributorStock: true,
    showCurrencySymbol: true,
    showRelationsAdditionalColumns: true,
  },
};
