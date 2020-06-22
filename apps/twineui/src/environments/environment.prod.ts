import { LocalesRecord } from "@hcworkspace/data-models/estimate-models";

export const environment = {
  env: "prod",
  production: true,
  showToasts: false,
  isUnitTestEnvironment : false,
  tpassUrl : "https://identity.trimble.com/i/oauth2/authorize?scope=openid&response_type=code&redirect_uri=",
  redirectUrl : "https://prod-twine.trimbleplatform.com/login",
  clientIdQ : "&client_id=",
  consumerKey : "BpkguJEYxn2I_xbBhy8FPU535REa",
  productId : "47168edb-a886-48f7-9ee0-36f2a6093577",
  logoutUrl : "https://identity.trimble.com/i/commonauth?commonAuthLogout=true&type=samlsso&sessionDataKey=E294FEF4A64BF7E14940E2964F78E351&commonAuthCallerPath=https%3A%2F%2Ftwine.trimbleplatform.com%3A%2Flogin",
  authenticationURI : "https://services.trimbleplatform.com/authentications",
  licenseURI : "https://services.trimbleplatform.com/licenses",
  estimateURI : "https://services.trimbleplatform.com/estimates/estimate",
  consumerURI : "https://services.trimbleplatform.com/estimates/consumer",
  picklistURI : "https://services.trimbleplatform.com/estimates/picklist/v2",
  systemURI : "https://services.trimbleplatform.com/estimates/system/v2",
  honeycombProductSKU : "HON-LCC-PROD-D",
  takeoffURI : "https://services.trimbleplatform.com/takeoffs/v2/takeoff",
  toolsURI : "toolsuri-goes-here",
  settingsURI : "settingsuri-goes-here",
  drawingsURI : "https://services.trimbleplatform.com/drawings",
  drawingScalesURI : "https://services.trimbleplatform.com/canvasutilities",
  closeoutURI : "https://services.trimbleplatform.com/closeouts",
  drawingConvertURI : "https://services.trimbleplatform.com/conversions",
  summaryURI : "https://services.trimbleplatform.com/summaries/summary",
  pricingUpdateURI : "https://services.trimbleplatform.com/priceupdates",
  mcaaWebLemURI : "https://services.trimbleplatform.com/mcaaweblems",

  socketsURI : "wss://services.trimbleplatform.com/sockets/ws",
  loggerURI : "",

  licenseURIv2 : "https://services.trimbleplatform.com/licenses/v2",
  authenticationURIv2 : "https://services.trimbleplatform.com/authentications/v2",
  featureFlagURI : "https://services.trimbleplatform.com/featureflags",

  productSKUs: [{ sku: "Twine" }],
  trialproductSKUs: [{ sku: "Twine" }],

  luckinsURI : "https://services.trimbleplatform.com/luckinsservice",
  trimbleEcom: "https://ecom-prd.trimblepaas.com/cart/#/buy?sku=SUB-TRUEST-12M&returnUrl=https%3A%2F%2Ftruest.trimble.com",
  ipServiceURI: "https://api.ipify.org?format=json",
  ampURI: "https://ecom-prd.trimblepaas.com/account",
  regionLocales: <LocalesRecord>{ US: 'en-US' , CA: 'en-US', UK: 'en-GB', CH: 'de-CH' },

  costLibraryURI: "https://services.trimbleplatform.com/costlibraries",
  unitURI: "https://services.trimbleplatform.com/units",
  wbsURI: "https://services.trimbleplatform.com/workbreakdowns",

  logRocketProjectId: "zszmdn/twine-prod",
  companySettingsURI:  "https://services.trimbleplatform.ninja/companysettings",
  applicationSettingsURI: "https://services.trimbleplatform.ninja/applicationsettings",
  contractManagementURI: "http://test.mep-jasper.com/jasper/legacy/estimating/api",
  contractManagementAppURI: "https://test.mep-jasper.com",

  useWijmo: true,
  wijmoLIC: "Trimble,prod-twine.trimbleplatform.com,189333918686117#B0MpKQUtET8MFZ7lVN0hndzsiSlVTV996NZlHWGFzULdUTFNUMMFlWB5UWrlWelh6UmxEMFJlMPRmNMVkdttmeFdGSzdXNjZVcQFXaIhVTrRHcYhnRjZGV7gTaFhzc4V4UBRXUxV6QZFURvBlU6BTVPJneWZ5SWZmayEmbJplTQZnY6tENmlFeDlUcOtySp9kN8M5dSRlTyJnalF4S48WQYhEbmh4Vt9WVW3GThFEb6M6Nap7TNFFbvlDdx9mShZWZ9FXW9lnWMFzYQNWRwlGewgncRZUQOF4TlNGRBFFMK3mQzgXRhN4ThlDZw3ybTBjTqhUUL9kI0IyUiwiIFhjNBNTQ4cjI0ICSiwSOwMjNwEDN7cTM0IicfJye35XX3JyMDBjQiojIDJCLiUmcvNEIv5mapdlI0IiTis7W0ICZyBlIsICN4YjM6ADIzAzMwAjMwIjI0ICdyNkIsISbvNmLtJ7bmRXYsBXZsJWbpJHduUmbpdHdtQ6byBnI0IyctRkIsISZsJWbpJHViojIh94QiwiI7ETM6gjN8ETOzMzM9gTMiojIklkIs4nIxYHMyAjMiojIyVmdiwSZzxWYmpjIyNHZisnOiwmbBJye0ICRiwiI34zdadXTXljZndlQ5Z7ZDVFe8sSQkN7MkBTMhRjd4h5TahmVkVDVq5kVztCTIJ6NnZEM0F5My4EUDZVe6oUOKhkd42EO5cTSyQXYzIWVJZWOD3Ua4NlclJka4IkYGBXedBbR",
  storeInLocal: false,
  showAptrinsic: true

};

///log rocket account: twine@raj.mxdev.pro
