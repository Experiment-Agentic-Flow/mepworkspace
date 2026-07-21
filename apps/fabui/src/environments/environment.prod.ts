import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  production: true,
  tpaasUrl: 'https://id.trimble.com/oauth/authorize?scope=openid%20agents%20corsa-ui&response_type=code&redirect_uri=',
  redirectUrl: 'https://fabui.trimbleplatform.net/login',
  clientIdQ: '&client_id=',
  consumerKey: '3c6e6142-528b-42c4-ab1c-8f7dea5d8d37',
  productId: 'fdaebf90-bcef-4fbd-ab84-bd9c61121b93',
  logoutUrl: 'https://id.trimble.com/oauth/logout',
  type: 'prod',
  region: 'NA',
  featureFlagURI: 'https://services.trimbleplatform.com/featureflags',
  connectURI: 'https://app.connect.trimble.com/tc/api/2.0',
  connectLicensesURI: 'https://app.connect.trimble.com/tc/api/2.0',
  fab3dRemoteEntry: 'https://dev-fabshop3d.mepdevelopment.net/mf-manifest.json',
  agenticPlatformAgentId: '', // TODO: set prod agent ID from Trimble Agentic Studio
  agenticPlatformEnvironment: 'prod',
  agenticPlatformEnableLocalUiTools: false,
};
