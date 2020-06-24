export interface TwinePersistConfig {
    // NOTE: this is basically a copy of PersistConfig.  Twine is not using much of what
    // is here (mainly the Twine-specific "costLibraryURI", "unitURI", and "wbsURI").
    // At some point it would make sense to factor out the common properties.
    env: string;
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

    productSKUs: any[];
    trialproductSKUs: any[];
    licenseURIv2: string;
    authenticationURIv2: string;
    featureFlagURI: string;
    takeoffV2_URI: string;
    useTakeoffV2: boolean;
    logRocketProjectId: string;
    companySettingsURI: string;
    applicationSettingsURI: string;
    contractManagementURI: string;
    showAptrinsic: boolean;
}
