import { environment } from '../../environments/environment';
import { MepAuthenticateDataAccessConfig } from '@hcworkspace/shared/mep-authenticate/data-access';

export const mepAuthenticateDataAccessConfig: MepAuthenticateDataAccessConfig = {
  tpassUrl: environment.tpassUrl,
  redirectUrl: environment.redirectUrl,
  clientIdQ: environment.clientIdQ,
  consumerKey: environment.consumerKey,
  authorizationURI: null, // authorization endpoint(s) not used in HC at the moment
  authenticationURI: environment.authenticationURI,
  productId: environment.productId,
  logoutUrl: environment.logoutUrl,
};
