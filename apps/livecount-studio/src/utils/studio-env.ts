import { signal } from '@angular/core';

export const livecountUrls = [
  'http://localhost:4300',
  'https://dev-portal.mepdevelopment.com',
  'https://stg-portal.mepdevelopment.com',
  'https://livecount.trimble.com',
  'https://livecount.trimble.eu',
  'https://livecount.trimble.co.uk',
];

export const livecountUrl = signal(livecountUrls[1]);

export const lcInternalApiUrls = [
  'https://localhost:11412/lcproxy/internal',
  'https://dev-services.mepdevelopment.com/lcproxy/internal',
  'https://stg-services.mepdevelopment.com/lcproxy/internal',
  'https://services.trimbleplatform.com/lcproxy/internal',
  'https://euservices.trimbleplatform.com/lcproxy/internal',
];

export const lcInternalApiUrl = signal(lcInternalApiUrls[1]);

export const mepAuthenticationUrl = signal('https://dev-services.trimbleplatform.ninja/authentications');

export const tidUrl = signal('https://stage.id.trimblecloud.com');

export const studioTidClientId = signal('fb11e674-3481-4b84-b32d-bceb867744f6');
export const studioTidClientName = signal('mep-workspace-livecount-studio-localhost');
export const studioMepAuthProductId = signal('7b0a25ec-f470-475b-8139-50f5e4861269');
