import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  production: true,
  tpassUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20mep_hcui_dev&response_type=code&redirect_uri=',
  redirectUrl: 'https://stg-cxui.trimbleplatform.ninja/login',
  clientIdQ: '1aab3b24-be8b-4239-b600-6695993e1d64',
  consumerKey: 'ef43f18b9f584587aacd3d476716d453',
  authenticationURI: 'https://dev-services.trimbleplatform.ninja/authentications/v3',
  authorizationURI: 'https://dev-services.trimbleplatform.ninja/authorizations',
  productId: '95dd6a01-315b-4f64-b915-27222d3a2a24',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  licenseURI: '',
};
