export interface CredentialConfig {
    production: boolean;
    tpassUrl: string;
    redirectUrl: string;
    clientIdQ: string;
    consumerKey: string;
    consumerSecret: string;

    authenicationURI: string;
    licenseURI: string;
    honeycombProductSKU: string;
}