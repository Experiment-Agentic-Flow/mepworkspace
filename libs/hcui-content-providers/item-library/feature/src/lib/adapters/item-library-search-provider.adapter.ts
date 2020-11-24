import { Injectable } from "@angular/core";
import {
  ContentSearchProvider,
    SearchParams,
  SearchResults
  } from "@hcworkspace/shared/content-search/data-access";
import { Observable} from "rxjs";
import { mergeMap } from "rxjs/internal/operators/mergeMap";
import { map, toArray } from "rxjs/operators";
import {ItemLibrarySearchService } from '@hcworkspace/shared/content-providers/item-library/data-access'

@Injectable({ providedIn: 'root' })
export class ItemLibrarySearchProvider implements ContentSearchProvider {
  paginationMode: 'client' | 'server' = 'client';
  filterCategoriesSupported = false;

  constructor(private itemLibrarySearchService: ItemLibrarySearchService) { }

  runSearchQuery(searchParams: SearchParams): Observable<SearchResults> {
    return this.itemLibrarySearchService.search(searchParams.searchTerm).pipe(
        mergeMap(r => r),
        toArray(),
        map(results => ({ data: results}))
    );
  }
}
