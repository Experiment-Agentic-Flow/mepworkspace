import { LocalesRecord } from "@hcworkspace/data-models/estimate-models";

export const environment = {
  env: "stg",
  production: true,
  showToasts: false,
  isUnitTestEnvironment : false,
  tpassUrl: "https://identity-stg.trimble.com/i/oauth2/authorize?scope=openid&response_type=code&redirect_uri=",
  redirectUrl: "https://stg-twine.trimbleplatform.ninja/login",
  clientIdQ: "&client_id=",
  consumerKey: "1BigbE0TFuNl97m18ylTJWrXlf4a",
  productId: "18d3bd91-7fef-4333-b897-261966155629",
  logoutUrl: "https://identity-stg.trimble.com/i/commonauth?commonAuthLogout=true&type=samlsso&sessionDataKey=E294FEF4A64BF7E14940E2964F78E351&commonAuthCallerPath=https%3A%2F%2Fstg-twine.trimbleplatform.ninja%3A%2Flogin",
  authenticationURI : "https://stg-services.trimbleplatform.ninja/authentications",
  licenseURI : "https://stg-services.trimbleplatform.ninja/licenses",
  estimateURI : "https://stg-services.trimbleplatform.ninja/estimates/estimate",
  consumerURI : "https://stg-services.trimbleplatform.ninja/estimates/consumer",
  picklistURI : "https://stg-services.trimbleplatform.ninja/estimates/picklist/v2",
  systemURI : "https://stg-services.trimbleplatform.ninja/estimates/system/v2",
  honeycombProductSKU : "HON-LCC-PROD-D",
  takeoffURI : "https://stg-services.trimbleplatform.ninja/takeoffs/v2/takeoff",
  toolsURI : "toolsuri-goes-here",
  settingsURI : "settingsuri-goes-here",
  drawingsURI : "https://stg-services.trimbleplatform.ninja/drawings",
  drawingScalesURI : "https://stg-services.trimbleplatform.ninja/canvasutilities",
  closeoutURI : "https://stg-services.trimbleplatform.ninja/closeouts",
  drawingConvertURI : "https://stg-services.trimbleplatform.ninja/conversions",
  summaryURI : "https://stg-services.trimbleplatform.ninja/summaries/summary",
  pricingUpdateURI : "https://stg-services.trimbleplatform.ninja/priceupdates",
  mcaaWebLemURI : "https://stg-services.trimbleplatform.ninja/mcaaweblems",

  socketsURI : "wss://stg-services.trimbleplatform.ninja/sockets/ws",
  loggerURI : "",

  licenseURIv2 : "https://stg-services.trimbleplatform.ninja/licenses/v2",
  authenticationURIv2 : "https://stg-services.trimbleplatform.ninja/authentications/v2",
  featureFlagURI : "https://stg-services.trimbleplatform.ninja/featureflags",

  productSKUs: [{ sku: "Twine" }],
  trialproductSKUs: [{ sku: "Twine" }],

  luckinsURI : "https://stg-services.trimbleplatform.ninja/luckinsservice",
  trimbleEcom: "https://ecom-stg.trimblepaas.com/cart/#/buy?sku=SUB-TRUEST-12M&returnUrl=https%3A%2F%2Fstg-hcui.trimbleplatform.ninja",
  ipServiceURI: "https://api.ipify.org?format=json",
  ampURI: "https://ecom-stg.trimblepaas.com/account",
  regionLocales: <LocalesRecord>{ US: 'en-US' , CA: 'en-US', UK: 'en-GB', CH: 'de-CH' },

  costLibraryURI: "https://stg-services.trimbleplatform.ninja/costlibraries",
  unitURI: "https://stg-services.trimbleplatform.ninja/units",
  wbsURI: "https://stg-services.trimbleplatform.ninja/workbreakdowns",
  logRocketProjectId: "4ozw0m/twine-stg",
  companySettingsURI:  "https://stg-services.trimbleplatform.ninja/companysettings",
  applicationSettingsURI: "https://stg-services.trimbleplatform.ninja/applicationsettings",
  contractManagementURI: "http://test.mep-jasper.com/jasper/legacy/estimating/api",
  contractManagementAppURI: "https://test.mep-jasper.com",

  useWijmo: true,
  wijmoLIC: "Trimble,stg-twine.trimbleplatform.ninja,189333918686117#B0JdcNqVlcQFjbDJHNHVWSG9kRE3UM9J6MjlXTwkmNFJVT82kT4k6NzczRvh7SHdFRXF5KrYmV5VUchdVdHl4LQhTbidHS6MEc8MGZWxmWwFGasFUaVJWSThnVMd6YQhDWZRzavdVc4c4cZF4KrJnbEdFMwA7d4QWbjJEV7t4Ls3GWVN7U7A7cPx6bvZ6UqVkVrl6TzNme5Y4UjNHcMdUVwJURUpEUrMXVCRlcFJDdUhDUHJmWKlHe9R6QBBFUz86T5FGcDFDOjxUSrAHRDRWVwBFOyAnM9F7cvdWYBNmQ48mVh5ETrQlYvoETLFzN5QUSz36ZyUWdEJiOiMlIsICRzYUNwETQiojIIJCLwYzMwcDM8cTO0IicfJye#4Xfd5nIzMEMCJiOiMkIsISZy36Qg2Wbql6ViojIOJyebpjIkJHUiwiI5QjMyYDMgMDMzADMyAjMiojI4J7QiwiIhpmbp9mLtJ7bmRXYsBXZsJWbpJHduUmbpdHdtcGdzJiOiMXbEJCLiUGbi5WayRlI0ISYONkIsIyNxEjN8YDOxkzMzMTO8EjI0ICZJJCL3JSM6BjMwIjI0IiclZnIsU6csFmZ0IiczRmI1pjIs9WQisnOiQkIsISP3c7Spp6NDZXUjN6KtRWaadmVXVVcr3US0pXdSNGZJFGOhlWVrM6QNZEbHZDdshTe4oWel34brdFWBJjdplXRid5Q84WNrQ6VHx6Mt3WQXRGakd7TiZnWN3mUrlkeYtca",
  storeInLocal: false,
  showAptrinsic: true
};

///log rocket account: twine@mxdev.pro
