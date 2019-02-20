import { environment } from "../../environments/environment";
import { PersistConfig } from "@hcworkspace/persist";

export const persistConfig: PersistConfig = {
    production : environment.production,
    estimateURI: environment.estimateURI,
    toolsURI: environment.toolsURI,
    takeoffURI: environment.takeoffURI,
    tpassUrl: environment.tpassUrl,
    redirectUrl: environment.redirectUrl,
    clientIdQ: environment.clientIdQ,
    consumerKey: environment.consumerKey,
    authenicationURI: environment.authenicationURI,
    productId: environment.productId,
    logoutUrl: environment.logoutUrl,
    licenseURI: environment.licenseURI,
    productSKU: environment.honeycombProductSKU,
    drawingsURI: environment.drawingsURI,
    closeoutUrl: environment.closeoutURI
  }
