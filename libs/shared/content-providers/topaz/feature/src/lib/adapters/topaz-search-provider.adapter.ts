import { Injectable } from "@angular/core";
import {
  ContentSearchProvider,
  SearchParams,
  SearchResults
  } from "@hcworkspace/shared/content-search/data-access";
import { Observable } from "rxjs";
import { TopazSearchService } from '@hcworkspace/shared/content-providers/topaz/data-access'
import { map, mergeMap, toArray, tap } from 'rxjs/operators';
import { SharedContentProvidersTopazFeatureModule } from "../shared-content-providers-topaz-feature.module";

@Injectable({ providedIn: SharedContentProvidersTopazFeatureModule })
export class TopazSearchProvider implements ContentSearchProvider {
  paginationMode: 'client' | 'server' = 'client';
  filterCategoriesSupported = false;
  providerType = "TopazSearchProvider";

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
