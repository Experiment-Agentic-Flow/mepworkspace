import { signal } from '@angular/core';

export const livecountUrls = [
  'https://dev-portal.mepdevelopment.com',
  'https://stg-portal.mepdevelopment.com',
  'https://livecount.trimble.com',
  'https://livecount.trimble.eu',
  'https://livecount.trimble.co.uk',
];

export const livecountUrl = signal(livecountUrls[0]);

export const mepAuthenticationUrl = signal('https://dev-services.trimbleplatform.ninja/authentications');

export const tidUrl = signal('https://stage.id.trimblecloud.com');

export const studioTidClientId = signal('3ed728f3-6447-4ac6-b315-ac8c2b141c7f');
export const studioTidClientName = signal('mep-workspace-livecount-localhost');
export const studioMepAuthProductId = signal('7aac7237-b154-4263-85c4-c432e633792e');
