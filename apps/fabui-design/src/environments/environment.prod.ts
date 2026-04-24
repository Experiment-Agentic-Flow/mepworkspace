import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  production: true,
  tpaasUrl: 'https://id.trimblecloud.com/oauth/authorize?scope=openid%20corsa-ui&response_type=code&redirect_uri=',
  redirectUrl: 'https://fabui-design.trimbleplatform.net/login',
  clientIdQ: '&client_id=',
  consumerKey: '3c6e6142-528b-42c4-ab1c-8f7dea5d8d37',
  productId: '6b2aa02c-612e-4606-821f-803c139f10e0',
  logoutUrl: 'https://id.trimblecloud.com/oauth/logout',
  type: 'prod',
  region: 'NA',
  featureFlagURI: 'https://services.trimbleplatform.com/featureflags',
  connectURI: 'https://app.connect.trimble.com/tc/api/2.0',
  connectLicensesURI: 'https://app.connect.trimble.com/tc/api/2.0',
  corsaURI: 'https://corsaapi.trimbleplatform.net/corsaservice',
};
