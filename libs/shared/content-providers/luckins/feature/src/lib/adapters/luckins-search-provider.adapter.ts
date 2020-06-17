import { Injectable } from '@angular/core';
import { ContentSearchProvider, SearchParams } from '@hcworkspace/shared/content-search/data-access';
import { SharedContentProvidersLuckinsFeatureModule } from '../shared-content-providers-luckins-feature.module';
import { LuckinsContentSearchService } from '@hcworkspace/shared/content-providers/luckins/data-access';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';

@Injectable({ providedIn: SharedContentProvidersLuckinsFeatureModule })
export class LuckinsSearchProvider implements ContentSearchProvider {
  constructor(private searchService: LuckinsContentSearchService) {}

  runSearchQuery(searchParams: SearchParams): Observable<any[]> {
    return this.searchService.search(searchParams).pipe(map(results => results.slice(0, 5)));
  }
}
