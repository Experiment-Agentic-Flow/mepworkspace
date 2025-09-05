import { computed, signal } from '@angular/core';

// URLs for STG and PROD are currently disabled because CORS or PROD authorization are not set up yet.

export const livecountUrls = ['http://localhost:4300', 'https://dev-portal.mepdevelopment.com'];

export const livecountUrl = signal(livecountUrls[1]);

export const lcSignalrUrls = ['https://dev-portal.mepdevelopment.com/notifications'];

export const lcSignalrUrl = signal(lcSignalrUrls[0]);

export const lcLegacyApiUrls = [
  'https://dev-portal.mepdevelopment.com',

  'http://localhost:11412',
  'https://dev-services.mepdevelopment.com/lcproxy',
];

export const lcLegacyApiUrl = signal(lcLegacyApiUrls[0]);

export const lcInternalApiUrls = [
  'https://cloud.stage.api.trimblecloud.com/livecount-internal-dev',
  'https://cloud.stage.api.trimblecloud.com/livecount-internal-stg',

  'http://localhost:11412/lcproxy/internal',
  'https://dev-services.mepdevelopment.com/lcproxy/internal',
  'https://stg-services.mepdevelopment.com/lcproxy/internal',
];

export const lcInternalApiUrl = signal(lcInternalApiUrls[0]);

export const mepAuthenticationUrl = signal('https://dev-services.trimbleplatform.ninja/authentications');

export const tidUrl = signal('https://stage.id.trimblecloud.com');

export const studioTidClientId = signal('fb11e674-3481-4b84-b32d-bceb867744f6');
export const studioTidClientName = signal('mep-workspace-livecount-studio-localhost');
export const livecountInternalDevScopeName = signal('livecount-internal-dev livecount-internal-stg');
export const studioMepAuthProductId = signal('7b0a25ec-f470-475b-8139-50f5e4861269');
