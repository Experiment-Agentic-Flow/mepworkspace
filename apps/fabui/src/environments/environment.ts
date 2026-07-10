import { IEnvironment } from "./ienvironment";

export const environment: IEnvironment = {
  production: false,
  tpaasUrl: 'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20agents%20corsa-ui&response_type=code&redirect_uri=',
  redirectUrl: 'http://localhost:4200/login',
  clientIdQ: '&client_id=',
  consumerKey: '4182810f-c7ba-454e-ac27-2af308d17d77',
  productId: '78e421f3-c1c0-4458-a57a-ac8e2e8008b3',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  type: 'dev',
  region: 'NA',
  featureFlagURI: 'https://dev-services.trimbleplatform.ninja/featureflags',
  connectURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  connectLicensesURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  fab3dRemoteEntry: 'https://dev-fabshop3d.mepdevelopment.net/mf-manifest.json',
  agenticPlatformAgentId: 'b2254a00-4375-41e7-ae13-a0ca29f58cdb',
  agenticPlatformEnvironment: 'stage',
  agenticPlatformEnableLocalUiTools: false,
};
