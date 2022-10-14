import { environment } from '../../environments/environment';
import { MepAuthenticateDataAccessConfig } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

export const mepAuthenticateDataAccessConfig: MepAuthenticateDataAccessConfig = {
  tpaasUrl: environment.tpaasUrl,
  redirectUrl: environment.redirectUrl,
  clientIdQ: environment.clientIdQ,
  consumerKey: environment.consumerKey,
  authenticationURI: environment.authenticationURI,
  authorizationURI: environment.authorizationURI,
  productId: environment.productId,
  logoutUrl: environment.logoutUrl,
  logRocketKey: '', //TODO - Unsure where this would be used, no side-effects found so far
};
