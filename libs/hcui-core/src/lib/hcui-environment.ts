
export interface HcuiEnvironment {
    /*********************begin tpaas vars***********************/
    production: boolean;
    tpassUrl: string;
    redirectUrl: string;
    clientIdQ: string;
    consumerKey: string;
    consumerSecret: string;

    /*********************end tpaas vars***********************/

    authenicationURI: string;
    licenseURI: string;
    estimateURI: string;
}
