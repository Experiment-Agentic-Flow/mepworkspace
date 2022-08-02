export interface TwinePersistConfig {
  env: string;
  production: boolean;
  tpassUrl: string;
  redirectUrl: string;
  clientIdQ: string;
  consumerKey: string;
  productId: string;
  logoutUrl: string;
  logoutRedirectUrl: string;
  authenticationURI: string;
  refreshAuthenticationURI:string;
  licenseURI: string;
  coreFeature: string;
  licenseType: string;
  featureFlagURI: string;
  takeoffV2_URI: string;
  useTakeoffV2: boolean;
  logRocketProjectId: string;
  applicationSettingsURI: string;
  showAptrinsic: boolean;
  setIdleTimeoutMinutes:number;
}
