import { Injectable } from '@angular/core';
import { ContentSearchProvider, SearchParams } from '@hcworkspace/shared/content-search/data-access';
import { SharedContentProvidersLuckinsFeatureModule } from '../shared-content-providers-luckins-feature.module';
import { of } from 'rxjs';

@Injectable({ providedIn: SharedContentProvidersLuckinsFeatureModule })
export class LuckinsSearchProvider implements ContentSearchProvider {

  constructor() { }

  runSearchQuery(searchParams: SearchParams) {
    return of([]);
  }
}
