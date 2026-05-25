import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  production: true,
  tpaasUrl: 'https://id.trimble.com/oauth/authorize?scope=openid%20corsa-ui&response_type=code&redirect_uri=',
  redirectUrl: 'https://fabui-design.trimbleplatform.net/login',
  clientIdQ: '&client_id=',
  consumerKey: '3c6e6142-528b-42c4-ab1c-8f7dea5d8d37',
  productId: '6b2aa02c-612e-4606-821f-803c139f10e0',
  logoutUrl: 'https://id.trimble.com/oauth/logout',
  type: 'prod',
  region: 'NA',
  featureFlagURI: 'https://services.trimbleplatform.com/featureflags',
  connectURI: 'https://app.connect.trimble.com/tc/api/2.0',
  connectLicensesURI: 'https://app.connect.trimble.com/tc/api/2.0',
  corsaURI: 'https://corsaapi.trimbleplatform.net/corsaservice',
  protoTcProjectMap: {
    'PROJ-001': { projectId: 'mhwSyBGKZc4', fileId: '9fVQggOQEVo' },
    'PROJ-006': { projectId: 'L8Si60RW_eE', fileId: 'izcShQJB4xM' },
  },
};
