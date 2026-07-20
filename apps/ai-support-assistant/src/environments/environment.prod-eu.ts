import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  production: true,
  type: 'prod',
  region: 'EU',
  clientIdQ: '&client_id=',
  consumerKey: 'TO_BE_UPDATED',
  productId: 'TO_BE_UPDATED',
  redirectUrl: 'https://ai-support-assistant-app.trimbleplatform.net/login',
  tpaasUrl:
    'https://id.trimble.com/oauth/authorize?scope=openid%20ai-support-assistant-app&response_type=code&redirect_uri=',
  cmsAuthUrl: 'https://services.trimbleplatform.com/cmsauthtokens',
  agentName: '',
};
