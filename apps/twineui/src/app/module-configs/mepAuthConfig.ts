import { MepAuthConfig } from "@hcworkspace/mepauthenticate";
import { environment } from "../../environments/environment";

export const mepAuthConfig: MepAuthConfig = {
  tpassUrl: environment.tpassUrl,
  redirectUrl: environment.redirectUrl,
  clientIdQ: environment.clientIdQ,
  consumerKey: environment.consumerKey,
  authenticationURI: environment.authenticationURI,
  productId: environment.productId,
  logoutUrl: environment.logoutUrl,
}
