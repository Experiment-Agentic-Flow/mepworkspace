import { LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  aptrinsicKey: 'AP-N8RV6NKLW8RJ-2',
  authenticationURI: 'https://services.trimbleplatform.com/authentications/v3',
  authorizationURI: 'https://services.trimbleplatform.com/authorizations',
  clientIdQ: '&client_id=',
  connectURI: 'https://app.connect.trimble.com/tc/api/2.0',
  consumerKey: '4dc5de7a-eaf4-4bdb-939c-81d7d96e279e',
  extendedProjectsURI: 'https://cloud.api.trimble.com/estimation-mep/extendedprojects/v1',
  profilesURI: 'https://cloud.api.trimble.com/access-management/1.0/profiles',
  loggerURI: '',
  licenseURIv4: '',
  productId: 'f2971797-fb80-4d73-af0e-5b151438bd5d',
  featureFlagURI: 'https://services.trimbleplatform.com/featureflags',
  licenseFeatures: [null],
  production: true,
  redirectUrl: "https://shared-projects-desktop-ui.trimbleplatform.com/login",
  showToasts: false,
  tpaasUrl:
    'https://id.trimble.com/oauth/authorize?scope=openid%20Shared-Projects-Desktop-UI&response_type=code&redirect_uri=',
  type: 'prod',
  features: {
    showBreadcrumbs: false,
    useLicenseV4: LicenseV4Using.Off,
    isProjectAddressVisible: false
  }
};
