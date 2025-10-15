import { LocalesRecord } from '@hcworkspace/shared/application-settings/model';
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  authenticationURI: 'https://services.trimbleplatform.com/authentications/v3',
  authorizationURI: 'https://services.trimbleplatform.com/authorizations',
  consumerKey: '', //TODO
  productId: '', //TODO
  production: true,
  redirectUrl: '', //TODO
  tpaasUrl: '', //TODO
  region: 'NA',
  type: 'prod',
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB' }
};