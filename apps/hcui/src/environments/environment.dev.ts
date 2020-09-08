import { Product, LocalesRecord } from "@hcworkspace/data-models/estimate-models";

export const environment = {
    isUnitTestEnvironment : false,
    production : false,
    showToasts: true,
    tpassUrl : "https://identity-stg.trimble.com/i/oauth2/authorize?scope=openid&response_type=code&redirect_uri=",
    redirectUrl : "https://dev-hcui.trimbleplatform.ninja/login",
    clientIdQ : "&client_id=",
    consumerKey : "Qffim0YJUkMHm0um2xu05CnGi_oa",
    productId : "24f2b8c5-e2d9-4dee-812d-70e5afb9394a",
    aptrinsicKey: 'AP-X1AUUBWKZXTL-2-2',
    
    logoutUrl : "https://identity-stg.trimble.com/i/commonauth?commonAuthLogout=true&type=samlsso&sessionDataKey=E294FEF4A64BF7E14940E2964F78E351&commonAuthCallerPath=https%3A%2F%2Fdev-hcui.trimbleplatform.ninja%3A%2Flogin",
    authenticationURI : "https://dev-services.trimbleplatform.ninja/authentications",
    licenseURI : "https://dev-services.trimbleplatform.ninja/licenses",
    estimateURI : "https://dev-services.trimbleplatform.ninja/estimates/estimate",
    consumerURI : "https://dev-services.trimbleplatform.ninja/estimates/consumer",
    picklistURI : "https://dev-services.trimbleplatform.ninja/estimates/picklist",
    systemURI : "https://dev-services.trimbleplatform.ninja/estimates/system",
    takeoffV2_URI: "https://dev-services.trimbleplatform.ninja/takeoffs/V2",
    toolsURI : "toolsuri-goes-here",
    settingsURI : "settingsuri-goes-here",
    closeoutURI : "https://dev-services.trimbleplatform.ninja/closeouts",
    drawingsURI : "https://dev-services.trimbleplatform.ninja/drawings",
    drawingScalesURI : "https://dev-services.trimbleplatform.ninja/canvasutilities",
    honeycombProductSKU : "HON-LCC-PROD-D",
    drawingConvertURI : "https://dev-services.trimbleplatform.ninja/conversions",
    summaryV2_URI: "https://dev-services.trimbleplatform.ninja/takeoffs/V2/summary",
    pricingUpdateURI : "https://dev-services.trimbleplatform.ninja/priceupdates",
    mcaaWebLemURI : "https://dev-services.trimbleplatform.ninja/mcaaweblems",
    termsURI: "https://dev-services.trimbleplatform.ninja/termsofservices",

    scheduleItemsURI : "https://dev-services.trimbleplatform.ninja/estimates/scheduleitem",
    contactsURI: "https://dev-services.trimbleplatform.ninja/contacts/contacts",
    itemManagerURI: "https://dev-services.trimbleplatform.ninja/inventories/folder",

    socketsURI : "wss://dev-services.trimbleplatform.ninja/sockets/ws",	
    loggerURI : "",
    topazURI: "https://topaz-dev.mepdevops.com/v2.0",
    topazDB: "pocbd",

    licenseURIv2 : "https://dev-services.trimbleplatform.ninja/licenses/v2",
    authenticationURIv2 : "https://dev-services.trimbleplatform.ninja/authentications/v2",
    featureFlagURI : "https://dev-services.trimbleplatform.ninja/featureflags",

    productSKUs: [
      <Product>{ sku: 'SUB-TRUEST-12M', product: 'TRUEST', type: 'SUBSCRIPTION', regions: ['US', 'CA'] },
      <Product>{ sku: 'SUB-TRIMMET-BR-12M', product: 'TRIMMET', type: 'SUBSCRIPTION', regions: ['UK', 'CH'] }
    ],
    trialproductSKUs: [
      <Product>{ sku: 'SOF-TRUEST-TRIAL', product: 'TRUEST', type: 'TRIAL', regions: ['US', 'CA'] },
      <Product>{ sku: 'SOF-TRIMMET-BR-TRIAL', product: 'TRIMMET', type: 'TRIAL', regions: ['UK', 'CH'] }
    ],
    regionLocales: <LocalesRecord>{ US: 'en-US' , CA: 'en-US', UK: 'en-GB', CH: 'de-CH' },

    luckinsURI : "https://dev-services.trimbleplatform.ninja/luckinsservice",
    luckinsURIv2 : "https://dev-services.trimbleplatform.ninja/luckinsservice/v2",
    trimbleEcom: "https://ecom-stg.trimblepaas.com/cart/#/buy?sku=SUB-TRUEST-12M&returnUrl=https%3A%2F%2Fdev-hcui.platform.ninja",
    ipServiceURI: "https://api.ipify.org?format=json",
    ampURI: "https://ecom-stg.trimblepaas.com/account",
    companySettingsURI: "https://dev-services.trimbleplatform.ninja/companysettings",
    applicationSettingsURI: "https://dev-services.trimbleplatform.ninja/applicationsettings",
    contractManagementAppURI: "https://dev.mep-jasper.com",
    contractManagementURI: 'https://dev-cmeuservices.mepdevelopment.com/jasper/legacy/estimating/api'
};
