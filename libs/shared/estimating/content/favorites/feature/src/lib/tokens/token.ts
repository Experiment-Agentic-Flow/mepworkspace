import { InjectionToken } from '@angular/core';
import { Assembly, Component, ContentProvider, Region } from '@hcworkspace/data-models/estimate-models';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { Observable } from 'rxjs';

export const FAVORITE_LIST_ASSEMBLY_PROVIDERS = new InjectionToken<Observable<ContentProvider<Assembly>[]>>(
  'FAVORITE_LIST_ASSEMBLY_PROVIDERS'
);

export const FAVORITE_LIST_COMPONENT_PROVIDERS = new InjectionToken<Observable<ContentProvider<Component>[]>>(
  'FAVORITE_LIST_COMPONENT_PROVIDERS'
);

export const FAVORITE_LIST_SEARCH_CONFIGS = new InjectionToken<
  (region: Region) => Observable<ContentSearchProviderConfig[]>
>('FAVORITE_LIST_SEARCH_CONFIGS');
