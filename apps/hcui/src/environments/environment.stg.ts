import { Product, LocalesRecord } from "@hcworkspace/data-models/estimate-models";

export const environment = {
    isUnitTestEnvironment : false,
    production : true,
    showToasts: true,
    tpassUrl : "https://identity-stg.trimble.com/i/oauth2/authorize?scope=openid&response_type=code&redirect_uri=",
    redirectUrl : "https://stg-hcui.trimbleplatform.ninja/login",
    clientIdQ : "&client_id=",
    consumerKey : "vLyMeysdbaiLtZhx39RnvjGkwjEa",
    productId : "763d129c-b42c-492c-b42e-0f87315069e9",
    aptrinsicKey: 'AP-X1AUUBWKZXTL-2-2',
    
    logoutUrl : "https://identity-stg.trimble.com/i/commonauth?commonAuthLogout=true&type=samlsso&sessionDataKey=E294FEF4A64BF7E14940E2964F78E351&commonAuthCallerPath=https%3A%2F%2Fstg-hcui.trimbleplatform.ninja%3A%2Flogin",
    authenticationURI : "https://stg-services.trimbleplatform.ninja/authentications",
    licenseURI : "https://stg-services.trimbleplatform.ninja/licenses",
    estimateURI : "https://stg-services.trimbleplatform.ninja/estimates/estimate",
    consumerURI : "https://stg-services.trimbleplatform.ninja/estimates/consumer",
    picklistURI : "https://stg-services.trimbleplatform.ninja/estimates/picklist",
    systemURI : "https://stg-services.trimbleplatform.ninja/estimates/system",
    honeycombProductSKU : "HON-LCC-PROD-D",
    takeoffV2_URI: "https://stg-services.trimbleplatform.ninja/takeoffs/V2",
    toolsURI : "toolsuri-goes-here",
    settingsURI : "settingsuri-goes-here",
    drawingsURI : "https://stg-services.trimbleplatform.ninja/drawings",
    drawingScalesURI : "https://stg-services.trimbleplatform.ninja/canvasutilities",
    closeoutURI : "https://stg-services.trimbleplatform.ninja/closeouts",
    drawingConvertURI : "https://stg-services.trimbleplatform.ninja/conversions",
    summaryV2_URI: "https://stg-services.trimbleplatform.ninja/takeoffs/V2/summary",
    pricingUpdateURI : "https://stg-services.trimbleplatform.ninja/priceupdates",
    mcaaWebLemURI : "https://stg-services.trimbleplatform.ninja/mcaaweblems",
    termsURI: "https://stg-services.trimbleplatform.ninja/termsofservices",

    scheduleItemsURI : "https://stg-services.trimbleplatform.ninja/estimates/scheduleitem",
    contactsURI: "https://stg-services.trimbleplatform.ninja/contacts/contacts",

    socketsURI : "wss://stg-services.trimbleplatform.ninja/sockets/ws",
    loggerURI : "",
    topazURI: "https://topaz-dev.mepdevops.com/v2.0",
    topazDB: "pocbd",

    licenseURIv2 : "https://stg-services.trimbleplatform.ninja/licenses/v2",
    authenticationURIv2 : "https://stg-services.trimbleplatform.ninja/authentications/v2",
    featureFlagURI : "https://stg-services.trimbleplatform.ninja/featureflags",

    productSKUs: [
      <Product>{ sku: 'SUB-TRUEST-12M', product: 'TRUEST', type: 'SUBSCRIPTION', regions: ['US', 'CA'] },
      <Product>{ sku: 'SUB-TRIMMET-BR-12M', product: 'TRIMMET', type: 'SUBSCRIPTION', regions: ['UK', 'CH'] }
    ],
    trialproductSKUs: [
      <Product>{ sku: 'SOF-TRUEST-TRIAL', product: 'TRUEST', type: 'TRIAL', regions: ['US', 'CA'] },
      <Product>{ sku: 'SOF-TRIMMET-BR-TRIAL', product: 'TRIMMET', type: 'TRIAL', regions: ['UK', 'CH'] }
    ],
    regionLocales: <LocalesRecord>{ US: 'en-US' , CA: 'en-US', UK: 'en-GB', CH: 'de-CH' },

    luckinsURI : "https://stg-services.trimbleplatform.ninja/luckinsservice",
    luckinsURIv2 : "https://stg-services.trimbleplatform.ninja/luckinsservice/v2",
    trimbleEcom: "https://ecom-stg.trimblepaas.com/cart/#/buy?sku=SUB-TRUEST-12M&returnUrl=https%3A%2F%2Fstg-hcui.trimbleplatform.ninja",
    ipServiceURI: "https://api.ipify.org?format=json",
    companySettingsURI:  "https://stg-services.trimbleplatform.ninja/companysettings",
    applicationSettingsURI: "https://stg-services.trimbleplatform.ninja/applicationsettings",
    ampURI: "https://ecom-stg.trimblepaas.com/account",
    contractManagementAppURI: "https://test.mep-jasper.com",
    contractManagementURI: 'https://stg-cmeuservices.mepdevelopment.com/jasper/legacy/estimating/api',
    itemManagerURI: "https://stg-services.trimbleplatform.ninja/inventories/folder"
};
