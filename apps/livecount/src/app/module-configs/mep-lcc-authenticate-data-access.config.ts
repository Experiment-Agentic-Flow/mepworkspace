import { MepAuthenticateDataAccessConfig } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { environment } from './../../environments/environment';

export const mepLccAuthenticateDataAccessConfig: MepAuthenticateDataAccessConfig = {
  redirectUrl: environment.redirectUrl,
  productId: environment.productId,
  clientIdQ: environment.clientIdQ,
  consumerKey: environment.consumerKey,
  logoutUrl: environment.logoutUrl,
  tpaasUrl: environment.tpaasUrl,
};
