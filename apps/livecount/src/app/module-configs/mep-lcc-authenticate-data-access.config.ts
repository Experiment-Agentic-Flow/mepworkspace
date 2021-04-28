import { MepAuthenticateDataAccessConfig } from '@hcworkspace/shared/mep-authenticate/data-access'
import { environment } from './../../environments/environment';

export const mepLccAuthenticateDataAccessConfig: MepAuthenticateDataAccessConfig = {
    redirectUrl: environment.redirectUrl,
    productId: environment.productId,
    authorizationURI: environment.authorizationURI,
    authenticationURI: environment.authenticationURI,
    clientIdQ: environment.clientIdQ,
    consumerKey: environment.consumerKey,
    logoutUrl: environment.logoutUrl,
    tpassUrl: environment.tpassUrl,
}
