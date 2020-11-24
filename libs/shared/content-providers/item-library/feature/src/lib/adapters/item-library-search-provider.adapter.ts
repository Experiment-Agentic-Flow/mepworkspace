import { Injectable } from "@angular/core";
import {
  ContentSearchProvider,
  SearchParams,
  SearchResults
  } from "@hcworkspace/shared/content-search/data-access";
import { EMPTY, Observable} from "rxjs";

@Injectable({ providedIn: 'root' })
export class ItemLibrarySearchProvider implements ContentSearchProvider {
  paginationMode: 'client' | 'server' = 'client';
  filterCategoriesSupported = false;

  constructor() { }

  runSearchQuery(searchParams: SearchParams): Observable<SearchResults> {
    //Todo
    return EMPTY;
  }
}
