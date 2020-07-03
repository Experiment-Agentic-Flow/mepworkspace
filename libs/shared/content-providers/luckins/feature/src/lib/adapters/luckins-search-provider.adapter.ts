import { Injectable, OnDestroy } from '@angular/core';
import { Observable } from 'rxjs';
import { map, mergeMap, toArray, takeWhile } from 'rxjs/operators';
import { ContentSearchProvider, SearchParams, PagedSearchParams, ContentSearchFacade } from '@hcworkspace/shared/content-search/data-access';
import { SharedContentProvidersLuckinsFeatureModule } from '../shared-content-providers-luckins-feature.module';
import { LuckinsSearchService } from '@hcworkspace/shared/content-providers/luckins/data-access';

@Injectable({ providedIn: SharedContentProvidersLuckinsFeatureModule })
export class LuckinsSearchProvider implements ContentSearchProvider, OnDestroy {
  isAlive = true;
  searchResults = [];

  constructor(
    private luckinsSearchService: LuckinsSearchService,
    private contentSearchFacade: ContentSearchFacade
  ) {
    this.contentSearchFacade.searchResults$.pipe(takeWhile(v => this.isAlive))
      .subscribe(searchResults => this.searchResults = searchResults);
  }

  ngOnDestroy(): void {
    this.isAlive = false;
  }

  runSearchQuery(searchParams: SearchParams): Observable<any[]> {
    return this.luckinsSearchService.search({ searchWords: searchParams.searchTerm }).pipe(
      mergeMap(r => r),
      map(i => {
        i.id = i.tsiItemCode;
        return i;
      }),
      toArray()
    );
  };

  runPagedSearchQuery(pagedSearchParams: PagedSearchParams): Observable<any[]> {
    const startIndex = (pagedSearchParams.pageNumber - 1) * pagedSearchParams.pageSize;
    const pageResults = this.searchResults.slice(startIndex, startIndex + pagedSearchParams.pageSize);
    return this.luckinsSearchService.lookupItems(pageResults).pipe(
      mergeMap(r => r),
      map(i => {
        i.id = i.tsiItemCode;
        return i;
      }),
      toArray()
    );
  };
}
