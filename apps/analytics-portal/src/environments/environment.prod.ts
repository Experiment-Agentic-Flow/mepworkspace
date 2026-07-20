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
  // General App Settings
  appName: 'Construction Analytics',
  appId: '5efa5b67-64b4-46c7-bbed-d9680ddbe12a',
  production: true,
  debug: false,
  newRelicScriptPath: 'assets/scripts/newRelicProdScript.js',
  gainsightScriptPath: 'assets/scripts/gainsightProdScript.js',
  showAuthDebug: false,
  tosVersion: '2',
  warningBeforeLogoutLengthInMilliseconds: 300000,
  defaultRouterPath: '/reports',

  // Authentication
  // eslint-disable-next-line max-len
  authenticationUrl: 'https://services.trimbleplatform.com',
  tidUrl: 'https://id.trimble.com',
  clientId: 'eaf38405-9dcf-4105-b141-b809c633d7e4',
  productId: 'dacebbfd-92e5-4f8a-a476-5d7b42f4b7de',
  tidAppName: 'Construction_Analytics_Portal_Prod',
  postLogoutRedirectUri: 'https://constructionanalytics.trimble.com',
  oidcIssuer: 'https://identity.trimble.com',
  oidcRedirectUri: 'https://constructionanalytics.trimble.com/session',
  oidcClientId: '_e5RVCj725HPxRViZ74fmQGffZAa',
  oidcScope: 'openid',
  sessionUrl: 'https://api-usw2.trimblepaas.com/mep_authorizaion-v1.0',
  logoutUrl:
    // eslint-disable-next-line max-len
    'https://identity.trimble.com/i/commonauth?commonAuthLogout=true&type=samlsso&sessionDataKey=E294FEF4A64BF7E14940E2964F78E351&commonAuthCallerPath=https%3A%2F%2Fconstructionanalytics.trimble.com%2Flogin',

  // Feature override flags
  showContactsFeature: false,

  // Web Service Urls
  reportServiceUrl: 'https://cloud.api.trimble.com/constructionanalytics/ReportService/v1/',
  notificationServiceUrl: 'https://cloud.api.trimble.com/constructionanalytics/NotificationService/v1/',
  userServiceUrl: 'https://cloud.api.trimble.com/constructionanalytics/UserService/v1/',
  customerListUrl: 'https://services.trimbleplatform.com/licenses/Customer/list',
  profilesBaseUrl: 'https://cloud.api.trimble.com/access-management/1.0',

  // Reports
  workspaceId: '1d614fce-ed75-44c5-b8cc-bb37bece8575',

  // Version URLs
  portalVersionUrl: 'https://constructionanalytics.trimble.com/version.json',
  notificationVersionUrl: 'https://analyticsnotificationservice.trimbleplatform.net/Service/Health',
  userVersionUrl: 'https://analyticsuserservice.trimbleplatform.net/Service/Health',
  reportsVersionUrl: 'https://analyticsreportservice.trimbleplatform.net/connected/ping',

  //Profile Service Trns
  acceptedConsentTrn: 'trn:profiles:consents:eea6379d-c800-4959-8f4b-0972d0e5aab5',
  rejectedConsentTrn: 'trn:profiles:consents:4cc39e9b-c8d8-494d-965c-9d6413dfccab',

  // Email Settings
  emailApiUrl: 'https://analyticscoreservice.mepdevelopment.net/Email',
  emailFromAddress: 'noreply@trimble.com',
  emailToAddress: 'analytics@trimble.com',
  supportEmailAddress: 'analytics@trimble.com',

  // 3rd Party Keys
  gainsightTagKey: 'AP-M7YDAYZDRIWI-2',
  googleAnalyticsKey: 'G-K0HB39XR85',
  logRocketKey: '60xrnx/trimble-analytics-prod',

  // Report IDs for Home Components

  homeReportIds: {
    manufacturer: {
      engagementTrends: '57e17f22-102c-480b-a0d9-3fa61798f474',
      ads: '9403cca0-1b9f-441c-9a0d-ea5b19337ac4',
      downloads: '37a92d11-0d22-4397-9f51-0cf1152b0b37',
      quotes: '0c53c512-836c-450b-9ea1-31f23a5ffb98',
      search: 'f626ca68-c4ba-4cf6-b535-c07e816246e6',
      models: '413c679d-5cdc-4424-9663-40df7ed399b1',
    },
  },

  reportIds: {
    manufacturer: {
      contentHealth: '100959f7-e890-4f86-92ea-a53c591f8c6f',
      ads: '6228465f-4435-4f52-881e-82b3fefaab15',
      itemSearch: '812cce71-0ecc-4ae6-93dd-69d66957e563',
      downloads: '320285c3-cd08-4c58-a77a-82484efd8b34',
      estimates: 'dad82167-2939-4c57-9018-19fb3d9e4c73',
      quotes: '505bc6fb-393c-46e0-969e-5e74b08df6c8',
      purchaseRequests: '8d1b05d1-b579-404f-af6f-5914f6f592a6',
      models: '5f098fb4-23f7-40fa-898b-a287ee506b44',
    },
    contractor: {
      sysque: '2b9ae69f-f055-4e3d-b93a-439132b80a2e',
      fabShop: 'b9d40ee5-a2c2-4d93-8680-23ed69e95554',
      accubid: 'b248b695-7cce-4e49-aba7-8f0fe3715d10',
      connect2fab: '6777acce-4eec-4af9-80a8-badd71d5f3a3',
    },
    internal: {
      trimbleConstructionContent: '7feb83fc-9384-433b-88f8-d7ebe79810cf',
      trimbleComponents: 'b6ad9f4b-76f5-48f8-9721-f0b0d8ab2004',
      priceHistory: '855132a6-58ae-4a45-949b-31507d969507',
      accountUtility: 'fcb4e11c-e0dc-4a46-8d5e-5ddb54034c63',
      siteAnalytics: 'f01366fc-5829-41dd-bf39-49a2c8f73dc6',
      loginData: '159e5f7a-89ef-45c5-b72c-fb3806f91aa1',
      sysqueActivity: 'f87eb65c-adb2-441b-ac2b-b81c4263a100',
      rawContribution: 'fafc0d8d-ec5e-42e1-a9d3-a80619cdacbc',
      manufacturersGap: '8303ef0a-867b-411f-b388-9154cfe4b7c9',
      manufacturerSegmentation: '131e6558-77a0-4c24-be70-f698fac5a3d2',
      qbr: 'dbd115d6-b100-4d31-8c9c-054a6ad19f60',
      sellerMap: 'a46d3c4d-ee21-43df-90d2-75d68175bfb0',
      contractorPrioritization: '028d5a74-4502-4d73-a361-6e8c1a4fadd7',
      sxQuoteAndOrderSupport: 'ae7c8693-2c31-4e22-82b6-9ef950d86da9',
      //fergusonBuildableContent : '695619cc-9d08-4cec-b65e-01ea9506761c'
    },
  },
};
