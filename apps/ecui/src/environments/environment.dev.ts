import { LicenseType } from "../../../../libs/shared/mep-license-v3/model/src";

export const environment = {
  env: 'dev',
  isUnitTestEnvironment: false,
  production: true,
  showToasts: false,
  tpassUrl:
    'https://stage.id.trimblecloud.com/oauth/authorize?scope=twineui_dev_v4:all+openid&response_type=code&redirect_uri=',
  redirectUrl: 'https://dev-ecui.trimbleplatform.ninja/login',
  clientIdQ: '&client_id=',
  consumerKey: '8ca04dc6-a1cb-4942-b751-c4543e5bd9b9',
  productId: '92295166-2d31-4d61-a8df-c3d62793c311',
  logoutUrl: 'https://stage.id.trimblecloud.com/oauth/logout?id_token_hint=',
  logoutRedirectUrl: '&post_logout_redirect_uri=',
  authenticationURI: 'https://dev-services.trimbleplatform.ninja/authentications/v3',
  refreshAuthenticationURI: 'https://dev-services.trimbleplatform.ninja/authentications/v3/Authentication/refresh/',
  authorizationURI: 'https://dev-services.trimbleplatform.ninja/authorizations',
  licenseURI: 'https://dev-services.trimbleplatform.ninja/licenses/V3',
  takeoffURI: 'https://dev-services.trimbleplatform.ninja/takeoffs/v2/takeoff',
  batchTakeoffURI: 'https://dev-services.trimbleplatform.ninja/takeoffs/v2/batchtakeoff',
  estimateURI: 'https://dev-services.trimbleplatform.ninja/estimates/estimate',
  featureFlagURI: 'https://dev-services.trimbleplatform.ninja/featureflags',
  projectURI: 'https://dev-services.trimbleplatform.ninja/projects',
  costLibraryURI: 'https://dev-services.trimbleplatform.ninja/costlibraries',
  unitURI: 'https://dev-services.trimbleplatform.ninja/units',
  wbsURI: 'https://dev-services.trimbleplatform.ninja/workbreakdowns',
  formulaEngineURI: 'https://dev-services.trimbleplatform.ninja/formulas',
  estimateTotalsURI: 'https://dev-services.trimbleplatform.ninja/estimatetotals',
  applicationSettingsURI: 'https://dev-services.trimbleplatform.ninja/applicationsettings',
  estimateItemURI: 'https://dev-services.trimbleplatform.ninja/constructestimateitem',

  aptrinsicKey: 'AP-KX74ADFFEOFX-2-3',
  logRocketProjectId: 'nrtgow/estimationconstructloc',
  // To enable logrocket in dev, uncomment the below line
  // logRocketProjectId: 'nrtgow/estimationconstructdev',
  coreFeature: 'FEA-SUB-EST-GC-BASE',
  licenseType: 'EmsNamed',
  useWijmo: true,
  wijmoLIC:
  'dev-ecui.trimbleplatform.ninja|stg-ecui.trimbleplatform.ninja,273519269422978#B0VYLZzL6Q7TxkDNsRHO9MWWPpGVnFTbTVVYmJUM7RESClmVFFjVzgleBx6aYR5KBJ7dldkbJNGSapVaUBXRNJHU8InVxRUQ6dXeidzLxJ7LTpVYvQTboBDTYV4KJVHTmFVdzAVT9JlQWJmdtdkR7EXaB54ShR7L0pXOzEkT82UdrIVSsh6ZGt6NMZGc9FnWNBTMxZzdwoEMC96cRB7Rrl5VzJ7MapVYWpXWv44NLdkZXVnbPlncBNzVa94MSNEZvwkesJka996MkRFUmBzSV5kcTJ5YhFHWn9WdQFXOUZDcq3iNCdUZSdnMFB5NrpnUxFjNvkTMHJnSxN6NvFlcRt4VLJGdyhEdydTMzFUQiojITJCLiYDN7QTR4U4NiojIIJCL8cjM8cTM4IzN0IicfJye35XX3JyMDBjQiojIDJCLiUmcvNEIv5mapdlI0IiTis7W0ICZyBlIsISN5kzM5ADI9AjNwIjMwIjI0ICdyNkIsISYq9Wau9Sby3mZ4FGbwVGbi5WayRnLpV7Yl5yZ4NHLhpmbp9mLtJ7bmRXYsBXZsJWbpJHdukWdjVWL6VGZiojIz5GRiwiIuMmbJBCLlxmYtlmcUJiOiEmTDJCLigzN9IjM4kjNykTM5MzNyIiOiQWSiwSfdtlOicGbmJCLiEjdyIDMyIiOiIXZ6JCLlNHbhZmOiI7ckJye0ICbuFkI1pjIEJCLi4TPRFHcHxUcVdlMxcVZFNHTylEax9mQ4VXZnhDewtkeLp7UY3iWHZmdGBlQVJ6KTJHZl96LPtWRrcjUahDarJzcUN6SpRVd44XNwA',
  storeInLocal: true,
  showAptrinsic: true,
  setIdleTimeoutMinutes: 240,
  licenseFeatures: [{ coreFeature: 'FEA-SUB-EST-GC-BASE', licenseType: LicenseType.EmsNamed }],
  applicationHome: 'libraries',
  regionLocales: { US: 'en-US',CA: '', UK: '', CH: '' },
  termsURI: 'https://dev-services.trimbleplatform.ninja/termsofservices',
  termsCommonTag: 'MEP-COMMON'
};
///log rocket account: vasistan account
