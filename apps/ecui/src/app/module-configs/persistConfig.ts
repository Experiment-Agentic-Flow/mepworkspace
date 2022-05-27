import { TwinePersistConfig } from '@hcworkspace/ecui/twine-persist';
import { environment } from '../../environments/environment';

export const persistConfig: TwinePersistConfig = {
  env: environment.env,
  production: environment.production,
  tpassUrl: environment.tpassUrl,
  redirectUrl: environment.redirectUrl,
  clientIdQ: environment.clientIdQ,
  consumerKey: environment.consumerKey,
  authenticationURI: environment.authenticationURI,
  productId: environment.productId,
  logoutUrl: environment.logoutUrl,
  logoutRedirectUrl: environment.logoutRedirectUrl,
  refreshAuthenticationURI: environment.refreshAuthenticationURI,
  licenseURI: environment.licenseURI,
  logRocketProjectId: environment.logRocketProjectId,
  applicationSettingsURI: environment.applicationSettingsURI,
  coreFeature: environment.coreFeature,
  licenseType: environment.licenseType,
  featureFlagURI: environment.featureFlagURI,
  takeoffV2_URI: '',
  useTakeoffV2: false,
  showAptrinsic: environment.showAptrinsic,
  setIdleTimeoutMinutes: environment.setIdleTimeoutMinutes
};
