import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  authenticationURI: 'https://services.trimbleplatform.com/authentications/v3',
  authorizationURI: 'https://services.trimbleplatform.com/authorizations',
  clientIdQ: '&client_id=',
  connectURI: 'https://app21.connect.trimble.com/tc/api/2.0',
  consumerKey: '4dc5de7a-eaf4-4bdb-939c-81d7d96e279e',
  extendedProjectsURI: 'https://euservices.trimbleplatform.com/extendedprojects',
  loggerURI: '',
  productId: 'f2971797-fb80-4d73-af0e-5b151438bd5d',
  production: true,
  redirectUrl: "https://shared-projects-desktop-ui.trimbleplatform.com/login",
  showToasts: false,
  tpaasUrl:
    'https://id.trimblecloud.com/oauth/authorize?scope=openid%20Shared-Projects-Desktop-UI&response_type=code&redirect_uri=',
  type: 'prod'
};
