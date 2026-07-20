import { InjectionToken } from '@angular/core';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { Observable } from 'rxjs';

export const TRIMBLE_SEARCH_PROVIDER_CONFIGS = new InjectionToken<Observable<ContentSearchProviderConfig[]>>(
  'TRIMBLE_SEARCH_PROVIDER_CONFIGS'
);
