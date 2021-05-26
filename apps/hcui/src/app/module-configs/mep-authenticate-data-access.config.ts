import { environment } from '../../environments/environment';
import { MepAuthenticateDataAccessConfig } from '@hcworkspace/shared/mep-authenticate/data-access';

export const mepAuthenticateDataAccessConfig: MepAuthenticateDataAccessConfig = {
  tpassUrl: environment.tpassUrl,
  redirectUrl: environment.redirectUrl,
  clientIdQ: environment.clientIdQ,
  consumerKey: environment.consumerKey,
  authenticationURI: environment.authenticationURI,
  authorizationURI: environment.authorizationURI,
  productId: environment.productId,
  logoutUrl: environment.logoutUrl,
};
