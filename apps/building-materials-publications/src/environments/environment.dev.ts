import { IEnvironment } from './ienvironment';
import { LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

export const environment: IEnvironment = {
  applicationHome: 'projects',
  applicationId: 'building-materials-publications',
  applicationName: 'BuildingMaterialsPublications',
  aptrinsicKey: '',
  clientIdQ: '&client_id=',
  consumerKey: '9b45dd93-829b-4b0e-ac0e-cf3bc8d96dbd',
  featureFlagURI: 'https://dev-services.trimbleplatform.ninja/featureflags',
  licenseFeatures: [null],
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  productId: 'fc3161dc-9d86-4219-8c5f-b3dc25a275c4',
  production: false,
  redirectUrl: 'https://dev-trimble-building-materials-publications.mepdevelopment.net/login',
  region: 'NA',
  termsCommonTag: 'MEP-COMMON',
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20agents%20mep_buildingmaterialspublications_dev%20Building-Materials-Publications-development&response_type=code&redirect_uri=',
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
