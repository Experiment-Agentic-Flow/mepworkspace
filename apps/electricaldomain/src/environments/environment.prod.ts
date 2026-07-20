import { IEnvironment } from './ienvironment';
export const environment: IEnvironment = {
  production: true,
  supplyLogic_URI: 'https://eu1.api.trimble.com/ed-supplylogic/v1',
  viewProject_URI: 'https://eu1.api.trimble.com/ed-coreservice/v1/Views',
  createEvent_URI: 'https://eu1.api.trimble.com/ed-coreservice/v1/ElectricalCalculations',
  cableLogic_URI: 'https://eu1.api.trimble.com/ed-conductorlogic/v1',
  loadLogic_URI: 'https://eu1.api.trimble.com/ed-loadlogic/v1',
  distributionboardLogic_URI: 'https://eu1.api.trimble.com/ed-boardlogic/v1',
  protectivedeviceLogic_URI: 'https://eu1.api.trimble.com/ed-protectivedevicelogic/v1',
  type: 'prod',
  region: 'EU',
  clientIdQ: '&client_id=',
  redirectUrl: 'https://electricaldomainui.trimbleplatform.net/login',
  consumerKey: 'a1e575a9-4c42-4188-8190-fbd0f441fd70',
  productId: '9d58a429-6a60-4d95-8536-d578c966492c',
  tpaasUrl:
    'https://id.trimble.com/oauth/authorize?scope=openid%20MEP-ElectricalDomain-DemoApp%20ElectricalDomain-BoardLogicService%20 ElectricalDomain-ConductorLogicService%20ElectricalDomain-ConnectivityLogicService%20ElectricalDomain-CoreService%20ElectricalDomain-LoadLogicService%20ElectricalDomain-ProtectiveDeviceLogicService%20ElectricalDomain-SupplyLogicService&response_type=code&redirect_uri=',
  aptrinsicKey: 'AP-OMRLF5PGKHOF-2',
};
