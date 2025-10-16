import { computed, signal } from '@angular/core';
import { storedSignalOption } from './stored-signal';

export const loginEnvironments = ['pre-prod', 'prod'];

export const loginEnvironment = storedSignalOption('loginEnvironment', loginEnvironments);
const isProdEnv = computed(() => loginEnvironment() === 'prod');

export const livecountUrls = isProdEnv() ? [] : ['https://dev-portal.mepdevelopment.com', 'http://localhost:4300'];

export const livecountUrl = storedSignalOption('livecountUrl', livecountUrls);

export const lcSignalrUrls = isProdEnv() ? [] : ['https://dev-portal.mepdevelopment.com/notifications'];

export const lcSignalrUrl = storedSignalOption('lcSignalrUrl', lcSignalrUrls);

export const lcLegacyApiUrls = isProdEnv()
  ? []
  : [
      'https://dev-portal.mepdevelopment.com',

      'http://localhost:11412',
      'https://dev-services.mepdevelopment.com/lcproxy',
    ];

export const lcLegacyApiUrl = storedSignalOption('lcLegacyApiUrl', lcLegacyApiUrls);

export const lcInternalApiUrls = isProdEnv()
  ? ['https://cloud.api.trimble.com/livecount-internal']
  : [
      'https://cloud.stage.api.trimblecloud.com/livecount-internal-dev',
      'https://cloud.stage.api.trimblecloud.com/livecount-internal-stg',

      'http://localhost:11412/lcproxy/internal',
      'https://dev-services.mepdevelopment.com/lcproxy/internal',
      'https://stg-services.mepdevelopment.com/lcproxy/internal',
    ];

export const lcInternalApiUrl = storedSignalOption('lcInternalApiUrl', lcInternalApiUrls);

export const mepAuthenticationUrl = computed(() =>
  isProdEnv()
    ? 'https://services.trimbleplatform.com/authentications'
    : 'https://dev-services.trimbleplatform.ninja/authentications'
);

export const tidUrl = computed(() => (isProdEnv() ? 'https://id.trimble.com' : 'https://stage.id.trimblecloud.com'));

export const studioTidClientId = computed(() =>
  isProdEnv() ? 'ea7caa8d-6f47-4119-b863-fb87c0f8a735' : 'fb11e674-3481-4b84-b32d-bceb867744f6'
);
export const studioTidClientName = signal('mep-workspace-livecount-studio-localhost');

export const livecountInternalScopeName = computed(() =>
  isProdEnv() ? 'livecount-internal' : 'livecount-internal-dev livecount-internal-stg'
);
export const studioMepAuthProductId = computed(() =>
  isProdEnv() ? 'e68a5185-adb6-489e-9942-1210fc59780f' : '7b0a25ec-f470-475b-8139-50f5e4861269'
);
