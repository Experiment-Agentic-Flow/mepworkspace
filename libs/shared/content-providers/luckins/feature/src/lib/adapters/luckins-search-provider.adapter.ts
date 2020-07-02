import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ContentSearchProvider, SearchParams, PagedSearchParams } from '@hcworkspace/shared/content-search/data-access';
import { SharedContentProvidersLuckinsFeatureModule } from '../shared-content-providers-luckins-feature.module';
import { LuckinsSearchService } from '@hcworkspace/shared/content-providers/luckins/data-access';

@Injectable({ providedIn: SharedContentProvidersLuckinsFeatureModule })
export class LuckinsSearchProvider implements ContentSearchProvider {
  constructor(private luckinsSearchService: LuckinsSearchService) { }

  runSearchQuery(searchParams: SearchParams): Observable<any[]> {
    return this.luckinsSearchService.search({ searchWords: searchParams.searchTerm }).pipe(
    );
  }

  runPagedSearchQuery(pagedSearchParams: PagedSearchParams): Observable<any[]> {
    //!!!TODO: build partial array to load. This will be returned completed, and the search results updated in the reducer.
    return this.luckinsSearchService.lookupItems([]).pipe(
    );
  }
}
