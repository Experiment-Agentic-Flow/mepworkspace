export interface LicenseConfig {
    /*********************begin tpaas vars***********************/
    production: boolean;
    tpassUrl: string;
    redirectUrl: string;
    clientIdQ: string;
    consumerKey: string;

    /*********************end tpaas vars***********************/

    authenicationURI: string;
    licenseURI: string;
    honeycombProductSKU: string;
    defaultLandingPage: string;

}