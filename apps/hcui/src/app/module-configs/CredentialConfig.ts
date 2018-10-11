import { CredentialConfig } from "@hcworkspace/authenticate";
import { environment } from "../../environments/environment";

export const credentialConfig : CredentialConfig = {
    production : environment.production, 
    tpassUrl: environment.tpassUrl,
    redirectUrl: environment.redirectUrl,
    clientIdQ: environment.clientIdQ,
    consumerKey: environment.consumerKey,
    authenicationURI: environment.authenicationURI,
    licenseURI: environment.licenseURI,
    productId: environment.productId,
    honeycombProductSKU: environment.honeycombProductSKU
}