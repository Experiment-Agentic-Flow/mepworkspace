import { Product, LocalesRecord } from "@hcworkspace/data-models/estimate-models";

export const environment = {
    isUnitTestEnvironment : false,
    production : true,
    showToasts: true,
    tpassUrl : "https://identity.trimble.com/i/oauth2/authorize?scope=openid&response_type=code&redirect_uri=",
    redirectUrl : "https://truest.trimble.com/login",
    clientIdQ : "&client_id=",
    consumerKey : "GyGa0ALlYBdCQcORFi14S3hJ_LYa",
    productId : "5C5DA0D7-70CD-4CBE-9E5A-D754B46D2549",
    aptrinsicKey: 'AP-X1AUUBWKZXTL-2',

    logoutUrl : "https://identity.trimble.com/i/commonauth?commonAuthLogout=true&type=samlsso&sessionDataKey=E294FEF4A64BF7E14940E2964F78E351&commonAuthCallerPath=https%3A%2F%2Ftruest.trimble.com%3A%2Flogin",
    authenticationURI : "https://services.trimbleplatform.com/authentications",
    licenseURI : "https://services.trimbleplatform.com/licenses",
    estimateURI : "https://services.trimbleplatform.com/estimates/estimate",
    consumerURI : "https://services.trimbleplatform.com/estimates/consumer",
    picklistURI : "https://services.trimbleplatform.com/estimates/picklist",
    systemURI : "https://services.trimbleplatform.com/estimates/system",
    honeycombProductSKU : "HON-LCC-PROD-D",
    takeoffV2_URI: "https://services.trimbleplatform.com/takeoffs/V2",
    toolsURI : "toolsuri-goes-here",
    settingsURI : "settingsuri-goes-here",
    drawingsURI : "https://services.trimbleplatform.com/drawings",
    drawingScalesURI : "https://services.trimbleplatform.com/canvasutilities",
    closeoutURI : "https://services.trimbleplatform.com/closeouts",
    drawingConvertURI : "https://services.trimbleplatform.com/conversions",
    summaryV2_URI: "https://services.trimbleplatform.com/takeoffs/V2/summary",
    pricingUpdateURI : "https://services.trimbleplatform.com/priceupdates",
    mcaaWebLemURI : "https://services.trimbleplatform.com/mcaaweblems",

    scheduleItemsURI : "https://services.trimbleplatform.com/estimates/scheduleitem",
    contactsURI: "https://services.trimbleplatform.com/contacts/contacts",

    socketsURI : "wss://services.trimbleplatform.ninja/sockets/ws",
    loggerURI : "",
    topazURI: "https://topaz-dev.mepdevops.com/v2.0",
    topazDB: "pocbd",

    licenseURIv2 : "https://services.trimbleplatform.com/licenses/v2",
    authenticationURIv2 : "https://services.trimbleplatform.com/authentications/v2",
    featureFlagURI : "https://services.trimbleplatform.com/featureflags",

    productSKUs: [
      <Product>{ sku: 'SUB-TRUEST-12M', product: 'TRUEST', type: 'SUBSCRIPTION', regions: ['US', 'CA'] },
      <Product>{ sku: 'SUB-TRIMMET-BR-12M', product: 'TRIMMET', type: 'SUBSCRIPTION', regions: ['UK', 'CH'] }
    ],
    trialproductSKUs: [
      <Product>{ sku: 'SOF-TRUEST-TRIAL', product: 'TRUEST', type: 'TRIAL', regions: ['US', 'CA'] },
      <Product>{ sku: 'SOF-TRIMMET-BR-TRIAL', product: 'TRIMMET', type: 'TRIAL', regions: ['UK', 'CH'] }
    ],
    regionLocales: <LocalesRecord>{ US: 'en-US' , CA: 'en-US', UK: 'en-GB', CH: 'de-CH' },

    luckinsURI : "https://services.trimbleplatform.com/luckinsservice",
    luckinsURIv2 : "https://services.trimbleplatform.com/luckinsservice/v2",
    trimbleEcom: "https://ecom-prd.trimblepaas.com/cart/#/buy?sku=SUB-TRUEST-12M&returnUrl=https%3A%2F%2Ftruest.trimble.com",
    ipServiceURI: "https://api.ipify.org?format=json",
    ampURI: "https://ecom-prd.trimblepaas.com/account",
    companySettingsURI:  "https://services.trimbleplatform.com/companysettings",
    applicationSettingsURI: "https://services.trimbleplatform.ninja/applicationsettings",
    contractManagementAppURI: 'https://contractmanagement.trimble.com',
    contractManagementURI: 'https://cmeuservices.trimbleplatform.com/jasper/legacy/estimating/api',
    itemManagerURI: "https://services.trimbleplatform.com/inventories/folder",
    termsURI: "https://services.trimbleplatform.com/termsofservices"
};

