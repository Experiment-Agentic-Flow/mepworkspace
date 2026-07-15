import { computed, signal } from '@angular/core';
import { storedSignalOption } from './stored-signal';

export const loginEnvironments = ['pre-prod', 'prod'] as const;

export const loginEnvironment = storedSignalOption('loginEnvironment', loginEnvironments);
const isProdEnv = computed(() => loginEnvironment() === 'prod');

export const livecountUrls = isProdEnv()
  ? ([''] as const)
  : (['https://dev-portal.mepdevelopment.com', 'http://localhost:4300'] as const);

export const livecountUrl = storedSignalOption('livecountUrl', livecountUrls);

export const lcMessageProtocols = ['SignalR', 'WebView / iframe'] as const;
export const lcMessageProtocol = storedSignalOption('lcMessageProtocol', lcMessageProtocols);

export const lcSignalrUrls = isProdEnv()
  ? ([''] as const)
  : (['https://dev-portal.mepdevelopment.com/notifications'] as const);

export const lcSignalrUrl = storedSignalOption('lcSignalrUrl', lcSignalrUrls);

export const lcLegacyApiUrls = isProdEnv()
  ? ([''] as const)
  : ([
      'https://dev-portal.mepdevelopment.com',

      'http://localhost:11412',
      'https://dev-services.mepdevelopment.com/lcproxy',
    ] as const);

export const lcLegacyApiUrl = storedSignalOption('lcLegacyApiUrl', lcLegacyApiUrls);

export const lcInternalApiUrls = isProdEnv()
  ? (['https://cloud.api.trimble.com/livecount-internal'] as const)
  : ([
      'https://cloud.stage.api.trimblecloud.com/livecount-internal-dev',
      'https://cloud.stage.api.trimblecloud.com/livecount-internal-stg',

      'http://localhost:11412/lcproxy/internal',
      'https://dev-services.mepdevelopment.com/lcproxy/internal',
      'https://stg-services.mepdevelopment.com/lcproxy/internal',
    ] as const);

export const lcInternalApiUrl = storedSignalOption('lcInternalApiUrl', lcInternalApiUrls);

export const deleteServiceRootUrls = isProdEnv()
  ? (['http://localhost:47162/conversion'] as const)
  : ([
      'http://localhost:47162/conversion',
      'https://dev-services.trimbleplatform.ninja/conversion',
      'http://localhost:29791/drawings',
      'https://dev-services.trimbleplatform.ninja/drawings',
    ] as const);

export const deleteServiceRootUrl = storedSignalOption('deleteServiceRootUrl', deleteServiceRootUrls);

export const migrateLayersServiceRootUrls = isProdEnv()
  ? (['http://localhost:12485/annotations', 'https://services.trimbleplatform.com/annotations'] as const)
  : ([
      'http://localhost:12485/annotations',
      'https://dev-services.trimbleplatform.ninja/annotations',
      'https://stg-services.trimbleplatform.ninja/annotations',
    ] as const);

export const migrateLayersServiceRootUrl = storedSignalOption(
  'migrateLayersServiceRootUrl',
  migrateLayersServiceRootUrls
);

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
