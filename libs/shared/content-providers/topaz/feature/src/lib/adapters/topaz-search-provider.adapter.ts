import { Injectable } from "@angular/core";
import { ContentSearchProvider, SearchParams } from "@hcworkspace/shared/content-search/data-access";
import { of, Observable } from "rxjs";

@Injectable({ providedIn: 'root' })
export class TopazSearchProvider implements ContentSearchProvider {
  paginationMode: 'client' | 'server' = 'client';
  pageSize = 60;
  filterCategoriesSupported = false;

  constructor() {}

  runSearchQuery(searchParams: SearchParams): Observable<any[]> {
    return of([]);
  }
}