import { IEnvironment } from "./ienvironment";

// TEMPORARY: These values are copied from hcui for development/testing only.
// When fabui is registered as its own OpenID application, update these values accordingly.
export const environment: IEnvironment = {
  production: false,
  tpaasUrl: 'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep_hcui_local&response_type=code&redirect_uri=',
  redirectUrl: 'http://localhost:4200/login',
  clientIdQ: '&client_id=',
  // TEMPORARY: The following values are copied from hcui for development/testing only.
  // When fabui is registered as its own OpenID application, update these values accordingly.
  consumerKey: '29a1e17f-dd66-40f4-84fe-0cd4b9aed1ab',
  productId: '3a7124ae-532e-4403-b9be-4943c90ffce5',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  type: 'dev',
  region: 'NA',
  featureFlagURI: 'https://dev-services.trimbleplatform.ninja/featureflags',
};
