import { MepAuthenticateDataAccessConfig } from '../../../../../libs/shared/platform/mep-authenticate/data-access/src';
import { environment } from '../../environments/environment';

export const mepAuthenticateDataAccessConfig: MepAuthenticateDataAccessConfig = {
  tpaasUrl: environment.tpaasUrl,
  redirectUrl: environment.redirectUrl,
  clientIdQ: environment.clientIdQ,
  consumerKey: environment.consumerKey,
  productId: environment.productId,
  logoutUrl: '', // Logout is not allowed
};
