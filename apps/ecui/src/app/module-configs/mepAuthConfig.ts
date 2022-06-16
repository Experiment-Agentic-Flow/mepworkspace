import { MepAuthConfig } from "@hcworkspace/ecui/mepauthenticate";
import { environment } from "../../environments/environment";

export const mepAuthConfig: MepAuthConfig = {
  tpassUrl: environment.tpassUrl,
  redirectUrl: environment.redirectUrl,
  clientIdQ: environment.clientIdQ,
  consumerKey: environment.consumerKey,
  authenticationURI: environment.authenticationURI,
  authorizationURI: environment.authorizationURI,
  productId: environment.productId,
  logoutUrl: environment.logoutUrl,
}
