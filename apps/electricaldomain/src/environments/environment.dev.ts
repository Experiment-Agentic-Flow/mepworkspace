import { IEnvironment } from './ienvironment';
export const environment: IEnvironment = {
  production: false,
  supplyLogic_URI: 'https://cloud.dev.api.trimblecloud.com/designersuite/ed-supplylogic/1.0',
  viewProject_URI: 'https://cloud.dev.api.trimblecloud.com/designersuite/ed-projectview/1.0/api',
  createEvent_URI: 'https://cloud.dev.api.trimblecloud.com/designersuite/ed-createevents/1.0/api',
  cableLogic_URI: 'https://cloud.dev.api.trimblecloud.com/designersuite/ed-conductorlogic/1.0',
  loadLogic_URI: 'https://cloud.dev.api.trimblecloud.com/designersuite/ed-loadlogic/1.0',
  distributionboardLogic_URI: 'https://cloud.dev.api.trimblecloud.com/designersuite/ed-boardlogic/1.0',
  protectivedeviceLogic_URI: 'https://cloud.dev.api.trimblecloud.com/designersuite/ed-protectivedevicelogic/1.0/',
  
  authenticationURI: 'https://dev-services.trimbleplatform.ninja/authentications/v3',
  authorizationURI: 'https://dev-services.trimbleplatform.ninja/authorizations',
  clientIdQ: '&client_id=',
  consumerKey: 'b3a8567b-bbda-40a0-b0b5-35714396214c',
  productId: "d25ecf00-c76a-4ccd-9493-f65293218845",
  redirectUrl: "https://dev-electricaldomainui.mepdevelopment.net/login",
  tpaasUrl: 'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20Shared-Projects-Desktop-UI-preprod&response_type=code&redirect_uri=',
};