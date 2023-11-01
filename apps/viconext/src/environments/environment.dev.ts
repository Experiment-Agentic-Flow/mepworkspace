import { LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  production: false,
  productId: '8aac9b66-16bf-401c-8e17-67f3766440a6',
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep-workspace-viconext-dev&response_type=code&redirect_uri=',
  redirectUrl: 'https://dev-viconext.trimbleplatform.ninja/login',
  clientIdQ: '&client_id=',
  consumerKey: 'a5c851f5-24b9-43da-80e1-d24387b5ff67',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  authenticationURI: 'https://dev-services.trimbleplatform.ninja/authentications/v3',
  authorizationURI: 'https://dev-services.trimbleplatform.ninja/authorizations',
  type: 'dev',
  aptrinsicKey: ' ',
  featureFlagURI: 'https://dev-services.trimbleplatform.ninja/featureflags',
  VicoNext_Access: 'VicoNext_Access',
  applicationId: 'VicoNext',
  quantityTakeoffURI: 'https://dev-services.trimbleplatform.ninja/quantitytakeoff',
  annotationsURI: 'https://dev-services.trimbleplatform.ninja/annotations',
  annotationsStylesURI: 'https://dev-services.trimbleplatform.ninja/annotationsstyles',
  licenseURIv3: 'https://dev-services.trimbleplatform.ninja/licenses/v3',
  licenseURIv4: 'https://dev-services.trimbleplatform.ninja/licenses/v4',
  applicationSettingsURI: 'https://dev-services.trimbleplatform.ninja/applicationsettings',
};
