export const environment = {
    production: false,
    isUnitTestEnvironment: false,
    showToasts: true,
    tpassUrl : "https://identity-stg.trimble.com/i/oauth2/authorize?scope=openid&response_type=code&redirect_uri=",
    redirectUrl : "http://localhost:4200/login",
    clientIdQ : "&client_id=",
    consumerKey : "YVVr5F41kDheOVVQ1g4wjwhUjbAa",
    productId : "93f253ca-db35-432e-829b-1f3edb86c2cd",
    logoutUrl : "https://identity-stg.trimble.com/i/commonauth?commonAuthLogout=true&type=samlsso&sessionDataKey=E294FEF4A64BF7E14940E2964F78E351&commonAuthCallerPath=http%3A%2F%2Flocalhost%3A4200%2Flogin",
    closeoutURI : "https://dev-services.trimbleplatform.ninja/closeouts",
    authenticationURI : "https://dev-services.trimbleplatform.ninja/authentications",
    licenseURI : "https://dev-services.trimbleplatform.ninja/licenses",
    takeoffURI : "https://dev-services.trimbleplatform.ninja/takeoffs",
    toolsURI : "toolsuri-goes-here",
    settingsURI : "settingsuri-goes-here",
    estimateURI : "https://dev-services.trimbleplatform.ninja/estimates",
    drawingsURI : "https://dev-services.trimbleplatform.ninja/drawings",
    drawingScalesURI : "https://dev-services.trimbleplatform.ninja/canvasutilities",
    honeycombProductSKU : "HON-LCC-PROD-D",
    drawingConvertURI : "https://dev-services.trimbleplatform.ninja/conversions",
    summaryURI : "https://dev-services.trimbleplatform.ninja/summaries/summary",
    pricingUpdateURI : "https://dev-services.trimbleplatform.ninja/priceupdates",
    mcaaWebLemURI : "https://dev-services.trimbleplatform.ninja/mcaaweblems",

    socketsURI : "wss://dev-services.trimbleplatform.ninja/sockets/ws",
    loggerURI : "",

    //local
    //closeoutURI: "http://localhost:49792/closeouts",
    //authenicationURI : "http://localhost:5000/authentications",
    //licenseURI : "http://localhost:5000/licenses",
    //estimateURI : "http://localhost:49791/estimates",
    //takeoffURI : "http://localhost:49792/takeoffs",
    //luckinsURI : "http://localhost:49792",
    //summaryURI : "http://localhost:44074/summaries/summary",
    //drawingsURI: "http://localhost:49791/drawings",
    licenseURIv2 : "https://dev-services.trimbleplatform.ninja/licenses/v2",

    productSKU : "SUB-TRUEST-12M",
    trialproductSKU : "SOF-TRUEST-TRIAL",

    // productSKU : "HNYCMB-01",
    // trialproductSKU : "HNYCMB-01-TRIAL",
    authenticationURIv2 : "https://dev-services.trimbleplatform.ninja/authentications/v2",
    featureFlagURI : "https://dev-services.trimbleplatform.ninja/featureflags",

    luckinsURI : "https://dev-services.trimbleplatform.ninja/luckinsservice",
    trimbleEcom: "https://ecom-stg.trimblepaas.com/cart/#/buy?sku=SUB-TRUEST-12M&returnUrl=https%3A%2F%2Fdev-hcui.platform.ninja",
    ipServiceURI: "https://api.ipify.org?format=json",
    ampURI: "https://ecom-stg.trimblepaas.com/account"

};
