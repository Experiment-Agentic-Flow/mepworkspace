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
  logoutUrl: "", //Not logout functionality available
  logRocketKey: '', //This application should not log with logRocket
};
