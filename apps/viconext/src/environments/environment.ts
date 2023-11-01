import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { Feature, LicenseType, LicenseV4Using } from '@hcworkspace/shared/platform/mep-license/model';
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  production: false,
  productId: 'a21ccc1d-215a-4453-afa8-69a0ddbc3b1b',
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep-workspace-viconext-localhost&response_type=code&redirect_uri=',
  redirectUrl: 'http://localhost:4200/login',
  clientIdQ: '&client_id=',
  consumerKey: '0233b8e3-1271-4d10-ac23-e0e4fd748d25',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  authenticationURI: 'https://dev-services.trimbleplatform.ninja/authentications/v3',
  authorizationURI: 'https://dev-services.trimbleplatform.ninja/authorizations',
  type: 'dev',
  aptrinsicKey: ' ',
  featureFlagURI: 'https://dev-services.trimbleplatform.ninja/featureflags',
  VicoNext_Access: 'VicoNext_Access',
  applicationId: 'VicoNext',
  quantityTakeoffURI: 'https://dev-services.trimbleplatform.ninja/quantitytakeoff',
  applicationSettingsURI: 'https://dev-services.trimbleplatform.ninja/applicationsettings',
  get annotationsURI() {
    return 'https://dev-services.trimbleplatform.ninja/annotations';
    //return 'http://localhost:12485/annotations';
  },
  get annotationsStylesURI() {
    return 'https://dev-services.trimbleplatform.ninja/annotationsstyles';
    //return 'http://localhost:36713/annotationsstyles';
  },
  get licenseURIv3() {
    return 'https://dev-services.trimbleplatform.ninja/licenses/v3';
    // return "http://localhost:5000/licenses/v3";
  },
  get licenseURIv4() {
    return 'https://dev-services.trimbleplatform.ninja/licenses/v4';
    // return "http://localhost:5000/licenses/v4";
  },
};
