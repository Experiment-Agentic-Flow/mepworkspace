import { LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  aptrinsicKey: 'AP-N8RV6NKLW8RJ-2-2',
  authenticationURI: 'https://stg-services.trimbleplatform.ninja/authentications/v3',
  authorizationURI: 'https://stg-services.trimbleplatform.ninja/authorizations',
  clientIdQ: '&client_id=',
  connectURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  consumerKey: '112eccbf-0501-43c4-896b-f2a9070d9dc0',
  extendedProjectsURI: 'https://cloud.stage.api.trimblecloud.com/estimation-mep/extendedprojects/v1',
  profilesURI: 'https://cloud.stage.api.trimblecloud.com/tcloud-profiles-stage/1.0/profiles',
  loggerURI: '',
  licenseURIv4: '',
  productId: '5691dc84-3ad8-488c-9dfb-f9c6f868252a',
  featureFlagURI: 'https://stg-services.trimbleplatform.ninja/featureflags',
  licenseFeatures: [null],
  production: false,
  redirectUrl: 'https://stg-shared-projects-desktop-ui.trimbleplatform.ninja/login',
  showToasts: true,
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20Shared-Projects-Desktop-UI-preprod&response_type=code&redirect_uri=',
  type: 'stg',
  features: {
    showBreadcrumbs: false,
    useLicenseV4: LicenseV4Using.Off,
    isProjectAddressVisible: false
  }
};
