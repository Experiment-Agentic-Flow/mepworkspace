import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  production: true,
  applicationId:'construction-xchange',
  tpassUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep_cxui_stg&response_type=code&redirect_uri=',
  redirectUrl: 'https://stg-cxui.trimbleplatform.ninja/login',
  clientIdQ: '&client_id=',
  consumerKey: '1aab3b24-be8b-4239-b600-6695993e1d64',
  authenticationURI: 'https://dev-services.trimbleplatform.ninja/authentications/v3',
  authorizationURI: 'https://dev-services.trimbleplatform.ninja/authorizations',
  productId: '95dd6a01-315b-4f64-b915-27222d3a2a24',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  licenseURI: '',
  loggerURI: '',
  showToasts: true,
};
