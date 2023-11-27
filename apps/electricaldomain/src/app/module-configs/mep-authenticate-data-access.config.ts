import { MepAuthenticateDataAccessConfig } from '../../../../../libs/shared/platform/mep-authenticate/data-access/src';
import { environment } from '../../environments/environment';

export const mepAuthenticateDataAccessConfig: MepAuthenticateDataAccessConfig = {
  tpaasUrl: environment.tpaasUrl,
  redirectUrl: environment.redirectUrl,
  clientIdQ: environment.clientIdQ,
  consumerKey: environment.consumerKey,
  authenticationURI: environment.authenticationURI,
  authorizationURI: environment.authorizationURI,
  productId: environment.productId,
  logoutUrl: '' // Logout is not allowed
};
