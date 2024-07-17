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
  appName: 'Content Command Portal',
  appId: '',
  workspaceId: '',
  production: false,
  debug: true,
  newRelicScriptPath: '',
  gainsightScriptPath: '',
  showAuthDebug: true,
  tosVersion: '2',
  warningBeforeLogoutLengthInMilliseconds: 300000,
  type: 'dev',
  region: 'NA',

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

};
