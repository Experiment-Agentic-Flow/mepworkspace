import { IEnvironment } from "./ienvironment";

export const environment: IEnvironment = {
  production: true,
  tpaasUrl: 'https://id.trimblecloud.com/oauth/authorize?scope=openid%20corsa-ui&response_type=code&redirect_uri=',
  redirectUrl: 'https://your-production-domain.com/login',
  clientIdQ: '&client_id=',
  consumerKey: 'NEW_CORSA_UI_PROD_CONSUMER_KEY',
  productId: 'NEW_CORSA_UI_PROD_PRODUCT_ID',
  logoutUrl: 'https://id.trimblecloud.com/oauth/logout',
  type: 'prod',
  region: 'NA',
  featureFlagURI: 'https://services.trimbleplatform.com/featureflags',
  connectURI: 'https://app.connect.trimble.com/tc/api/2.0',
  connectLicensesURI: 'https://app.connect.trimble.com/tc/api/2.0',
  corsaURI: 'https://corsaapi.trimbleplatform.net/corsaservice',
  newRelicScriptPath: 'assets/scripts/newRelicProdScript.js',
};
