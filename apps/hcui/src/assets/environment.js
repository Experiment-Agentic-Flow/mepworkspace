(function (window) {
    window.__environment = window.__environment || {};
    window.__environment.isUnitTestEnvironment = "false";
    window.__environment.production = "false";
    window.__environment.tpassUrl = "https://identity-stg.trimble.com/i/oauth2/authorize?scope=openid&response_type=code&redirect_uri=";
    window.__environment.redirectUrl = "http://localhost:4200/login";
    window.__environment.clientIdQ = "&client_id=";
    window.__environment.consumerKey = "YVVr5F41kDheOVVQ1g4wjwhUjbAa";
    window.__environment.productId = "93f253ca-db35-432e-829b-1f3edb86c2cd";
    window.__environment.logoutUrl = "https://identity-stg.trimble.com/i/commonauth?commonAuthLogout=true&type=samlsso&sessionDataKey=E294FEF4A64BF7E14940E2964F78E351&commonAuthCallerPath=http%3A%2F%2Flocalhost%3A4200%2Flogin";
    window.__environment.closeoutURI = "https://dev-services.trimbleplatform.ninja/closeouts";
    window.__environment.authenticationURI = "https://dev-services.trimbleplatform.ninja/authentications";
    window.__environment.licenseURI = "https://dev-services.trimbleplatform.ninja/licenses";
    window.__environment.takeoffURI = "https://dev-services.trimbleplatform.ninja/takeoffs";
    window.__environment.toolsURI = "toolsuri-goes-here";
    window.__environment.settingsURI = "settingsuri-goes-here";
    window.__environment.estimateURI = "https://dev-services.trimbleplatform.ninja/estimates";
    window.__environment.drawingsURI = "https://dev-services.trimbleplatform.ninja/drawings";
    window.__environment.drawingScalesURI = "https://dev-services.trimbleplatform.ninja/canvasutilities";
    window.__environment.honeycombProductSKU = "HON-LCC-PROD-D";
    window.__environment.drawingConvertURI = "https://dev-services.trimbleplatform.ninja/conversions";
    window.__environment.summaryURI = "https://dev-services.trimbleplatform.ninja/summaries/summary";
    window.__environment.pricingUpdateURI = "https://dev-services.trimbleplatform.ninja/priceupdates";

    window.__environment.socketsURI = "wss://dev-services.trimbleplatform.ninja/sockets/ws";
    window.__environment.loggerURI = "";
    window.__environment.version = window.__environment.Version;
    window.__environment.environment = window.__environment.Environment;

    // local
    //window.__environment.closeoutURI= "http://localhost:49792/closeouts";
    //window.__environment.authenicationURI = "http://localhost:5000/authentications";
    //window.__environment.licenseURI = "http://localhost:5000/licenses";
    //window.__environment.estimateURI = "http://localhost:49791/estimates";
    //window.__environment.takeoffURI = "http://localhost:49792/takeoffs";
    //window.__environment.summaryURI = "http://localhost:5000/summaries/summary";

    window.__environment.licenseURIv2 = "https://dev-services.trimbleplatform.ninja/licenses/v2";

    window.__environment.productSKU = "SUB-TRUEST-12M";
    window.__environment.trialproductSKU = "SOF-TRUEST-TRIAL";

    // window.__environment.productSKU = "HNYCMB-01";
    // window.__environment.trialproductSKU = "HNYCMB-01-TRIAL";
    window.__environment.authenticationURIv2 = "https://dev-services.trimbleplatform.ninja/authentications/v2";
    window.__environment.featureFlagURI = "https://dev-services.trimbleplatform.ninja/featureflags";

    window.__environment.luckinsURI = "https://dev-services.trimbleplatform.ninja/luckinsservice";
}(this));
