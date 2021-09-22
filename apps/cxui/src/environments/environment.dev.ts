import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  production: false,
  tpassUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep_hcui_dev&response_type=code&redirect_uri=',
  redirectUrl: 'https://dev-cxui.trimbleplatform.ninja/login',
  clientIdQ: '7110a809-a1e0-438e-84d8-e81ff61bbbe9',
  consumerKey: '5b0daeac78c04f049966f3c3a68ce763',
  authenticationURI: 'https://dev-services.trimbleplatform.ninja/authentications/v3',
  authorizationURI: 'https://dev-services.trimbleplatform.ninja/authorizations',
  productId: '45b59d64-4284-48f5-9e74-5004e5c4da1e',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  licenseURI: 'https://stg-services.trimbleplatform.ninja/licenses/v3',
};
