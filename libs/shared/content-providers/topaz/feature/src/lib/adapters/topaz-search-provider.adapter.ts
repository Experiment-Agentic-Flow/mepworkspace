import { Injectable } from "@angular/core";
import {
  ContentSearchProvider,
  SearchParams,
  PagedSearchParams,
  PagedSearchResults
} from "@hcworkspace/shared/content-search/data-access";
import { of, Observable } from "rxjs";
import { TopazSearchService } from '@hcworkspace/shared/content-providers/topaz/data-access'
import { map, mergeMap, toArray, tap } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class TopazSearchProvider implements ContentSearchProvider {
  paginationMode: 'client' | 'server' = 'server';
  pageSize = 60;
  filterCategoriesSupported = false;
  private searchResults = [];

  constructor(private topazSearchService: TopazSearchService) { }

  runPagedSearchQuery(pagedSearchParams: PagedSearchParams): Observable<PagedSearchResults> {

    const startIndex = pagedSearchParams.pageNumber === 1 ? 0 : (pagedSearchParams.pageNumber - 1) * pagedSearchParams.pageSize;

    return this.topazSearchService
      .search({ searchWords: pagedSearchParams.searchTerm, recordCount: pagedSearchParams.pageSize, startRecordIndex: startIndex })
      .pipe(
        tap(results => (this.searchResults = [...results])),
        mergeMap(r => r),
        map(i => ({ id: i.productLineId, ...i })),
        toArray(),
        map(results => ({ data: results.slice(0, pagedSearchParams.pageSize), totalCount: results.length }))
      );
  }
}