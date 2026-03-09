import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  production: false,
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20corsa-ui&response_type=code&redirect_uri=',
  redirectUrl: 'https://dev-fabui-design.mepdevelopment.net/login',
  clientIdQ: '&client_id=',
  consumerKey: '4182810f-c7ba-454e-ac27-2af308d17d77',
  productId: 'e38d7b74-ee0c-4a61-8d3f-b1891d5ff1e1',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  type: 'dev',
  region: 'NA',
  featureFlagURI: 'https://dev-services.trimbleplatform.ninja/featureflags',
  connectURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  connectLicensesURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  corsaURI: 'https://dev-corsaapi.mepdevelopment.net/corsaservice',
  // fab3dViewerRemoteUrl: undefined, -- not deployed yet; set when DevOps provides a URL
};
