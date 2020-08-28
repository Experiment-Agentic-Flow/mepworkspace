import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map, mergeMap, toArray, tap } from 'rxjs/operators';
import {
  ContentSearchProvider,
  PagedSearchParams,
  PagedSearchResults,
  FilterCategory
} from '@hcworkspace/shared/content-search/data-access';
import { LuckinsSearchService } from '@hcworkspace/shared/content-providers/luckins/data-access';

@Injectable({ providedIn: 'root' })
export class LuckinsSearchProvider implements ContentSearchProvider {
  paginationMode: 'client' | 'server' = 'server';
  pageSize = 60;

  filterCategoriesSupported = true;

  private searchResults = [];

  constructor(private luckinsSearchService: LuckinsSearchService) {}

  runPagedSearchQuery(pagedSearchParams: PagedSearchParams): Observable<PagedSearchResults> {
    if (pagedSearchParams.pageNumber === 1) {
      return this.luckinsSearchService
        .search({ searchWords: pagedSearchParams.searchTerm, pageSize: pagedSearchParams.pageSize })
        .pipe(
          tap(results => (this.searchResults = [...results])),
          mergeMap(r => r),
          map(i => ({ id: i.tsiItemCode, ...i })),
          toArray(),
          map(results => ({ data: results.slice(0, pagedSearchParams.pageSize), totalCount: results.length }))
        );
    }

    const startIndex = (pagedSearchParams.pageNumber - 1) * pagedSearchParams.pageSize;
    const pageResults = this.searchResults.slice(startIndex, startIndex + pagedSearchParams.pageSize);
    return this.luckinsSearchService.lookupItems(pageResults).pipe(
      mergeMap(r => r),
      map(i => ({ id: i.tsiItemCode, ...i })),
      toArray(),
      map(results => ({ data: results, totalCount: this.searchResults.length }))
    );
  };

  loadFilterCategories(): Observable<FilterCategory[]> {
    const drilldownFilters = [
      {
        id: 'manufacturers',
        filterHeading: 'Manufacturers'
      },
      {
        id: 'ranges',
        filterHeading: 'Ranges'
      },
      {
        id: 'commodities',
        filterHeading: 'Commodities'
      }
    ];
    return of(<any>drilldownFilters);
  }
}
