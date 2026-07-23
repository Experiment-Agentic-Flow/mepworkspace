import { InjectionToken } from '@angular/core';
import { Assembly, Component, ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { Observable } from 'rxjs';

export const FAVORITE_LIST_ASSEMBLY_PROVIDERS = new InjectionToken<Observable<ContentProvider<Assembly>[]>>(
  'FAVORITE_LIST_ASSEMBLY_PROVIDERS'
);

export const FAVORITE_LIST_COMPONENT_PROVIDERS = new InjectionToken<Observable<ContentProvider<Component>[]>>(
  'FAVORITE_LIST_COMPONENT_PROVIDERS'
);