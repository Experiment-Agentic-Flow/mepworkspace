import { IEnvironment } from './ienvironment';
export const environment: IEnvironment = {
  production: false,
  supplyLogic_URI: 'https://cloud.stage.api.trimblecloud.com/designersuite/ed-supplylogic/1.0',
  viewProject_URI: 'https://cloud.stage.api.trimblecloud.com/designersuite/ed-coreservice/1.0/Views',
  createEvent_URI: 'https://cloud.stage.api.trimblecloud.com/designersuite/ed-coreservice/1.0/ElectricalCalculations',
  cableLogic_URI: 'https://cloud.stage.api.trimblecloud.com/designersuite/ed-conductorlogic/1.0',
  loadLogic_URI: 'https://cloud.stage.api.trimblecloud.com/designersuite/ed-loadlogic/1.0',
  distributionboardLogic_URI: 'https://cloud.stage.api.trimblecloud.com/designersuite/ed-boardlogic/1.0',
  protectivedeviceLogic_URI: 'https://cloud.stage.api.trimblecloud.com/designersuite/ed-protectivedevicelogic/1.0',
  type: 'stg',
  region: 'EU',

  clientIdQ: '&client_id=',
  consumerKey: 'b3a8567b-bbda-40a0-b0b5-35714396214c',
  productId: '95ec3c29-f76b-4ee5-81bb-835340359352',
  redirectUrl: 'https://stg-electricaldomainui.mepdevelopment.net/login',
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20DesignSuite_TIDv4_Test01&response_type=code&redirect_uri=',
  aptrinsicKey: 'AP-OMRLF5PGKHOF-2-2',
};
