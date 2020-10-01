import { Injectable } from "@angular/core";
import {
  ContentSearchProvider,
  SearchParams
  } from "@hcworkspace/shared/content-search/data-access";
import { Observable } from "rxjs";
import { TopazSearchService } from '@hcworkspace/shared/content-providers/topaz/data-access'
import { map, mergeMap, toArray, tap } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class TopazSearchProvider implements ContentSearchProvider {
  paginationMode: 'client' | 'server' = 'client';
  pageSize = 60;
  filterCategoriesSupported = false;
  private searchResults = [];

  constructor(private topazSearchService: TopazSearchService) { }

  runSearchQuery(searchParams: SearchParams): Observable<any[]> {
    return this.topazSearchService.search({ searchWords: searchParams.searchTerm, recordCount: 1000, startRecordIndex: 0 }).pipe(
      tap(result => (this.searchResults = [...result])),
      mergeMap(r => r),
      map(i => ({ id: i.fittingEntryID, ...i })),
      toArray(),
      map(results => results)
    );
  }
}
