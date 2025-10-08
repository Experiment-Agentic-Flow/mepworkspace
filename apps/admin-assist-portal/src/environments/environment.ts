import { LocalesRecord } from '@hcworkspace/shared/application-settings/model';
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  authenticationURI: 'https://dev-services.trimbleplatform.ninja/authentications/v3',
  authorizationURI: 'https://dev-services.trimbleplatform.ninja/authorizations',
  consumerKey: '', //TODO
  productId: '', //TODO
  production: false,
  redirectUrl: '', //TODO
  tpaasUrl: '', //TODO
  region: 'NA',
  type: 'dev',
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB' }
};