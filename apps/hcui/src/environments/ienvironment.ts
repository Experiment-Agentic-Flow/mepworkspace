import { LocalesRecord, Product } from "@hcworkspace/data-models/estimate-models";

// NOTE: do not use optional fields on IEnvironment. Any field added here should be added everywhere IEnvironment is implemented.
export interface IEnvironment {
    readonly production: boolean;
    readonly type: string;
    readonly showToasts: boolean;
    readonly tpassUrl: string;
    readonly redirectUrl: string;
    readonly clientIdQ: string;
    readonly consumerKey: string;
    readonly productId: string;
    readonly aptrinsicKey: string;
    readonly productSKUs: Array<Product>;
    readonly trialproductSKUs: Array<Product>;
    readonly regionLocales: LocalesRecord;
    readonly ampURI: string;
    readonly annotationsURI: string;
    readonly applicationSettingsURI: string;
    readonly authenticationURI: string;
    readonly authenticationURIv2: string;
    readonly closeoutURI: string;
    readonly connectEcomURI: string;
    readonly consumerURI: string;
    readonly contactsURI: string;
    readonly contractManagementAppURI: string;
    readonly contractManagementURI: string;
    readonly directCostURI: string;
    readonly drawingConvertURI: string;
    readonly drawingScalesURI: string;
    readonly drawingsURI: string;
    readonly estimateLineItemURI: string;
    readonly estimateURI: string;
    readonly featureFlagURI: string;
    readonly ipServiceURI: string;
    readonly itemManagerFolderURI: string;
    readonly itemManagerPartURI: string;
    readonly licenseURI: string;
    readonly licenseURIv2: string;
    readonly lmpURI: string;
    readonly loggerURI: string;
    readonly logoutUrl: string;
    readonly luckinsURI: string;
    readonly luckinsURIv2: string;
    readonly mcaaWebLemURI: string;
    readonly organizerURI: string;
    readonly picklistURI: string;
    readonly pricingUpdateURI: string;
    readonly procurementListsURI: string;
    readonly purchaseOrderURI: string;
    readonly scheduleItemsURI: string;
    readonly sitesURI: string;
    readonly summaryV2_URI: string;
    readonly systemURI: string;
    readonly takeoffV2_URI: string;
    readonly termsURI: string;
    readonly toolsURI: string;
    readonly topazAssemblyURI: string;
    readonly topazURI: string;
    readonly trimbleEcom: string;
    readonly wbsReferenceDataURI: string;
    readonly drawingConvertServerlessURI: string;

}

// This class is only used to provide a test instance of IEnvironment so we can check the keys of each environment file against it
// If you add a new field on IEnvironment, you need to add it here (null value is OK) in order for the tests to work
export class IEnvironmentTest implements IEnvironment {
    production = null;
    type = null;
    showToasts = null;
    tpassUrl = null;
    redirectUrl = null;
    clientIdQ = null;
    consumerKey = null;
    productId = null;
    aptrinsicKey = null;
    productSKUs = null;
    trialproductSKUs = null;
    regionLocales = null;

    ampURI = null;
    annotationsURI = null;
    applicationSettingsURI = null;
    authenticationURI = null;
    authenticationURIv2 = null;
    closeoutURI = null;
    connectEcomURI = null;
    consumerURI = null;
    contactsURI = null;
    contractManagementAppURI = null;
    contractManagementURI = null;
    directCostURI = null;
    drawingConvertURI = null;
    drawingScalesURI = null;
    drawingsURI = null;
    estimateLineItemURI = null;
    estimateURI = null;
    featureFlagURI = null;
    ipServiceURI = null;
    itemManagerFolderURI = null;
    itemManagerPartURI = null;
    licenseURI = null;
    licenseURIv2 = null;
    lmpURI = null;
    loggerURI = null;
    logoutUrl = null;
    luckinsURI = null;
    luckinsURIv2 = null;
    mcaaWebLemURI = null;
    organizerURI = null;
    picklistURI = null;
    pricingUpdateURI = null;
    procurementListsURI = null;
    purchaseOrderURI = null;
    scheduleItemsURI = null;
    sitesURI = null;
    summaryV2_URI = null;
    systemURI = null;
    takeoffV2_URI = null;
    termsURI = null;
    toolsURI = null;
    topazAssemblyURI = null;
    topazURI = null;
    trimbleEcom = null;
    wbsReferenceDataURI = null;
    drawingConvertServerlessURI = null;

}
