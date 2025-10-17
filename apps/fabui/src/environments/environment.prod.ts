import { IEnvironment } from "./ienvironment";

export const environment: IEnvironment = {
  production: true,
  tpaasUrl: 'https://id.trimblecloud.com/oauth/authorize?scope=openid%20mep_fabui_prod&response_type=code&redirect_uri=',
  redirectUrl: 'https://your-production-domain.com/login',
  clientIdQ: '&client_id=',
  consumerKey: 'YOUR_PROD_CONSUMER_KEY',
  productId: 'YOUR_PROD_PRODUCT_ID',
  logoutUrl: 'https://id.trimblecloud.com/oauth/logout',
  type: 'prod',
  region: 'NA',
  featureFlagURI: 'https://services.trimbleplatform.com/featureflags',
};
