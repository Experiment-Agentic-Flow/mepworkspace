/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// This file can be replaced during build by using the `fileReplacements` array.
// `ng build --prod` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
  production: false,
  apiUrl: 'https://stg-mepschemadataservice.mepdevelopment.com/api/v1/',
  trimbleIdentityUrl:
    'https://identity-stg.trimble.com/userinfo-v2?schema=openid'
};
