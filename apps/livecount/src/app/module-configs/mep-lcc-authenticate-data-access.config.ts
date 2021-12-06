import { MepAuthenticateDataAccessConfig } from '@hcworkspace/shared/mep-authenticate/data-access'
import { environment } from './../../environments/environment';

export const mepLccAuthenticateDataAccessConfig: MepAuthenticateDataAccessConfig = {
    redirectUrl: environment.redirectUrl,
    productId: environment.productId,
    authenticationURI: environment.authenticationURI,
    authorizationURI: environment.authorizationURI,
    clientIdQ: environment.clientIdQ,
    consumerKey: environment.consumerKey,
    logoutUrl: environment.logoutUrl,
    tpaasUrl: environment.tpaasUrl,
    logRocketKey: environment.logRocketKey,
}
