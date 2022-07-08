/*
* Copyright © 2021, Trimble Inc.
* All rights reserved.
*
* The entire contents of this file is protected by U.S. and
* International Copyright Laws. Unauthorized reproduction,
* reverse-engineering, and distribution of all or any portion of
* the code contained in this file is strictly prohibited and may
* result in severe civil and criminal penalties and will be
* prosecuted to the maximum extent possible under the law.
*
* CONFIDENTIALITY
*
* This source code and all resulting intermediate files, as well as the
* application design, are confidential and proprietary trade secrets of
* Trimble Inc.
*/

export const environment = {
  //  General App Settings
  appName: 'Construction Analytics',
  appId: '5efa5b67-64b4-46c7-bbed-d9680ddbe12a',
  workspaceId: '68fef881-5c13-4cd3-b9fc-42f651515f9a',
  production: false,
  debug: true,
  newRelicScriptPath: 'assets/scripts/newRelicDevScript.js',
  gainsightScriptPath: 'assets/scripts/gainsightLocalScript.js',
  showAuthDebug: true,
  tosVersion: '2',
  warningBeforeLogoutLengthInMilliseconds: 300000,
  defaultRouterPath: '/reports',

  // Authorization
  // eslint-disable-next-line max-len
  authenticationUrl: 'https://stg-services.trimbleplatform.ninja',
  clientSecret: '973fc82caf494e98a65bc1e97bdcb256',
  tidUrl: 'https://stage.id.trimblecloud.com',
  clientId: '89128a2d-18ed-44eb-a39d-b6a64d6b4e96',
  productId: '06c38575-9ed9-4bbe-b575-4dc63cf56851',
  tidAppName: 'Construction_Analytics_Portal_Dev',
  postLogoutRedirectUri: 'http://localhost:4200',
  oidcIssuer: 'https://identity-stg.trimble.com',
  oidcClientId: '9F5Ld_fzIo7dyL3YDiBMsAL3D0Qa',
  oidcRedirectUri: 'http://localhost:4200/session',
  oidcScope: 'openid',
  sessionUrl: 'https://api-stg-usw2.trimblepaas.com/mep_authorization_stg-v1.0',
  logoutUrl:
    // eslint-disable-next-line max-len
    'https://identity-stg.trimble.com/i/commonauth?commonAuthLogout=true&type=samlsso&sessionDataKey=E294FEF4A64BF7E14940E2964F78E351&commonAuthCallerPath=http%3A%2F%2Flocalhost%3A4200%2Flogin',

  // Feature override flags
  showContactsFeature: true,

  /*
   * =====================================================================================================
   * NOTE: Only select one set of web service URLs when debugging
   * =====================================================================================================
  */

  // Web Service Urls (When running services on localhast)
  // reportServiceUrl: 'http://localhost:2502/',
  // notificationServiceUrl: 'http://localhost:43839/',
  // userServiceUrl: 'http://localhost:42951/',
  // customerListUrl: 'https://stg-services.trimbleplatform.ninja/licenses/Customer/list'

  // Web Service Urls (Dev Environment)
  reportServiceUrl: 'https://dev-analyticsreportservice.mepdevelopment.net/',
  notificationServiceUrl: 'https://dev-analyticsnotificationservice.mepdevelopment.net/',
  userServiceUrl: 'https://dev-analyticsuserservice.mepdevelopment.net/',
  customerListUrl: 'https://stg-services.trimbleplatform.ninja/licenses/Customer/list',
  profilesBaseUrl: 'https://cloud.stage.api.trimblecloud.com/tcloud-profiles-stage/1.0',

  /*
   * =====================================================================================================
   * NOTE: Only select one set of versions when debugging (Use the same environment as web services above)
   * =====================================================================================================
  */

  // Version URLs (Localhost)
  // portalVersionUrl: 'http://localhost:4200/assets/data/version.json',
  // notificationVersionUrl: 'http://localhost:4200/assets/data/notificationVersion.json',
  // userVersionUrl: 'http://localhost:4200/assets/data/userVersion.json',
  // reportsVersionUrl: 'http://localhost:4200/assets/data/reportsVersion.json',

  // Version URLs (Dev Environment)
  portalVersionUrl: 'https://dev-analyticsportal.mepdevelopment.net/version.json',
  notificationVersionUrl: 'https://dev-analyticsnotificationservice.mepdevelopment.net/Service/Health',
  userVersionUrl: 'https://dev-analyticsuserservice.mepdevelopment.net/Service/Health',
  reportsVersionUrl: 'https://dev-analyticsreportservice.mepdevelopment.net/Service/Health',

  //Profile Service Trns
  acceptedConsentTrn: 'trn:profiles:consents:c4aca45e-38f6-422a-adf0-06b92b384741',
  rejectedConsentTrn: 'trn:profiles:consents:afc35286-9053-4edf-9eb5-678bfd9ec52e',

  // Email Settings
  emailApiUrl: 'http://localhost:49762/Email',
  emailFromAddress: 'noreply@trimble.com',
  emailToAddress: 'analytics-testing-ug@trimble.com',
  supportEmailAddress: 'analytics@trimble.com',

  // 3rd Party Keys
  gainsightTagKey: 'AP-M7YDAYZDRIWI-2-4',
  googleAnalyticsKey: 'UA-164176717-3',
  logRocketKey: '60xrnx/trimble-analytics',

  // Report IDs for Home Components

  homeReportIds: {
    manufacturer: {
      ads: '427f0abf-9fed-4bab-81af-de208703ca79',
      downloads: '966fa176-7b2b-45a1-b44f-e219ca3c31d0',
      marketShare: '676df841-8d4d-40d0-aaf5-d979642932fd',
      quoteLosses: '9497e9d8-52b3-49cb-8505-fe133d66a4c9',
      quoteWins: '9de0234c-86ba-4cf9-8147-4a375b3f8bfe',
      score: '982a1de6-2a10-4a48-82ef-de3e1c46d147',
      search: 'baa38f06-e148-4293-9d7d-fd2360e4c4e4',
      engagementTrends: '491b292c-dfcc-4450-9195-c28e5b0012d9'
    }
  },

  alertReportIds: {
    ads: '6b4e2724-5ad1-4ae1-871f-1d38a99a231e'
  },

  reportIds: {
    manufacturer: {
      ads: 'ec6c80b0-2485-4efc-8349-4af41533c32f',
      itemSearch: 'c1f8a74c-6e1f-4ec0-8ee6-91b05b1b7995',
      downloads: '3b77eb2a-dd05-4068-a315-7aa55c693de3',
      marketShare: '57cfe406-e51f-4442-8d6b-785c338d41c4',
      estimates: 'dbc3899e-18c7-4222-a11b-6a2996b5fa05',
      quotes: 'c503fad1-c5be-49f3-b277-cf4b2410bbe7',
      projectInsights: '38feed23-0489-4e02-af25-3b6923d17bb9',
      models: '4f8e966a-d743-430d-831d-5e3e9cafcff9'
    },
    contractor: {
      sysque: '865a9159-dab8-43cb-8124-69c27e44a402',
      mepContent: '443247a1-8107-41e6-91b7-4a9df494c4b7',
      fabShop: '3d22e6f2-0111-44a6-8fc7-d751927f1004'
    },
    internal: {
      trimbleComponents: 'f9699c1f-025b-4e43-b654-1fe9a7e26308',
      accountUtility: 'bf149c41-482e-4de6-89aa-315b7040b3d8',
      siteAnalytics: 'c322a132-9682-440d-8c39-bb20254aa902',
      loginData: 'aab5237a-103f-4373-ad44-2c3fe5bbe6e9',
      sysqueActivity: '76d8d394-474d-455b-8c60-e8eac0134da3',
      rawContribution: '6b17438a-d868-4041-b0e2-5f3e8e5f94bb',
      manufacturersGap: '5dbe19d1-76bd-43e7-a266-638c8466b1e9',
      qbr: 'b07f5360-253c-4ce7-a9cf-bde129a0e190'
    }
  }
};
