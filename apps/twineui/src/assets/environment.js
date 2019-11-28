(function (window) {
    window.__environment = window.__environment || {};
    window.__environment.isUnitTestEnvironment = "false";
    window.__environment.production = "false";
    window.__environment.showToasts = false;
    window.__environment.tpassUrl = "https://identity-stg.trimble.com/i/oauth2/authorize?scope=openid&response_type=code&redirect_uri=";
    window.__environment.redirectUrl = "http://localhost:4200/login";
    window.__environment.clientIdQ = "&client_id=";
    window.__environment.consumerKey = "VbUjqLHYdCYuLf6ArBW1bWXDOaga";
    window.__environment.productId = "94ca3ebb-5fe6-41dd-a0a2-9e47505a0d4c";
    window.__environment.logoutUrl = "https://identity-stg.trimble.com/i/commonauth?commonAuthLogout=true&type=samlsso&sessionDataKey=E294FEF4A64BF7E14940E2964F78E351&commonAuthCallerPath=http%3A%2F%2Flocalhost%3A4200%2Flogin";
    window.__environment.closeoutURI = "TBD";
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
    window.__environment.summaryURI = "";
    window.__environment.loggerURI = "";

    // local
    //window.__environment.authenticationURI = "http://localhost:5000/authentications";
    //window.__environment.licenseURI = "http://localhost:5000/licenses";
    //window.__environment.estimateURI = "http://localhost:49791/estimates";
    //window.__environment.takeoffURI = "http://localhost:49792/takeoffs";
    window.__environment.costLibraryURI = "http://localhost:49792/costlibraries";
    window.__environment.unitURI = "http://localhost:49791/units";
    window.__environment.wbsURI = "http://localhost:60888/workbreakdowns";

}(this));
