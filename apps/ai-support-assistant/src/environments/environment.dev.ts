import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  production: false,
  type: 'dev',
  region: 'NA',
  clientIdQ: '&client_id=',
  consumerKey: '3d3e3ae6-cc48-4949-ae23-1f6b3d89658c',
  productId: '3d3e3ae6-cc48-4949-ae23-1f6b3d89658c',
  redirectUrl: 'https://dev-ai-support-assistant-app.mepdevelopment.net/login',
  tpaasUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=openid%20ai-support-assistant-app&response_type=code&redirect_uri=',
  cmsAuthUrl: 'https://dev-services.trimbleplatform.ninja/cmsauthtokens',
  agentName: '',
};
