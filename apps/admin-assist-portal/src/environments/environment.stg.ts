import { LocalesRecord } from '@hcworkspace/shared/application-settings/model';
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  authenticationURI: 'https://stg-services.trimbleplatform.ninja/authentications/v3',
  authorizationURI: 'https://stg-services.trimbleplatform.ninja/authorizations',
  consumerKey: '', //TODO
  productId: '', //TODO
  production: false,
  redirectUrl: '', //TODO
  tpaasUrl: '', //TODO
  region: 'NA',
  type: 'stg',
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB' }
};