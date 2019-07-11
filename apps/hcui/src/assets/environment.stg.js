(function (window) {
    window.__environment = window.__environment || {};

    window.__environment.isUnitTestEnvironment = "false";
    window.__environment.production = "true";
    window.__environment.tpassUrl = "https://identity-stg.trimble.com/i/oauth2/authorize?scope=openid&response_type=code&redirect_uri=";
    window.__environment.redirectUrl = "https://stg-hcui.trimbleplatform.ninja/login";
    window.__environment.clientIdQ = "&client_id=";
    window.__environment.consumerKey = "vLyMeysdbaiLtZhx39RnvjGkwjEa";
    window.__environment.productId = "763d129c-b42c-492c-b42e-0f87315069e9";
    window.__environment.logoutUrl = "https://identity-stg.trimble.com/i/commonauth?commonAuthLogout=true&type=samlsso&sessionDataKey=E294FEF4A64BF7E14940E2964F78E351&commonAuthCallerPath=https%3A%2F%2Fstg-hcui.trimbleplatform.ninja%3A%2Flogin";
    window.__environment.authenticationURI = "https://stg-services.trimbleplatform.ninja/authentications";
    window.__environment.licenseURI = "https://stg-services.trimbleplatform.ninja/licenses";
    window.__environment.estimateURI = "https://stg-services.trimbleplatform.ninja/estimates";
    window.__environment.honeycombProductSKU = "HON-LCC-PROD-D";
    window.__environment.takeoffURI = "https://stg-services.trimbleplatform.ninja/takeoffs";
    window.__environment.toolsURI = "toolsuri-goes-here";
    window.__environment.settingsURI = "settingsuri-goes-here";
    window.__environment.drawingsURI = "https://stg-services.trimbleplatform.ninja/drawings";
    window.__environment.drawingScalesURI = "https://stg-services.trimbleplatform.ninja/canvasutilities";
    window.__environment.closeoutURI = "https://stg-services.trimbleplatform.ninja/closeouts";
    window.__environment.drawingConvertURI = "https://stg-services.trimbleplatform.ninja/conversions";
    window.__environment.summaryURI = "https://stg-services.trimbleplatform.ninja/summarie/summarys";
    window.__environment.pricingUpdateURI = "https://stg-services.trimbleplatform.ninja/priceupdates";

    window.__environment.socketsURI = "wss://stg-services.trimbleplatform.ninja/sockets/ws";
    window.__environment.loggerURI = "";
    window.__environment.version = window.__environment.Version;
    window.__environment.environment = window.__environment.Environment;

    window.__environment.licenseURIv2 = "https://stg-services.trimbleplatform.ninja/licenses/v2";
    window.__environment.authenticationURIv2 = "https://stg-services.trimbleplatform.ninja/authentications/v2";
    window.__environment.featureFlagURI = "https://stg-services.trimbleplatform.ninja/featureflags";

    window.__environment.productSKU = "SUB-TRUEST-12M";
    window.__environment.trialproductSKU = "SOF-TRUEST-TRIAL";

}(this));
