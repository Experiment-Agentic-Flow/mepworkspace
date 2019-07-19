(function (window) {
    window.__environment = window.__environment || {};

    window.__environment.isUnitTestEnvironment = "false";
    window.__environment.production = "true";
    window.__environment.tpassUrl = "https://identity.trimble.com/i/oauth2/authorize?scope=openid&response_type=code&redirect_uri=";
    window.__environment.redirectUrl = "https://truest.trimble.com/login";
    window.__environment.clientIdQ = "&client_id=";
    window.__environment.consumerKey = "GyGa0ALlYBdCQcORFi14S3hJ_LYa";
    window.__environment.productId = "5C5DA0D7-70CD-4CBE-9E5A-D754B46D2549";
    window.__environment.logoutUrl = "https://identity.trimble.com/i/commonauth?commonAuthLogout=true&type=samlsso&sessionDataKey=E294FEF4A64BF7E14940E2964F78E351&commonAuthCallerPath=https%3A%2F%2Ftruest.trimble.com%3A%2Flogin";
    window.__environment.authenticationURI = "https://services.trimbleplatform.com/authentications";
    window.__environment.licenseURI = "https://services.trimbleplatform.com/licenses";
    window.__environment.estimateURI = "https://services.trimbleplatform.com/estimates";
    window.__environment.honeycombProductSKU = "HON-LCC-PROD-D";
    window.__environment.takeoffURI = "https://services.trimbleplatform.com/takeoffs";
    window.__environment.toolsURI = "toolsuri-goes-here";
    window.__environment.settingsURI = "settingsuri-goes-here";
    window.__environment.drawingsURI = "https://services.trimbleplatform.com/drawings";
    window.__environment.drawingScalesURI = "https://services.trimbleplatform.com/canvasutilities";
    window.__environment.closeoutURI = "https://services.trimbleplatform.com/closeouts";
    window.__environment.drawingConvertURI = "https://services.trimbleplatform.com/conversions";
    window.__environment.summaryURI = "https://services.trimbleplatform.com/summaries/summary";
    window.__environment.pricingUpdateURI = "https://services.trimbleplatform.ninja/priceupdates";

    window.__environment.socketsURI = "wss://services.trimbleplatform.ninja/sockets/ws";
    window.__environment.loggerURI = "";
    window.__environment.version = window.__environment.Version;
    window.__environment.environment = window.__environment.Environment;

    window.__environment.licenseURIv2 = "https://services.trimbleplatform.com/licenses/v2";
    window.__environment.authenticationURIv2 = "https://services.trimbleplatform.com/authentications/v2";
    window.__environment.featureFlagURI = "https://services.trimbleplatform.com/featureflags";

    window.__environment.productSKU = "SUB-TRUEST-12M";
    window.__environment.trialproductSKU = "SOF-TRUEST-TRIAL";

}(this));
