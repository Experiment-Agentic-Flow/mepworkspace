import { IEnvironment } from './ienvironment';
export const environment: IEnvironment = {
  production: false,
  supplyLogic_URI: 'https://cloud.dev.api.trimblecloud.com/designersuite/ed-supplylogic/1.0',
  viewProject_URI: 'https://cloud.dev.api.trimblecloud.com/designersuite/ed-coreservice/1.0/Views',
  createEvent_URI: 'https://cloud.dev.api.trimblecloud.com/designersuite/ed-coreservice/1.0/ElectricalCalculations',
  cableLogic_URI: 'https://cloud.dev.api.trimblecloud.com/designersuite/ed-conductorlogic/1.0',
  loadLogic_URI: 'https://cloud.dev.api.trimblecloud.com/designersuite/ed-loadlogic/1.0',
  distributionboardLogic_URI: 'https://cloud.dev.api.trimblecloud.com/designersuite/ed-boardlogic/1.0',
  protectivedeviceLogic_URI: 'https://cloud.dev.api.trimblecloud.com/designersuite/ed-protectivedevicelogic/1.0',
  type: 'dev',
  region: 'NA',

  clientIdQ: '&client_id=',
  consumerKey: 'b3a8567b-bbda-40a0-b0b5-35714396214c',
  productId: '2cc96e21-77f5-4667-bd78-8fdfae7497d9',
  redirectUrl: 'http://localhost:4200/login',
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20MEP-ElectricalDomain-DemoApp%20Agentic-N8N-Webhook&response_type=code&redirect_uri=',
  aptrinsicKey: 'AP-OMRLF5PGKHOF-2-3',
};
