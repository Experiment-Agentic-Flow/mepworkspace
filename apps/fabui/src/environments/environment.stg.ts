import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  production: false,
  tpaasUrl: 'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20agents%20corsa-ui&response_type=code&redirect_uri=',
  redirectUrl: 'https://stg-fabui.mepdevelopment.net/login',
  clientIdQ: '&client_id=',
  consumerKey: '4182810f-c7ba-454e-ac27-2af308d17d77',
  productId: 'ce730b65-9ae4-4762-be2e-b0018e908898',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  type: 'stg',
  region: 'NA',
  featureFlagURI: 'https://stg-services.trimbleplatform.ninja/featureflags',
  connectURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  connectLicensesURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  fab3dRemoteEntry: 'https://dev-fabshop3d.mepdevelopment.net/mf-manifest.json',
  agenticPlatformAgentId: 'b2254a00-4375-41e7-ae13-a0ca29f58cdb',
  agenticPlatformEnvironment: 'stage',
  agenticPlatformEnableLocalUiTools: false,
};
