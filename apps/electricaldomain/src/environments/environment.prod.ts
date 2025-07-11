import { IEnvironment } from './ienvironment';
export const environment: IEnvironment = {
  production: true,
  supplyLogic_URI: 'https://cloud.api.trimble.com/designersuite/ed-supplylogic/1.0',
  viewProject_URI: 'https://cloud.api.trimble.com/designersuite/ed-coreservice/1.0/Views',
  createEvent_URI: 'https://cloud.api.trimble.com/designersuite/ed-coreservice/1.0/ElectricalCalculations',
  cableLogic_URI: 'https://cloud.api.trimble.com/designersuite/ed-conductorlogic/1.0',
  loadLogic_URI: 'https://cloud.api.trimble.com/designersuite/ed-loadlogic/1.0',
  distributionboardLogic_URI: 'https://cloud.api.trimble.com/designersuite/ed-boardlogic/1.0',
  protectivedeviceLogic_URI: 'https://cloud.api.trimble.com/designersuite/ed-protectivedevicelogic/1.0',
  type: 'prod',
  region: 'EU',
  clientIdQ: '&client_id=',
  consumerKey: '77a159b7-1f36-4cae-9141-fe12943b3798',
  productId: "40ad6f79-d6da-4ace-ab74-d2c30bd0c056",
  redirectUrl: "https://electricaldomainui.trimbleplatform.net/login",
  tpaasUrl: 'https://id.trimble.com/oauth/authorize?scope=openid%20DesignSuite_TIDv4_Test01_Prod%20mep-electricaldomain-coreservice%20mep-electricaldomain-conductorlogic%20mep-electricaldomain-boardlogic%20mep-electricaldomain-connectivity%20mep-electricaldomain-loadlogic%20mep-electricaldomain-protectivedevicelogic%20mep-electricaldomain-supplylogic&response_type=code&redirect_uri=',
  aptrinsicKey: 'AP-OMRLF5PGKHOF-2'
};