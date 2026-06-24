import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  production: false,
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20corsa-ui&response_type=code&redirect_uri=',
  redirectUrl: 'https://dev-fabui-design.mepdevelopment.net/login',
  clientIdQ: '&client_id=',
  consumerKey: '4182810f-c7ba-454e-ac27-2af308d17d77',
  productId: 'fb237fff-7700-4538-be09-89944aeac9e2',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  type: 'dev',
  region: 'NA',
  featureFlagURI: 'https://dev-services.trimbleplatform.ninja/featureflags',
  connectURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  connectLicensesURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  corsaURI: 'https://dev-corsaapi.mepdevelopment.net/corsaservice',
  localAuthBypass: false,
  fab3dViewerRemoteUrl: 'https://dev-fabshop3d.mepdevelopment.net',
  protoTcProjectMap: {
    'PROJ-001': { projectId: 'yo3lngPShY4', fileId: 'rsMneTzaHKY' },
    'PROJ-006': { projectId: 'fw1diuMv6YY', fileId: 'tqMrP5EYq4w' },
  },
};
