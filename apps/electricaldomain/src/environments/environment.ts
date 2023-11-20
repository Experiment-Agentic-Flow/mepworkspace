import { IEnvironment } from './ienvironment';
export const environment: IEnvironment = {
  production: false,
  supplyLogic_URI: 'https://cloud.dev.api.trimblecloud.com/designersuite/ed-supplylogic/1.0',
  viewProject_URI: 'https://cloud.dev.api.trimblecloud.com/designersuite/ed-projectview/1.0/api',
  createEvent_URI: 'https://cloud.dev.api.trimblecloud.com/designersuite/ed-createevents/1.0/api',
  cableLogic_URI: 'https://cloud.dev.api.trimblecloud.com/designersuite/ed-conductorlogic/1.0',
  loadLogic_URI: 'https://cloud.dev.api.trimblecloud.com/designersuite/ed-loadlogic/1.0',

  authenticationURI: 'https://dev-services.trimbleplatform.ninja/authentications/v3',
  authorizationURI: 'https://dev-services.trimbleplatform.ninja/authorizations',
  clientIdQ: '&client_id=',
  consumerKey: '112eccbf-0501-43c4-896b-f2a9070d9dc0',
  productId: '4ecf2337-31e7-4461-b76e-75030032c312',
  redirectUrl: 'http://localhost:4200/login',
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20Shared-Projects-Desktop-UI-preprod&response_type=code&redirect_uri=',
};