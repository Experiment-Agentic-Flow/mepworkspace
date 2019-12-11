export interface TwinePersistConfig {
    // TODO: Remove unneeded stuff, and factor out common ones
    production: boolean;
    estimateURI: string;
    consumerURI: string;
    picklistURI: string;
    systemURI: string;
    toolsURI: string;
    takeoffURI: string;
    tpassUrl: string;
    redirectUrl: string;
    clientIdQ: string;
    consumerKey: string;
    productId: string;
    logoutUrl: string;

    authenticationURI: string;
    licenseURI: string;
    productSKU: string;
    drawingsURI: string;
    closeoutURI: string;
    costLibraryURI: string;
    unitURI: string;
    wbsURI: string;

    productSKUv2: string;
    trialproductSKU: string;
    licenseURIv2: string;
    authenticationURIv2: string;
    featureFlagURI: string;
}
