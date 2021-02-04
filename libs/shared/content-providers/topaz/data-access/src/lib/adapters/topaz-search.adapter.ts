import { Injectable } from "@angular/core";
import {
  ContentSearchAdapter,
  SearchParams,
  SearchResults
  } from "@hcworkspace/shared/content-search/data-access";
import { Observable } from "rxjs";
import { map, mergeMap, toArray } from 'rxjs/operators';
import { TopazSearchService } from "../services/topaz-search.service";
import { SharedContentProvidersTopazDataAccessModule } from "../shared-content-providers-topaz-data-access.module";

@Injectable({ providedIn: SharedContentProvidersTopazDataAccessModule })
export class TopazSearchAdapter implements ContentSearchAdapter {
  paginationMode: 'client' | 'server' = 'client';
  filterCategoriesSupported = false;

  constructor(private topazSearchService: TopazSearchService) { }

  runSearchQuery(searchParams: SearchParams): Observable<SearchResults> {
    return this.topazSearchService.search({ searchWords: searchParams.searchTerm, recordCount: 1000, startRecordIndex: 0 }).pipe(
      mergeMap(r => r),
      map(i => ({ id: i.fittingEntryID, ...i })),
      toArray(),
      map(results => ({ data: results}))
    );
  }
}
