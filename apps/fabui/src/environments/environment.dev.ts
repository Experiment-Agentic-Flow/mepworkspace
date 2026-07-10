import { IEnvironment } from "./ienvironment";

export const environment: IEnvironment = {
  production: false,
  tpaasUrl: 'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20agents%20corsa-ui&response_type=code&redirect_uri=',
  redirectUrl: 'https://dev-fabui.mepdevelopment.net/login',
  clientIdQ: '&client_id=',
  consumerKey: '4182810f-c7ba-454e-ac27-2af308d17d77',
  productId: 'e38d7b74-ee0c-4a61-8d3f-b1891d5ff1e1',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  type: 'dev',
  region: 'NA',
  featureFlagURI: 'https://dev-services.trimbleplatform.ninja/featureflags',
  connectURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  connectLicensesURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  fab3dRemoteEntry: 'https://dev-fabshop3d.mepdevelopment.net/mf-manifest.json',
  agenticPlatformAgentId: 'b2254a00-4375-41e7-ae13-a0ca29f58cdb', // TAS stage agent — TAS dev is unstable, stage used for all envs
  agenticPlatformEnvironment: 'stage',
  agenticPlatformEnableLocalUiTools: false,
};
