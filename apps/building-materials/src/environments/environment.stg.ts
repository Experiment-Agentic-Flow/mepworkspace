import { IEnvironment } from './ienvironment';
import { LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

export const environment: IEnvironment = {
  applicationHome: 'projects',
  applicationId: 'building-materials',
  applicationName: 'BuildingMaterials',
  aptrinsicKey: '',
  clientIdQ: '&client_id=',
  consumerKey: 'd2913792-c32f-44f7-bc01-ba0763d90dbd',
  featureFlagURI: 'https://stg-services.trimbleplatform.ninja/featureflags',
  licenseFeatures: [null],
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  productId: '7b79d733-ebf3-40b2-9f92-7ae0b4e75a4c',
  production: false,
  redirectUrl: 'https://stg-trimble-building-materials.mepdevelopment.net/login',
  region: 'NA',
  termsCommonTag: 'MEP-COMMON',
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20agents%20mep_buildingmaterials_stg%20Building-Materials-Sourcing&response_type=code&redirect_uri=',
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
