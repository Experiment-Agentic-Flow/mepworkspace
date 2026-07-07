import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  production: false,
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20corsa-ui&response_type=code&redirect_uri=',
  redirectUrl: 'http://localhost:4201/login',
  clientIdQ: '&client_id=',
  consumerKey: '4182810f-c7ba-454e-ac27-2af308d17d77',
  productId: '040ebae8-4be1-4661-9482-ef27aa9bf8a2',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout',
  type: 'local',
  region: 'NA',
  featureFlagURI: 'https://dev-services.trimbleplatform.ninja/featureflags',
  connectURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  connectLicensesURI: 'https://app.stage.connect.trimble.com/tc/api/2.0',
  corsaURI: 'https://dev-corsaapi.mepdevelopment.net/corsaservice',
  localAuthBypass: false,
  mockUserName: 'Pieter Borgstrom',
  fab3dViewerRemoteUrl: 'https://dev-fabshop3d.mepdevelopment.net',
  // Staging TC — used for default localhost serve.
  // To test against production Trimble Connect locally, use:
  //   npx nx serve fabui-design --configuration=prod-local
  protoTcProjectMap: {
    'PROJ-001': { projectId: 'yo3lngPShY4', fileId: 'rsMneTzaHKY' },
    'PROJ-006': { projectId: 'fw1diuMv6YY', fileId: 'tqMrP5EYq4w' },
  },
};
