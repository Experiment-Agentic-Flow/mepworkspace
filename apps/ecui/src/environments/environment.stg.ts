import { LicenseType } from "../../../../libs/shared/mep-license-v3/model/src";

export const environment = {
  env: 'stg',
  production: true,
  showToasts: false,
  isUnitTestEnvironment: false,
  tpassUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=twineui_stg_v4:all+openid&response_type=code&redirect_uri=',
  redirectUrl: 'https://stg-ecui.trimbleplatform.ninja/login',
  clientIdQ: '&client_id=',
  consumerKey: '82651a5a-a733-4047-a889-afe79f58a72e',
  productId: 'd78c884b-4f40-421a-a542-6b36d7e13ba8',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout?id_token_hint=',
  logoutRedirectUrl: '&post_logout_redirect_uri=',
  authenticationURI: 'https://stg-services.trimbleplatform.ninja/authentications/v3',
  refreshAuthenticationURI: 'https://stg-services.trimbleplatform.ninja/authentications/v3/Authentication/refresh/',
  authorizationURI: 'https://stg-services.trimbleplatform.ninja/authorizations',
  licenseURI: 'https://stg-services.trimbleplatform.ninja/licenses/V3',
  estimateURI: 'https://stg-services.trimbleplatform.ninja/estimates/estimate',
  takeoffURI: 'https://stg-services.trimbleplatform.ninja/takeoffs/v2/takeoff',
  batchTakeoffURI: 'https://stg-services.trimbleplatform.ninja/takeoffs/v2/batchtakeoff',
  featureFlagURI: 'https://stg-services.trimbleplatform.ninja/featureflags',
  projectURI: 'https://stg-services.trimbleplatform.ninja/projects',
  costLibraryURI: 'https://stg-services.trimbleplatform.ninja/costlibraries',
  unitURI: 'https://stg-services.trimbleplatform.ninja/units',
  wbsURI: 'https://stg-services.trimbleplatform.ninja/workbreakdowns',
  formulaEngineURI: 'https://stg-services.trimbleplatform.ninja/formulas',
  estimateTotalsURI: 'https://stg-services.trimbleplatform.ninja/estimatetotals',
  applicationSettingsURI: 'https://stg-services.trimbleplatform.ninja/applicationsettings',
  estimateItemURI: 'https://stg-services.trimbleplatform.ninja/constructestimateitem',

  aptrinsicKey: 'AP-KX74ADFFEOFX-2-2',
  logRocketProjectId: 'nrtgow/estimationconstructstg',
  coreFeature: 'FEA-SUB-EST-GC-BASE',
  licenseType: 'EmsNamed',
  useWijmo: true,
  wijmoLIC:
  'dev-ecui.trimbleplatform.ninja|stg-ecui.trimbleplatform.ninja,273519269422978#B0VYLZzL6Q7TxkDNsRHO9MWWPpGVnFTbTVVYmJUM7RESClmVFFjVzgleBx6aYR5KBJ7dldkbJNGSapVaUBXRNJHU8InVxRUQ6dXeidzLxJ7LTpVYvQTboBDTYV4KJVHTmFVdzAVT9JlQWJmdtdkR7EXaB54ShR7L0pXOzEkT82UdrIVSsh6ZGt6NMZGc9FnWNBTMxZzdwoEMC96cRB7Rrl5VzJ7MapVYWpXWv44NLdkZXVnbPlncBNzVa94MSNEZvwkesJka996MkRFUmBzSV5kcTJ5YhFHWn9WdQFXOUZDcq3iNCdUZSdnMFB5NrpnUxFjNvkTMHJnSxN6NvFlcRt4VLJGdyhEdydTMzFUQiojITJCLiYDN7QTR4U4NiojIIJCL8cjM8cTM4IzN0IicfJye35XX3JyMDBjQiojIDJCLiUmcvNEIv5mapdlI0IiTis7W0ICZyBlIsISN5kzM5ADI9AjNwIjMwIjI0ICdyNkIsISYq9Wau9Sby3mZ4FGbwVGbi5WayRnLpV7Yl5yZ4NHLhpmbp9mLtJ7bmRXYsBXZsJWbpJHdukWdjVWL6VGZiojIz5GRiwiIuMmbJBCLlxmYtlmcUJiOiEmTDJCLigzN9IjM4kjNykTM5MzNyIiOiQWSiwSfdtlOicGbmJCLiEjdyIDMyIiOiIXZ6JCLlNHbhZmOiI7ckJye0ICbuFkI1pjIEJCLi4TPRFHcHxUcVdlMxcVZFNHTylEax9mQ4VXZnhDewtkeLp7UY3iWHZmdGBlQVJ6KTJHZl96LPtWRrcjUahDarJzcUN6SpRVd44XNwA',
  storeInLocal: false,
  showAptrinsic: true,
  setIdleTimeoutMinutes: 240,
  licenseFeatures: [{ coreFeature: 'FEA-SUB-EST-GC-BASE', licenseType: LicenseType.EmsNamed }],
  applicationHome: 'libraries',
  regionLocales: { US: 'en-US',CA: '', UK: '', CH: '' },
  termsURI: 'https://stg-services.trimbleplatform.ninja/termsofservices',
  termsCommonTag: 'MEP-COMMON'
};

///log rocket account: twine@mxdev.pro
