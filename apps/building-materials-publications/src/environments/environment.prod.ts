import { IEnvironment } from './ienvironment';
import { LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';

export const environment: IEnvironment = {
  applicationHome: 'projects',
  applicationId: 'building-materials-publications',
  applicationName: 'BuildingMaterialsPublications',
  aptrinsicKey: '',
  clientIdQ: '&client_id=',
  consumerKey: '',
  featureFlagURI: 'https://services.trimbleplatform.com/featureflags',
  licenseFeatures: [null],
  logoutUrl: 'https://id.trimble.com/oauth/logout',
  productId: '',
  production: true,
  redirectUrl: 'https://trimble-materials-purchasing-agent.trimbleplatform.net/login',
  region: 'NA',
  termsCommonTag: 'MEP-COMMON',
  tpaasUrl: '',
  type: 'prod',
  features: {
    showBreadcrumbs: false,
    useLicenseV4: LicenseV4Using.Off,
    isProjectAddressVisible: true,
    showDistributorStock: true,
    showCurrencySymbol: true,
    showRelationsAdditionalColumns: true,
  },
};
