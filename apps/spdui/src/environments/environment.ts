import { LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  aptrinsicKey: 'AP-N8RV6NKLW8RJ-2-3',
  authenticationURI: 'https://dev-services.trimbleplatform.ninja/authentications/v3',
  authorizationURI: 'https://dev-services.trimbleplatform.ninja/authorizations',
  clientIdQ: '&client_id=',
  connectURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  consumerKey: '112eccbf-0501-43c4-896b-f2a9070d9dc0',
  extendedProjectsURI: 'https://cloud.dev.api.trimblecloud.com/estimation-mep/extendedprojects/v1',
  profilesURI: 'https://cloud.stage.api.trimblecloud.com/tcloud-profiles-stage/1.0/profiles',
  loggerURI: '',
  productId: 'e7149d23-0631-42db-9942-fe9cdc25b051',
  featureFlagURI: 'https://dev-services.trimbleplatform.ninja/featureflags',
  licenseFeatures: [null],
  licenseURIv4: '',
  production: false,
  redirectUrl: 'http://localhost:4200/login',
  // eslint-disable-next-line @typescript-eslint/naming-convention
  showToasts: true,
  tpaasUrl: 'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20Shared-Projects-Desktop-UI-preprod&response_type=code&redirect_uri=',
  type: 'dev',
  features: {
    showBreadcrumbs: false,
    useLicenseV4: LicenseV4Using.Off,
    isProjectAddressVisible: false
  }
};
