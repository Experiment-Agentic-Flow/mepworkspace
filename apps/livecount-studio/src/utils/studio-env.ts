import { signal } from '@angular/core';

// URLs for STG and PROD are currently disabled because CORS or PROD authorization are not set up yet.

export const livecountUrls = [
  'http://localhost:4300',
  'https://dev-portal.mepdevelopment.com',
  // 'https://stg-portal.mepdevelopment.com',
  // 'https://livecount.trimble.com',
  // 'https://livecount.trimble.eu',
  // 'https://livecount.trimble.co.uk',
];

export const livecountUrl = signal(livecountUrls[1]);

export const lcSignalrUrls = [
  'https://dev-portal.mepdevelopment.com/notifications',
  // 'https://stg-portal.mepdevelopment.com/notifications',
  // 'https://livecount.trimble.com/notifications',
  // 'https://livecount.trimble.eu/notifications',
  // 'https://livecount.trimble.co.uk/notifications',
];

export const lcSignalrUrl = signal(lcSignalrUrls[0]);

export const lcLegacyApiUrls = [
  // these URLs redirect to LC Proxy, this is how Accubid calls them
  'https://dev-portal.mepdevelopment.com',
  // 'https://stg-portal.mepdevelopment.com',
  // 'https://livecount.trimble.com',
  // 'https://livecount.trimble.eu',
  // 'https://livecount.trimble.co.uk',

  // LC Proxy local
  'https://localhost:11412',

  // direct LC Proxy URLs
  'https://dev-services.mepdevelopment.com/lcproxy',
  // 'https://stg-services.mepdevelopment.com/lcproxy',
  // 'https://services.trimbleplatform.com/lcproxy',
  // 'https://euservices.trimbleplatform.com/lcproxy',
];

export const lcLegacyApiUrl = signal(lcLegacyApiUrls[0]);

export const lcInternalJobsV1ApiUrls = [
  'https://localhost:11412/lcproxy/internal/v1/jobs',
  'https://cloud.dev.api.trimblecloud.com/estimation-mep/jobs/v1',
  'https://dev-services.mepdevelopment.com/lcproxy/internal/v1/jobs',
  //'https://cloud.stage.api.trimblecloud.com/estimation-mep/jobs/v1',
  //'https://stg-services.mepdevelopment.com/lcproxy/internal/v1/jobs',
  //'https://services.trimbleplatform.com/lcproxy/internal/v1/jobs',
  // 'https://euservices.trimbleplatform.com/lcproxy/internal/v1/jobs',
];

export const lcInternalJobsV1ApiUrl = signal(lcInternalJobsV1ApiUrls[1]);

export const lcInternalMeasurementsV1ApiUrls = [
  'https://localhost:11412/lcproxy/internal/v1/measurements',
  'https://cloud.dev.api.trimblecloud.com/estimation-mep/measurements/v1',
  'https://dev-services.mepdevelopment.com/lcproxy/internal/v1/measurements',
  //'https://cloud.stage.api.trimblecloud.com/estimation-mep/measurements/v1',
  //'https://stg-services.mepdevelopment.com/lcproxy/internal/v1/measurements',
  //'https://services.trimbleplatform.com/lcproxy/internal/v1/measurements',
  // 'https://euservices.trimbleplatform.com/lcproxy/internal/v1/measurements',
];

export const lcInternalMeasurementsV1ApiUrl = signal(lcInternalMeasurementsV1ApiUrls[1]);

export const mepAuthenticationUrl = signal('https://dev-services.trimbleplatform.ninja/authentications');

export const tidUrl = signal('https://stage.id.trimblecloud.com');

export const studioTidClientId = signal('fb11e674-3481-4b84-b32d-bceb867744f6');
export const studioTidClientName = signal('mep-workspace-livecount-studio-localhost');
export const lcInternalJobsV1DevScopeName = signal('internal-jobs-dev');
export const lcInternalMeasurementsV1DevScopeName = signal('internal-measurements-dev');
export const studioMepAuthProductId = signal('7b0a25ec-f470-475b-8139-50f5e4861269');
